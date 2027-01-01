// server.ts
// Full-Stack Express Server with simulated persistent database for TSSMS

import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import cors from "cors";
import crypto from "crypto";


import type { 
  User, Student, Teacher, Parent, Class, Subject, Attendance, 
  Exam, Result, Assignment, Submission, Book, BorrowRecord, 
  Payment, Announcement, Timetable 
} from "./src/types.js";

const app = express();
const PORT = process.env.PORT || 3000;
// Local data file (git-ignored, so real records never reach the repository)
const DB_PATH = path.join(process.cwd(), "data", "db.json");
// Sample school used only when SEED_DEMO_DATA=on
const DEMO_DATA_PATH = path.join(process.cwd(), "src", "db", "demo_data.json");

app.use(express.json());

// --- Password handling ---
// Seeded demo accounts have no stored password; they sign in with the
// password for their role, as listed on the login page.
const DEMO_PASSWORDS: Record<string, string> = {
  SUPER_ADMIN: "admin123",
  SCHOOL_ADMIN: "admin123",
  TEACHER: "teacher123",
  STUDENT: "student123",
  PARENT: "parent123",
};

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${hash}`;
}

function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

function verifyPassword(user: User, password: string): boolean {
  const stored = (user as any).password as string | undefined;
  if (!stored) {
    if (!demoAccountsEnabled) return false;
    const demo = DEMO_PASSWORDS[user.role];
    return demo !== undefined && safeEqual(password, demo);
  }
  if (stored.startsWith("scrypt:")) {
    const [, salt, hash] = stored.split(":");
    const candidate = crypto.scryptSync(password, salt, 64).toString("hex");
    return safeEqual(candidate, hash);
  }
  // Legacy record saved before hashing was added
  return safeEqual(password, stored);
}

// Never send stored password data to the client
function publicUser<T extends User | undefined | null>(user: T): T {
  if (!user) return user;
  const { password, ownerEnvPassword, ...rest } = user as any;
  return rest as T;
}


// Lowdb-like JSON persistence
interface DatabaseSchema {
  users: User[];
  teachers: Teacher[];
  parents: Parent[];
  classes: Class[];
  students: Student[];
  subjects: Subject[];
  attendance: Attendance[];
  exams: Exam[];
  results: Result[];
  assignments: Assignment[];
  submissions: Submission[];
  books: Book[];
  borrowRecords: BorrowRecord[];
  payments: Payment[];
  announcements: Announcement[];
  timetables: Timetable[];
}

function emptyDB(): DatabaseSchema {
  return {
    users: [], teachers: [], parents: [], classes: [], students: [], subjects: [],
    attendance: [], exams: [], results: [], assignments: [], submissions: [],
    books: [], borrowRecords: [], payments: [], announcements: [], timetables: [],
  };
}

function loadDB(): DatabaseSchema {
  try {
    if (fs.existsSync(DB_PATH)) {
      return { ...emptyDB(), ...JSON.parse(fs.readFileSync(DB_PATH, "utf-8")) };
    }
  } catch (error) {
    console.error("Failed to load the local data file, starting from the seed", error);
  }

  // First start: an empty school, or the sample school when asked for
  if (process.env.SEED_DEMO_DATA === "on") {
    try {
      return { ...emptyDB(), ...JSON.parse(fs.readFileSync(DEMO_DATA_PATH, "utf-8")) };
    } catch (error) {
      console.error("Failed to load demo data", error);
    }
  }
  return emptyDB();
}

// --- Persistent storage ---
// On Vercel the filesystem is read-only, so data is kept in Upstash Redis
// when its REST credentials are configured (the Vercel Upstash integration
// sets KV_REST_API_URL / KV_REST_API_TOKEN). Without them, the local JSON
// file is used, which is fine for local development.
const KV_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const KV_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const KV_DB_KEY = "tssms:db";
const KV_SECRET_KEY = "tssms:auth-secret";
const useKV = Boolean(KV_URL && KV_TOKEN);

async function kv(command: (string | number)[]): Promise<any> {
  const r = await fetch(KV_URL!, {
    method: "POST",
    headers: { Authorization: `Bearer ${KV_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
  });
  const body = await r.json().catch(() => ({}));
  if (!r.ok || body.error) throw new Error(`KV ${command[0]} failed: ${body.error || r.status}`);
  return body.result;
}

let dbDirty = false;

function saveDB(db: DatabaseSchema) {
  if (useKV) {
    // Written to Redis before the response is sent (see middleware below)
    dbDirty = true;
    return;
  }
  try {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
  } catch (error) {
    console.error("Failed to save the local data file", error);
  }
}

// Load DB once at start; with KV it is reloaded on every API request
let db = loadDB();
const seedDB: DatabaseSchema = JSON.parse(JSON.stringify(db));

async function loadFromKV() {
  const stored = await kv(["GET", KV_DB_KEY]);
  if (stored) {
    db = JSON.parse(stored);
  } else {
    db = JSON.parse(JSON.stringify(seedDB));
    dbDirty = true;
  }
}

// --- Signed session tokens ---
let authSecret: string | null = process.env.AUTH_SECRET || null;

async function getAuthSecret(): Promise<string> {
  if (authSecret) return authSecret;
  const fresh = crypto.randomBytes(32).toString("hex");
  if (useKV) {
    // Shared by every serverless instance, so tokens stay valid across them
    await kv(["SET", KV_SECRET_KEY, fresh, "NX"]);
    authSecret = (await kv(["GET", KV_SECRET_KEY])) || fresh;
  } else {
    console.warn("AUTH_SECRET is not set; using a per-process secret (sessions end when the server restarts).");
    authSecret = fresh;
  }
  return authSecret!;
}

const TOKEN_TTL_SECONDS = 60 * 60 * 12; // 12 hours

function signToken(user: User, secret: string): string {
  const payload = Buffer.from(JSON.stringify({
    sub: user.id,
    exp: Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS,
  })).toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

function verifyToken(token: string, secret: string): string | null {
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = crypto.createHmac("sha256", secret).update(payload).digest("base64url");
  if (!safeEqual(sig, expected)) return null;
  try {
    const { sub, exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (typeof sub !== "string" || typeof exp !== "number" || exp < Date.now() / 1000) return null;
    return sub;
  } catch {
    return null;
  }
}

// --- Owner admin account from environment variables ---
let adminEnsured = false;

function ensureOwnerAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || adminEnsured) return;
  adminEnsured = true;
  const existing = db.users.find(u => u.email.toLowerCase() === email);
  if (!existing) {
    const admin: User = {
      id: `u-owner-${crypto.randomBytes(4).toString("hex")}`,
      email,
      name: process.env.ADMIN_NAME || "School Owner",
      role: "SUPER_ADMIN",
      createdAt: new Date().toISOString(),
    };
    (admin as any).password = hashPassword(password);
    (admin as any).ownerEnvPassword = hashPassword(password);
    db.users.push(admin);
    saveDB(db);
    return;
  }
  // Re-apply ADMIN_PASSWORD only when that setting changed, so a password
  // changed inside the app is not overwritten on every cold start.
  const envRecorded = (existing as any).ownerEnvPassword as string | undefined;
  const envChanged = !envRecorded || !verifyPassword({ ...existing, password: envRecorded } as any, password);
  if (existing.role !== "SUPER_ADMIN" || envChanged) {
    existing.role = "SUPER_ADMIN";
    if (envChanged) {
      (existing as any).password = hashPassword(password);
      (existing as any).ownerEnvPassword = hashPassword(password);
    }
    saveDB(db);
  }
}

// Students a signed-in student or parent is linked to; null means "all" (staff)
function linkedStudentIds(user: User): Set<string> | null {
  if (user.role === "STUDENT") {
    return new Set(db.students.filter(s => s.userId === user.id).map(s => s.id));
  }
  if (user.role === "PARENT") {
    const parentIds = new Set(db.parents.filter(p => p.userId === user.id).map(p => p.id));
    return new Set(db.students.filter(s => s.parentId && parentIds.has(s.parentId)).map(s => s.id));
  }
  return null;
}

// List endpoints whose rows belong to one student, and how to find that student
const STUDENT_SCOPED_LISTS: Record<string, (row: any) => string | undefined> = {
  "/api/students": row => row.id,
  "/api/attendance": row => row.studentId,
  "/api/results": row => row.studentId,
  "/api/submissions": row => row.studentId,
  "/api/borrow": row => row.studentId,
  "/api/payments": row => row.studentId,
};

// Write routes where a student or parent may only act on their own records
function ownsWriteTarget(method: string, fullPath: string, body: any, linked: Set<string>): boolean {
  if (method === "POST" && (fullPath === "/api/submissions" || fullPath === "/api/borrow")) {
    return linked.has(body?.studentId);
  }
  let m = fullPath.match(/^\/api\/borrow\/([^/]+)\/return$/);
  if (method === "PUT" && m) {
    const record = db.borrowRecords.find(b => b.id === m![1]);
    return Boolean(record && linked.has(record.studentId));
  }
  m = fullPath.match(/^\/api\/payments\/([^/]+)\/pay$/);
  if (method === "PUT" && m) {
    const payment = db.payments.find(p => p.id === m![1]);
    return Boolean(payment && linked.has(payment.studentId));
  }
  return true;
}

function temporaryPassword(): string {
  return crypto.randomBytes(9).toString("base64url"); // 12 characters
}

// For accounts an admin creates: use the given password, or generate one
function prepareAccountPassword(email: string, password: unknown):
  { password: string; generated: boolean } | { error: string; status: number } {
  if (db.users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
    return { error: "A user with this email already exists", status: 409 };
  }
  if (password === undefined || password === null || password === "") {
    return { password: temporaryPassword(), generated: true };
  }
  if (typeof password !== "string" || password.length < 8) {
    return { error: "Password must be at least 8 characters", status: 400 };
  }
  return { password, generated: false };
}

// --- Login attempt limits ---
// After too many failed sign-ins, further attempts are refused for a while.
// Limits apply per email+IP (stops password guessing on one account without
// letting a stranger lock a real user out everywhere) and per IP overall.
const LOGIN_WINDOW_SECONDS = 15 * 60;
const MAX_FAILS_PER_ACCOUNT = 5;
const MAX_FAILS_PER_IP = 20;
const localFails = new Map<string, { count: number; until: number }>();

function clientIp(req: express.Request): string {
  const forwarded = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  return forwarded || req.socket.remoteAddress || "unknown";
}

// Storage errors must not block sign-in, so these helpers never throw
async function failCount(key: string): Promise<number> {
  if (useKV) return Number(await kv(["GET", key]).catch(logKvError)) || 0;
  const entry = localFails.get(key);
  if (!entry || entry.until < Date.now()) return 0;
  return entry.count;
}

async function addFail(key: string): Promise<void> {
  if (useKV) {
    const count = await kv(["INCR", key]).catch(logKvError);
    if (count === 1) await kv(["EXPIRE", key, LOGIN_WINDOW_SECONDS]).catch(logKvError);
    return;
  }
  const entry = localFails.get(key);
  if (!entry || entry.until < Date.now()) {
    localFails.set(key, { count: 1, until: Date.now() + LOGIN_WINDOW_SECONDS * 1000 });
  } else {
    entry.count += 1;
  }
}

async function clearFails(key: string): Promise<void> {
  if (useKV) await kv(["DEL", key]).catch(logKvError);
  else localFails.delete(key);
}

function logKvError(error: unknown): null {
  console.error("Login limit storage error", error);
  return null;
}

// Demo accounts (password-less seed users) can be turned off in production
const demoAccountsEnabled = process.env.DEMO_ACCOUNTS !== "off";

// --- Per-request middleware: load data, persist changes, authenticate ---
const ADMINS = ["SUPER_ADMIN", "SCHOOL_ADMIN"];
const STAFF = [...ADMINS, "TEACHER"];

// Which roles may call each write route; anything not listed is admin-only
const WRITE_PERMISSIONS: [string, RegExp, string[]][] = [
  ["POST", /^\/api\/attendance$/, STAFF],
  ["POST", /^\/api\/exams$/, STAFF],
  ["POST", /^\/api\/results$/, STAFF],
  ["POST", /^\/api\/assignments$/, STAFF],
  ["POST", /^\/api\/submissions$/, [...STAFF, "STUDENT"]],
  ["PUT", /^\/api\/submissions\/[^/]+\/grade$/, STAFF],
  ["POST", /^\/api\/borrow$/, [...ADMINS, "STUDENT"]],
  ["PUT", /^\/api\/borrow\/[^/]+\/return$/, [...ADMINS, "STUDENT"]],
  ["PUT", /^\/api\/payments\/[^/]+\/pay$/, [...ADMINS, "PARENT"]],
  ["POST", /^\/api\/auth\/change-password$/, [...STAFF, "STUDENT", "PARENT"]],
];

const PUBLIC_ROUTES = ["/api/auth/login", "/api/auth/signup", "/api/auth/config"];

app.use("/api", async (req, res, next) => {
  try {
    if (useKV) await loadFromKV();
    ensureOwnerAdmin();

    // Persist any change before the response goes out
    if (useKV) {
      const originalJson = res.json.bind(res);
      res.json = ((body: any) => {
        if (!dbDirty) return originalJson(body);
        kv(["SET", KV_DB_KEY, JSON.stringify(db)])
          .then(() => { dbDirty = false; originalJson(body); })
          .catch(err => {
            console.error(err);
            res.status(500);
            originalJson({ error: "Failed to save changes" });
          });
        return res;
      }) as any;
    }

    const fullPath = req.originalUrl.split("?")[0];
    const secret = await getAuthSecret();
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    const userId = token ? verifyToken(token, secret) : null;
    const user = userId ? db.users.find(u => u.id === userId) : undefined;
    (req as any).user = user;

    if (PUBLIC_ROUTES.includes(fullPath)) return next();
    if (!user) {
      res.status(401).json({ error: "Please sign in to continue" });
      return;
    }

    if (req.method !== "GET") {
      const rule = WRITE_PERMISSIONS.find(([m, re]) => m === req.method && re.test(fullPath));
      const allowed = rule ? rule[2] : ADMINS;
      if (!allowed.includes(user.role)) {
        res.status(403).json({ error: "Your role is not allowed to do this" });
        return;
      }
    }

    const linked = linkedStudentIds(user);
    if (linked && req.method !== "GET" && !ownsWriteTarget(req.method, fullPath, req.body, linked)) {
      res.status(403).json({ error: "You can only do this for your own records" });
      return;
    }

    // Limit list responses to what this user may see
    if (req.method === "GET") {
      const hideAll = user.role === "TEACHER" && fullPath === "/api/payments";
      const studentOf = STUDENT_SCOPED_LISTS[fullPath];
      if (hideAll || (linked && studentOf)) {
        const sendJson = res.json.bind(res);
        res.json = ((body: any) => {
          if (!Array.isArray(body) || res.statusCode >= 400) return sendJson(body);
          return sendJson(hideAll ? [] : body.filter(row => linked!.has(studentOf(row) as string)));
        }) as any;
      }
    }
    next();
  } catch (error) {
    console.error(error);
    res.status(503).json({ error: "Storage is unavailable, please try again" });
  }
});

// Change your own password
app.post("/api/auth/change-password", (req, res) => {
  const user = (req as any).user as User;
  const { currentPassword, newPassword } = req.body || {};
  if (typeof currentPassword !== "string" || !verifyPassword(user, currentPassword)) {
    res.status(400).json({ error: "Current password is incorrect" });
    return;
  }
  if (typeof newPassword !== "string" || newPassword.length < 8) {
    res.status(400).json({ error: "New password must be at least 8 characters" });
    return;
  }
  (user as any).password = hashPassword(newPassword);
  saveDB(db);
  res.json({ message: "Password changed" });
});

// Admin resets another user's password to a new temporary one
app.put("/api/users/:id/password", (req, res) => {
  const admin = (req as any).user as User;
  const target = db.users.find(u => u.id === req.params.id);
  if (!target) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  if (ADMINS.includes(target.role) && admin.role !== "SUPER_ADMIN") {
    res.status(403).json({ error: "Only a Super Admin can reset an admin's password" });
    return;
  }
  const temp = temporaryPassword();
  (target as any).password = hashPassword(temp);
  saveDB(db);
  res.json({ user: publicUser(target), temporaryPassword: temp });
});

app.get("/api/auth/config", (req, res) => {
  res.json({ demoAccounts: demoAccountsEnabled });
});

// API REST Endpoints

// 1. Auth Endpoint (Credential check, returns mock JWT-like state)
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    res.status(400).json({ error: "Email and password are required" });
    return;
  }

  const ip = clientIp(req);
  const accountKey = `tssms:fail:acct:${email.toLowerCase()}:${ip}`;
  const ipKey = `tssms:fail:ip:${ip}`;
  const [accountFails, ipFails] = await Promise.all([failCount(accountKey), failCount(ipKey)]);
  if (accountFails >= MAX_FAILS_PER_ACCOUNT || ipFails >= MAX_FAILS_PER_IP) {
    res.status(429).json({ error: "Too many failed sign-in attempts. Please wait 15 minutes and try again." });
    return;
  }
  const refuse = async () => {
    await Promise.all([addFail(accountKey), addFail(ipKey)]);
    res.status(401).json({ error: "Invalid email or password" });
  };

  // Handle default demonstration log-ins
  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    await refuse();
    return;
  }

  if (!verifyPassword(user, password)) {
    await refuse();
    return;
  }

  await clearFails(accountKey);
  res.json({
    user: publicUser(user),
    token: signToken(user, authSecret!),
    message: "Successfully logged in via Role-Based Access Control"
  });
});

// 1b. Signup Endpoint (Creates new User and role-specific profile entry)
app.post("/api/auth/signup", (req, res) => {
  const { name, email, password, role, extraDetails } = req.body;
  if (!name || typeof email !== "string" || typeof password !== "string" || !email || !password || !role) {
    res.status(400).json({ error: "Name, email, password, and role are required" });
    return;
  }

  // Anyone may register as a student, parent or teacher. Admin accounts can
  // only be created by a signed-in Super Admin.
  const PUBLIC_SIGNUP_ROLES = ["STUDENT", "PARENT", "TEACHER"];
  const requester = (req as any).user as User | undefined;
  if (!PUBLIC_SIGNUP_ROLES.includes(role) && !(ADMINS.includes(role) && requester?.role === "SUPER_ADMIN")) {
    res.status(403).json({ error: "Admin accounts can only be created by a Super Admin" });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: "Password must be at least 8 characters" });
    return;
  }

  const emailLower = email.toLowerCase();
  const exists = db.users.some(u => u.email.toLowerCase() === emailLower);
  if (exists) {
    res.status(400).json({ error: "User with this email already exists" });
    return;
  }

  const userId = `u-${role.toLowerCase().substring(0, 3)}-${Date.now()}`;
  const newUser: User = {
    id: userId,
    email: emailLower,
    name,
    role,
    createdAt: new Date().toISOString()
  };
  (newUser as any).password = hashPassword(String(password));

  db.users.push(newUser);

  // Handle role-specific tables
  if (role === "STUDENT") {
    const studentCount = db.students.length + 1;
    const studentIdStr = `TSS/2026/${String(100 + studentCount).padStart(4, '0')}`;
    const newStudent: Student = {
      id: `s-${Date.now()}`,
      userId: userId,
      studentId: studentIdStr,
      dateOfBirth: extraDetails?.dateOfBirth || "2010-01-01",
      gender: extraDetails?.gender || "Male",
      address: extraDetails?.address || "Addis Ababa",
      enrollmentDate: new Date().toISOString().split('T')[0],
      classId: extraDetails?.classId || null,
      parentId: extraDetails?.parentId || null
    };
    db.students.push(newStudent);
  } else if (role === "TEACHER") {
    const teacherCount = db.teachers.length + 1;
    const teacherIdStr = `TCH/2026/${String(100 + teacherCount).padStart(4, '0')}`;
    const newTeacher: Teacher = {
      id: `t-${Date.now()}`,
      userId: userId,
      teacherId: teacherIdStr,
      specialization: extraDetails?.specialization || "General Studies",
      workload: Number(extraDetails?.workload) || 12,
      bio: extraDetails?.bio || ""
    };
    db.teachers.push(newTeacher);
  } else if (role === "PARENT") {
    const newParent: Parent = {
      id: `p-${Date.now()}`,
      userId: userId,
      phone: extraDetails?.phone || "",
      occupation: extraDetails?.occupation || "",
      address: extraDetails?.address || "Addis Ababa"
    };
    db.parents.push(newParent);
  }

  saveDB(db);

  res.status(201).json({
    user: publicUser(newUser),
    token: signToken(newUser, authSecret!),
    message: "Registration successful"
  });
});

// 2. Dashboard Stats
app.get("/api/stats", (req, res) => {
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  // Fees
  let outstandingFees = 0;
  let collectedFees = 0;
  db.payments.forEach(p => {
    collectedFees += Number(p.paidAmount) || 0;
    outstandingFees += Math.max(0, (Number(p.amount) || 0) - (Number(p.paidAmount) || 0));
  });

  // Last 6 months: fees collected (by payment date) against fees due (by due date)
  const now = new Date();
  const monthlyRevenue = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const collected = db.payments
      .filter(p => p.paymentDate && String(p.paymentDate).startsWith(key))
      .reduce((sum, p) => sum + (Number(p.paidAmount) || 0), 0);
    const target = db.payments
      .filter(p => String(p.dueDate || "").startsWith(key))
      .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    return { month: MONTHS[d.getMonth()], collected, target };
  });

  // Attendance: overall rate, and the rate on each of the last 7 recorded days
  const isPresent = (a: Attendance) => a.status === "PRESENT" || a.status === "LATE";
  const totalAtt = db.attendance.length;
  const attendanceRate = totalAtt > 0
    ? Number(((db.attendance.filter(isPresent).length / totalAtt) * 100).toFixed(1))
    : 0;
  const dates = [...new Set(db.attendance.map(a => a.date))].sort().slice(-7);
  const attendanceTrend = dates.map(date => {
    const day = db.attendance.filter(a => a.date === date);
    return { date: date.slice(5), rate: Number(((day.filter(isPresent).length / day.length) * 100).toFixed(1)) };
  });

  // Grades from recorded results
  const gradeCounts = new Map<string, number>();
  db.results.forEach(r => {
    const grade = String(r.grade || "").trim().toUpperCase().charAt(0);
    if (grade) gradeCounts.set(grade, (gradeCounts.get(grade) || 0) + 1);
  });
  const gradeDistribution = [...gradeCounts.entries()]
    .sort(([x], [y]) => x.localeCompare(y))
    .map(([grade, count]) => ({ grade, count }));

  res.json({
    totalStudents: db.students.length,
    totalTeachers: db.teachers.length,
    totalClasses: db.classes.length,
    totalBooks: db.books.length,
    attendanceRate,
    // Fee totals are only for admins
    outstandingFees: ADMINS.includes((req as any).user?.role) ? outstandingFees : 0,
    collectedFees: ADMINS.includes((req as any).user?.role) ? collectedFees : 0,
    monthlyRevenue: ADMINS.includes((req as any).user?.role) ? monthlyRevenue : [],
    attendanceTrend,
    gradeDistribution,
  });
});

// Parent list (used to link a parent to a student). Admins see every
// parent; a parent sees only their own record; others see none.
app.get("/api/parents", (req, res) => {
  const user = (req as any).user as User;
  const list = ADMINS.includes(user.role)
    ? db.parents
    : user.role === "PARENT" ? db.parents.filter(p => p.userId === user.id) : [];
  res.json(list.map(p => ({ ...p, user: publicUser(db.users.find(u => u.id === p.userId)) })));
});

// 3. Student Management API
app.get("/api/students", (req, res) => {
  // Join student info with class, parent and user
  const enrichedStudents = db.students.map(s => {
    const user = db.users.find(u => u.id === s.userId);
    const cls = db.classes.find(c => c.id === s.classId);
    const prntUser = s.parentId ? db.parents.find(p => p.id === s.parentId) : null;
    const parentUserObj = prntUser ? db.users.find(u => u.id === prntUser.userId) : null;
    
    return {
      ...s,
      user: publicUser(user),
      className: cls ? cls.name : "Unassigned",
      parentName: parentUserObj ? parentUserObj.name : "No Parent Linked"
    };
  });
  res.json(enrichedStudents);
});

app.post("/api/students", (req, res) => {
  const { password, name, email, dateOfBirth, gender, address, classId, parentId } = req.body;
  if (!name || !email) {
    res.status(400).json({ error: "Name and Email are required" });
    return;
  }
  const account = prepareAccountPassword(String(email), password);
  if ("error" in account) {
    res.status(account.status).json({ error: account.error });
    return;
  }

  // Create User
  const newUserId = `u-std-${Date.now()}`;
  const newUser: User = {
    id: newUserId,
    email: email.toLowerCase(),
    name,
    role: "STUDENT",
    createdAt: new Date().toISOString()
  };
  (newUser as any).password = hashPassword(account.password);

  // Generate Unique Student ID: TSS/2026/000X
  const currentCount = db.students.length + 1;
  const generatedId = `TSS/2026/${String(100 + currentCount).padStart(4, '0')}`;

  // Create Student
  const newStudent: Student = {
    id: `s-${Date.now()}`,
    userId: newUserId,
    studentId: generatedId,
    dateOfBirth: dateOfBirth || "2010-01-01",
    gender: gender || "Male",
    address: address || "Addis Ababa",
    enrollmentDate: new Date().toISOString().split('T')[0],
    classId: classId || null,
    parentId: parentId || null
  };

  db.users.push(newUser);
  db.students.push(newStudent);
  saveDB(db);

  res.status(201).json({ ...newStudent, user: publicUser(newUser), temporaryPassword: account.generated ? account.password : undefined });
});

app.put("/api/students/:id", (req, res) => {
  const { id } = req.params;
  const { name, dateOfBirth, gender, address, classId, parentId } = req.body;

  const studentIndex = db.students.findIndex(s => s.id === id);
  if (studentIndex === -1) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  const student = db.students[studentIndex];
  
  // Update linked user name if provided
  if (name) {
    const userIndex = db.users.findIndex(u => u.id === student.userId);
    if (userIndex !== -1) {
      db.users[userIndex].name = name;
    }
  }

  db.students[studentIndex] = {
    ...student,
    dateOfBirth: dateOfBirth || student.dateOfBirth,
    gender: gender || student.gender,
    address: address || student.address,
    classId: classId !== undefined ? classId : student.classId,
    parentId: parentId !== undefined ? parentId : student.parentId
  };

  saveDB(db);
  res.json(db.students[studentIndex]);
});

app.delete("/api/students/:id", (req, res) => {
  const { id } = req.params;
  const student = db.students.find(s => s.id === id);
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  db.students = db.students.filter(s => s.id !== id);
  db.users = db.users.filter(u => u.id !== student.userId);
  saveDB(db);

  res.json({ message: "Student and associated user account deleted successfully" });
});

// 4. Teacher Management API
app.get("/api/teachers", (req, res) => {
  const enrichedTeachers = db.teachers.map(t => {
    const user = db.users.find(u => u.id === t.userId);
    return {
      ...t,
      user: publicUser(user)
    };
  });
  res.json(enrichedTeachers);
});

app.post("/api/teachers", (req, res) => {
  const { password, name, email, specialization, workload, bio } = req.body;
  if (!name || !email) {
    res.status(400).json({ error: "Name and Email are required" });
    return;
  }
  const account = prepareAccountPassword(String(email), password);
  if ("error" in account) {
    res.status(account.status).json({ error: account.error });
    return;
  }

  const newUserId = `u-tch-${Date.now()}`;
  const newUser: User = {
    id: newUserId,
    email: email.toLowerCase(),
    name,
    role: "TEACHER",
    createdAt: new Date().toISOString()
  };
  (newUser as any).password = hashPassword(account.password);

  const newTeacher: Teacher = {
    id: `t-${Date.now()}`,
    userId: newUserId,
    teacherId: `TCH/2026/${String(100 + db.teachers.length + 1).padStart(4, '0')}`,
    specialization: specialization || "General Science",
    workload: Number(workload) || 12,
    bio: bio || ""
  };

  db.users.push(newUser);
  db.teachers.push(newTeacher);
  saveDB(db);

  res.status(201).json({ ...newTeacher, user: publicUser(newUser), temporaryPassword: account.generated ? account.password : undefined });
});

// 5. Classes Management API
app.get("/api/classes", (req, res) => {
  const enrichedClasses = db.classes.map(c => {
    const teacher = db.teachers.find(t => t.id === c.advisorTeacherId);
    const teacherUser = teacher ? db.users.find(u => u.id === teacher.userId) : null;
    return {
      ...c,
      advisorName: teacherUser ? teacherUser.name : "None assigned"
    };
  });
  res.json(enrichedClasses);
});

app.post("/api/classes", (req, res) => {
  const { name, grade, section, academicYear, advisorTeacherId } = req.body;
  if (!name || !grade || !section) {
    res.status(400).json({ error: "Class name, grade, and section are required" });
    return;
  }

  const newClass: Class = {
    id: `c-${Date.now()}`,
    name,
    grade: Number(grade),
    section,
    academicYear: academicYear || "2025/2026",
    advisorTeacherId: advisorTeacherId || null
  };

  db.classes.push(newClass);
  saveDB(db);
  res.status(201).json(newClass);
});

// 6. Subject Management API
app.get("/api/subjects", (req, res) => {
  const enriched = db.subjects.map(s => {
    const cls = db.classes.find(c => c.id === s.classId);
    const teacher = db.teachers.find(t => t.id === s.teacherId);
    const teacherUser = teacher ? db.users.find(u => u.id === teacher.userId) : null;

    return {
      ...s,
      className: cls ? cls.name : "Unknown",
      teacherName: teacherUser ? teacherUser.name : "Unassigned"
    };
  });
  res.json(enriched);
});

app.post("/api/subjects", (req, res) => {
  const { name, code, creditHours, classId, teacherId } = req.body;
  if (!name || !code || !classId) {
    res.status(400).json({ error: "Subject Name, Code, and Class ID are required" });
    return;
  }

  const newSubject: Subject = {
    id: `sub-${Date.now()}`,
    name,
    code,
    creditHours: Number(creditHours) || 3,
    classId,
    teacherId: teacherId || null
  };

  db.subjects.push(newSubject);
  saveDB(db);
  res.status(201).json(newSubject);
});

// 7. Attendance Management API
app.get("/api/attendance", (req, res) => {
  const { classId, date } = req.query;
  let list = db.attendance;
  if (classId) {
    list = list.filter(a => a.classId === classId);
  }
  if (date) {
    list = list.filter(a => a.date === date);
  }

  // Join student info
  const enriched = list.map(a => {
    const student = db.students.find(s => s.id === a.studentId);
    const user = student ? db.users.find(u => u.id === student.userId) : null;
    return {
      ...a,
      studentName: user ? user.name : "Unknown Student",
      studentIdString: student ? student.studentId : ""
    };
  });
  res.json(enriched);
});

app.post("/api/attendance", (req, res) => {
  const { classId, date, records } = req.body; // records: [{studentId, status, remarks}]
  if (!classId || !date || !records || !Array.isArray(records)) {
    res.status(400).json({ error: "ClassId, date, and student attendance records array are required" });
    return;
  }

  // Bulkupsert: delete existing attendance for these students on this day
  const studentIds = records.map(r => r.studentId);
  db.attendance = db.attendance.filter(a => !(a.date === date && studentIds.includes(a.studentId)));

  // Insert new
  records.forEach(r => {
    const newAtt: Attendance = {
      id: `a-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      studentId: r.studentId,
      classId,
      date,
      status: r.status,
      remarks: r.remarks || ""
    };
    db.attendance.push(newAtt);
  });

  saveDB(db);
  res.json({ message: "Attendance captured successfully", count: records.length });
});

// 8. Exams and Results Management API
app.get("/api/exams", (req, res) => {
  const enriched = db.exams.map(e => {
    const sub = db.subjects.find(s => s.id === e.subjectId);
    const cls = sub ? db.classes.find(c => c.id === sub.classId) : null;
    return {
      ...e,
      subjectName: sub ? sub.name : "Unknown Subject",
      className: cls ? cls.name : "Unknown Class"
    };
  });
  res.json(enriched);
});

app.post("/api/exams", (req, res) => {
  const { name, type, maxMarks, date, subjectId } = req.body;
  if (!name || !subjectId) {
    res.status(400).json({ error: "Exam Name and Subject ID are required" });
    return;
  }

  const newExam: Exam = {
    id: `ex-${Date.now()}`,
    name,
    type: type || "MIDTERM",
    maxMarks: Number(maxMarks) || 100,
    date: date || new Date().toISOString().split('T')[0],
    subjectId
  };

  db.exams.push(newExam);
  saveDB(db);
  res.status(201).json(newExam);
});

app.get("/api/results", (req, res) => {
  const { studentId, examId } = req.query;
  let list = db.results;
  if (studentId) {
    list = list.filter(r => r.studentId === studentId);
  }
  if (examId) {
    list = list.filter(r => r.examId === examId);
  }

  const enriched = list.map(r => {
    const student = db.students.find(s => s.id === r.studentId);
    const studentUser = student ? db.users.find(u => u.id === student.userId) : null;
    const exam = db.exams.find(e => e.id === r.examId);
    const subject = exam ? db.subjects.find(s => s.id === exam.subjectId) : null;

    return {
      ...r,
      studentName: studentUser ? studentUser.name : "Unknown Student",
      examName: exam ? exam.name : "Unknown Exam",
      subjectName: subject ? subject.name : "Unknown Subject"
    };
  });
  res.json(enriched);
});

app.post("/api/results", (req, res) => {
  const { records } = req.body; // records: [{studentId, examId, marksObtained, remarks}]
  if (!records || !Array.isArray(records)) {
    res.status(400).json({ error: "Records array is required" });
    return;
  }

  records.forEach(r => {
    const exam = db.exams.find(e => e.id === r.examId);
    if (!exam) return;

    const pct = (Number(r.marksObtained) / exam.maxMarks) * 100;
    
    // Auto calculate grade and GPA
    let grade = "F";
    let gpa = 0.0;
    if (pct >= 90) { grade = "A+"; gpa = 4.0; }
    else if (pct >= 85) { grade = "A"; gpa = 4.0; }
    else if (pct >= 80) { grade = "A-"; gpa = 3.75; }
    else if (pct >= 75) { grade = "B+"; gpa = 3.5; }
    else if (pct >= 70) { grade = "B"; gpa = 3.0; }
    else if (pct >= 65) { grade = "B-"; gpa = 2.75; }
    else if (pct >= 60) { grade = "C+"; gpa = 2.5; }
    else if (pct >= 50) { grade = "C"; gpa = 2.0; }
    else if (pct >= 40) { grade = "D"; gpa = 1.0; }

    // Remove duplicates
    db.results = db.results.filter(old => !(old.studentId === r.studentId && old.examId === r.examId));

    const newResult: Result = {
      id: `res-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      studentId: r.studentId,
      examId: r.examId,
      marksObtained: Number(r.marksObtained),
      grade,
      gpa,
      remarks: r.remarks || ""
    };
    db.results.push(newResult);
  });

  saveDB(db);
  res.json({ message: "Grades published successfully" });
});

// 9. Assignment API
app.get("/api/assignments", (req, res) => {
  const enriched = db.assignments.map(a => {
    const sub = db.subjects.find(s => s.id === a.subjectId);
    const cls = sub ? db.classes.find(c => c.id === sub.classId) : null;
    return {
      ...a,
      subjectName: sub ? sub.name : "General",
      className: cls ? cls.name : "General"
    };
  });
  res.json(enriched);
});

app.post("/api/assignments", (req, res) => {
  const { title, description, dueDate, subjectId } = req.body;
  if (!title || !subjectId) {
    res.status(400).json({ error: "Title and Subject ID are required" });
    return;
  }

  const newAsm: Assignment = {
    id: `asm-${Date.now()}`,
    title,
    description: description || "",
    dueDate: dueDate || new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().split('T')[0],
    subjectId,
    createdAt: new Date().toISOString()
  };

  db.assignments.push(newAsm);
  saveDB(db);
  res.status(201).json(newAsm);
});

// Submissions API
app.get("/api/submissions", (req, res) => {
  const { studentId, assignmentId } = req.query;
  let list = db.submissions;
  if (studentId) {
    list = list.filter(s => s.studentId === studentId);
  }
  if (assignmentId) {
    list = list.filter(s => s.assignmentId === assignmentId);
  }

  const enriched = list.map(s => {
    const asm = db.assignments.find(a => a.id === s.assignmentId);
    const student = db.students.find(std => std.id === s.studentId);
    const user = student ? db.users.find(u => u.id === student.userId) : null;

    return {
      ...s,
      assignmentTitle: asm ? asm.title : "Unknown Assignment",
      studentName: user ? user.name : "Unknown Student"
    };
  });
  res.json(enriched);
});

app.post("/api/submissions", (req, res) => {
  const { assignmentId, studentId, fileName } = req.body;
  if (!assignmentId || !studentId) {
    res.status(400).json({ error: "Assignment ID and Student ID are required" });
    return;
  }

  // Check if exists
  db.submissions = db.submissions.filter(s => !(s.assignmentId === assignmentId && s.studentId === studentId));

  const newSubm: Submission = {
    id: `subm-${Date.now()}`,
    assignmentId,
    studentId,
    submittedAt: new Date().toISOString(),
    fileUrl: `/uploads/${fileName || "assignment_submission.pdf"}`,
    fileName: fileName || "assignment_submission.pdf",
    status: "SUBMITTED"
  };

  db.submissions.push(newSubm);
  saveDB(db);
  res.status(201).json(newSubm);
});

app.put("/api/submissions/:id/grade", (req, res) => {
  const { id } = req.params;
  const { grade, feedback } = req.body;

  const idx = db.submissions.findIndex(s => s.id === id);
  if (idx === -1) {
    res.status(404).json({ error: "Submission not found" });
    return;
  }

  db.submissions[idx].grade = Number(grade);
  db.submissions[idx].feedback = feedback || "";
  db.submissions[idx].status = "GRADED";

  saveDB(db);
  res.json(db.submissions[idx]);
});

// 10. Library API
app.get("/api/books", (req, res) => {
  res.json(db.books);
});

app.post("/api/books", (req, res) => {
  const { title, author, isbn, category, quantity } = req.body;
  if (!title || !author || !isbn) {
    res.status(400).json({ error: "Title, Author, and ISBN are required" });
    return;
  }

  const qty = Number(quantity) || 1;
  const newBook: Book = {
    id: `b-${Date.now()}`,
    title,
    author,
    isbn,
    category: category || "General",
    quantity: qty,
    availableQuantity: qty
  };

  db.books.push(newBook);
  saveDB(db);
  res.status(201).json(newBook);
});

app.get("/api/borrow", (req, res) => {
  const enriched = db.borrowRecords.map(br => {
    const book = db.books.find(b => b.id === br.bookId);
    const student = db.students.find(s => s.id === br.studentId);
    const user = student ? db.users.find(u => u.id === student.userId) : null;
    return {
      ...br,
      bookTitle: book ? book.title : "Unknown Book",
      studentName: user ? user.name : "Unknown Student"
    };
  });
  res.json(enriched);
});

app.post("/api/borrow", (req, res) => {
  const { bookId, studentId, dueDate } = req.body;
  if (!bookId || !studentId) {
    res.status(400).json({ error: "Book ID and Student ID are required" });
    return;
  }

  const bookIdx = db.books.findIndex(b => b.id === bookId);
  if (bookIdx === -1 || db.books[bookIdx].availableQuantity <= 0) {
    res.status(400).json({ error: "Book not available for borrowing" });
    return;
  }

  db.books[bookIdx].availableQuantity -= 1;

  const newRecord: BorrowRecord = {
    id: `br-${Date.now()}`,
    bookId,
    studentId,
    borrowedAt: new Date().toISOString().split('T')[0],
    dueDate: dueDate || new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString().split('T')[0],
    status: "BORROWED"
  };

  db.borrowRecords.push(newRecord);
  saveDB(db);
  res.status(201).json(newRecord);
});

app.put("/api/borrow/:id/return", (req, res) => {
  const { id } = req.params;
  const recordIdx = db.borrowRecords.findIndex(br => br.id === id);
  if (recordIdx === -1) {
    res.status(404).json({ error: "Borrow record not found" });
    return;
  }

  const record = db.borrowRecords[recordIdx];
  if (record.status === "RETURNED") {
    res.status(400).json({ error: "Book already returned" });
    return;
  }

  db.borrowRecords[recordIdx].status = "RETURNED";
  db.borrowRecords[recordIdx].returnedAt = new Date().toISOString().split('T')[0];

  const bookIdx = db.books.findIndex(b => b.id === record.bookId);
  if (bookIdx !== -1) {
    db.books[bookIdx].availableQuantity = Math.min(db.books[bookIdx].quantity, db.books[bookIdx].availableQuantity + 1);
  }

  saveDB(db);
  res.json(db.borrowRecords[recordIdx]);
});

// 11. Finance API
app.get("/api/payments", (req, res) => {
  const enriched = db.payments.map(p => {
    const student = db.students.find(s => s.id === p.studentId);
    const user = student ? db.users.find(u => u.id === student.userId) : null;
    return {
      ...p,
      studentName: user ? user.name : "Unknown Student"
    };
  });
  res.json(enriched);
});

app.post("/api/payments", (req, res) => {
  const { studentId, title, amount, dueDate } = req.body;
  if (!studentId || !title || !amount) {
    res.status(400).json({ error: "StudentId, Title, and Amount are required" });
    return;
  }

  const newPayment: Payment = {
    id: `pay-${Date.now()}`,
    studentId,
    title,
    amount: Number(amount),
    paidAmount: 0,
    dueDate: dueDate || new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString().split('T')[0],
    status: "UNPAID"
  };

  db.payments.push(newPayment);
  saveDB(db);
  res.status(201).json(newPayment);
});

app.put("/api/payments/:id/pay", (req, res) => {
  const { id } = req.params;
  const { paidAmount } = req.body;

  const idx = db.payments.findIndex(p => p.id === id);
  if (idx === -1) {
    res.status(404).json({ error: "Payment record not found" });
    return;
  }

  const p = db.payments[idx];
  const newPaidAmount = Math.min(p.amount, p.paidAmount + Number(paidAmount));
  
  let status: 'PAID' | 'PARTIAL' | 'UNPAID' = "UNPAID";
  if (newPaidAmount >= p.amount) status = "PAID";
  else if (newPaidAmount > 0) status = "PARTIAL";

  db.payments[idx].paidAmount = newPaidAmount;
  db.payments[idx].status = status;
  db.payments[idx].paymentDate = new Date().toISOString().split('T')[0];
  db.payments[idx].receiptNumber = p.receiptNumber || `REC-2026-${Math.floor(1000 + Math.random() * 9000)}`;

  saveDB(db);
  res.json(db.payments[idx]);
});

// 12. Announcement Board API
app.get("/api/announcements", (req, res) => {
  const enriched = db.announcements.map(a => {
    const user = db.users.find(u => u.id === a.createdById);
    return {
      ...a,
      createdByUserName: user ? user.name : "School Admin"
    };
  });
  res.json(enriched);
});

app.post("/api/announcements", (req, res) => {
  const { title, content, category, audience, createdById } = req.body;
  if (!title || !content) {
    res.status(400).json({ error: "Title and Content are required" });
    return;
  }

  const newAnn: Announcement = {
    id: `ann-${Date.now()}`,
    title,
    content,
    category: category || "GENERAL",
    audience: audience || "ALL",
    createdAt: new Date().toISOString(),
    createdById: createdById || "u-sadmin-1"
  };

  db.announcements.unshift(newAnn); // show newest first
  saveDB(db);
  res.status(201).json(newAnn);
});

app.delete("/api/announcements/:id", (req, res) => {
  const { id } = req.params;
  db.announcements = db.announcements.filter(a => a.id !== id);
  saveDB(db);
  res.json({ message: "Announcement deleted" });
});

// 13. Timetables API
app.get("/api/timetable", (req, res) => {
  const enriched = db.timetables.map(tt => {
    const cls = db.classes.find(c => c.id === tt.classId);
    const sub = db.subjects.find(s => s.id === tt.subjectId);
    const teacher = db.teachers.find(t => t.id === tt.teacherId);
    const teacherUser = teacher ? db.users.find(u => u.id === teacher.userId) : null;

    return {
      ...tt,
      className: cls ? cls.name : "Unknown",
      subjectName: sub ? sub.name : "Unknown",
      teacherName: teacherUser ? teacherUser.name : "Unknown"
    };
  });
  res.json(enriched);
});

app.post("/api/timetable", (req, res) => {
  const { classId, subjectId, teacherId, dayOfWeek, startTime, endTime, roomNumber } = req.body;
  if (!classId || !subjectId || !teacherId || !dayOfWeek || !startTime || !endTime) {
    res.status(400).json({ error: "Required fields missing for timetable entry" });
    return;
  }

  const newTt: Timetable = {
    id: `tt-${Date.now()}`,
    classId,
    subjectId,
    teacherId,
    dayOfWeek: Number(dayOfWeek),
    startTime,
    endTime,
    roomNumber: roomNumber || "Main Hall"
  };

  db.timetables.push(newTt);
  saveDB(db);
  res.status(201).json(newTt);
});


// Setup Vite Dev Server / Static Assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

 app.listen(PORT, "0.0.0.0", () => {
   console.log(`Server running on http://localhost:${PORT}`);
 });
}

if (process.env.NODE_ENV !== "production") {
  startServer();
}

export default app;
