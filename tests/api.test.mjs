// tests/api.test.mjs
// End-to-end tests for the TSSMS API. Run with: npm test
//
// Starts real API servers on local ports, each with its own temporary data
// file, so your own data/db.json is never touched.
//
// Set TEST_DATABASE_URL to also test Postgres with two servers sharing one
// database (saves from both kept, sessions valid on both, cold starts).
// That database is WIPED: use a throwaway one, never the school's.

import { fork } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";

const OWNER = { email: "owner@test.local", password: "Owner-Pass-123" };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tssms-test-"));
const servers = [];
let passed = 0;
const failures = [];

function startServer(port, env) {
  const child = fork("tests/instance.mjs", [String(port)], {
    execArgv: ["--import", "tsx"],
    env: {
      ...process.env,
      NODE_ENV: "production",
      DATABASE_URL: "",
      POSTGRES_URL: "",
      AUTH_SECRET: "",
      ADMIN_EMAIL: OWNER.email,
      ADMIN_PASSWORD: OWNER.password,
      DEMO_ACCOUNTS: "on",
      SEED_DEMO_DATA: "on",
      DATA_FILE: path.join(tmp, `db-${port}.json`),
      ...env,
    },
    stdio: ["ignore", "ignore", "pipe", "ipc"],
  });
  servers.push(child);
  return new Promise((resolve, reject) => {
    let log = "";
    child.stderr.on("data", d => { log += d; });
    child.on("message", m => m === "ready" && resolve(`http://localhost:${port}`));
    child.on("exit", code => reject(new Error(`server on ${port} exited (${code}):\n${log}`)));
  });
}

async function call(base, method, p, body, token, ip) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = "Bearer " + token;
  if (ip) headers["x-forwarded-for"] = ip;
  const r = await fetch(base + p, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const text = await r.text();
  let json;
  try { json = JSON.parse(text); } catch { json = text; }
  return { status: r.status, json, text };
}

async function login(base, email, password, ip) {
  const r = await call(base, "POST", "/api/auth/login", { email, password }, null, ip);
  return { status: r.status, token: r.json?.token };
}

function check(name, ok, detail = "") {
  if (ok) { passed++; console.log("  ok   " + name); }
  else { failures.push(name); console.log("  FAIL " + name + (detail ? "  -> " + detail : "")); }
}

function section(title) { console.log("\n" + title); }

// ---------------------------------------------------------------------------

async function sampleSchoolTests(A) {
  section("Sign-in and sessions");
  let r = await call(A, "GET", "/api/students");
  check("API refuses requests without a session", r.status === 401);
  r = await call(A, "GET", "/api/auth/config");
  check("login page config says demo accounts are on", r.json.demoAccounts === true);
  const owner = (await login(A, OWNER.email, OWNER.password)).token;
  check("owner admin from ADMIN_EMAIL/ADMIN_PASSWORD signs in", !!owner);
  check("owner rejects a wrong password", (await login(A, OWNER.email, "wrong")).status === 401);
  r = await call(A, "GET", "/api/students", null, owner + "x");
  check("tampered token is refused", r.status === 401);
  r = await call(A, "GET", "/api/students", null, "demo-jwt-token-for-u-admin-1-SUPER_ADMIN");
  check("old fake demo token is refused", r.status === 401);

  const student = (await login(A, "student1@example.com", "student123")).token;
  const parent = (await login(A, "parent1@example.com", "parent123")).token;
  const teacher = (await login(A, "teacher1@example.com", "teacher123")).token;
  check("demo accounts sign in with their role password", !!(student && parent && teacher));

  section("Role permissions");
  r = await call(A, "DELETE", "/api/students/s-1", null, student);
  check("student cannot delete a student", r.status === 403);
  r = await call(A, "POST", "/api/announcements", { title: "x", content: "y" }, student);
  check("student cannot post an announcement", r.status === 403);
  r = await call(A, "POST", "/api/exams", {}, teacher);
  check("teacher may manage exams", r.status !== 403 && r.status !== 401);
  r = await call(A, "POST", "/api/auth/signup", { name: "E", email: "evil@x.com", password: "longpassword", role: "SUPER_ADMIN" });
  check("nobody can sign up as an admin", r.status === 403);
  r = await call(A, "POST", "/api/auth/signup", { name: "R", email: "reg@x.com", password: "longpassword", role: "SCHOOL_ADMIN" }, owner);
  check("a Super Admin can create an admin", r.status === 201 && r.json.user.role === "SCHOOL_ADMIN");
  r = await call(A, "POST", "/api/auth/signup", { name: "K", email: "kid@x.com", password: "short", role: "STUDENT" });
  check("sign-up needs 8+ character passwords", r.status === 400);

  section("What each role can see");
  r = await call(A, "GET", "/api/students", null, owner);
  check("admin sees all 5 students, no password data", r.json.length === 5 && !r.text.includes('"password"'));
  r = await call(A, "GET", "/api/students", null, student);
  check("student sees only themselves", r.json.length === 1 && r.json[0].id === "s-1");
  r = await call(A, "GET", "/api/students", null, parent);
  check("parent sees only their children", r.json.map(s => s.id).sort().join() === "s-1,s-4");
  r = await call(A, "GET", "/api/payments", null, parent);
  check("parent sees only their children's fees", r.json.length > 0 && r.json.every(p => ["s-1", "s-4"].includes(p.studentId)));
  r = await call(A, "GET", "/api/payments", null, teacher);
  check("teacher sees no fees", Array.isArray(r.json) && r.json.length === 0);
  r = await call(A, "GET", "/api/stats", null, student);
  check("fee totals on the dashboard are admin-only", r.json.collectedFees === 0 && r.json.monthlyRevenue.length === 0);
  r = await call(A, "GET", "/api/parents", null, parent);
  check("parent sees only their own parent record", r.json.length === 1 && r.json[0].userId === "u-prnt-1");

  section("Record ownership");
  r = await call(A, "POST", "/api/submissions", { assignmentId: "asm-1", studentId: "s-2", fileName: "x.pdf" }, student);
  check("student cannot submit work as someone else", r.status === 403);
  r = await call(A, "POST", "/api/submissions", { assignmentId: "asm-1", studentId: "s-1", fileName: "x.pdf" }, student);
  check("student can submit their own work", r.status < 400);
  r = await call(A, "PUT", "/api/payments/pay-3/pay", { paidAmount: 1 }, parent);
  check("parent cannot pay another family's fee", r.status === 403);
  r = await call(A, "PUT", "/api/payments/pay-1/pay", { paidAmount: 1 }, parent);
  check("parent can pay their child's fee", r.status < 400);

  section("Every route works");
  const day = "2027-01-01";
  const routes = [
    ["GET", "/api/stats"], ["GET", "/api/parents"], ["GET", "/api/students"], ["GET", "/api/teachers"],
    ["GET", "/api/classes"], ["GET", "/api/subjects"], ["GET", `/api/attendance?classId=c-1&date=${day}`],
    ["GET", "/api/exams"], ["GET", "/api/results"], ["GET", "/api/assignments"], ["GET", "/api/submissions"],
    ["GET", "/api/books"], ["GET", "/api/borrow"], ["GET", "/api/payments"], ["GET", "/api/announcements"],
    ["GET", "/api/timetable"],
    ["POST", "/api/students", { name: "Route Kid", email: "routekid@x.com", classId: "c-1", parentId: "p-1" }],
    ["POST", "/api/teachers", { name: "Route Tch", email: "routetch@x.com", specialization: "Math" }],
    ["POST", "/api/classes", { name: "Grade 12 Z", grade: 12, section: "Z", academicYear: "2027" }],
    ["POST", "/api/subjects", { name: "Logic", code: "LOG1", creditHours: 2, classId: "c-1", teacherId: "t-1" }],
    ["POST", "/api/attendance", { classId: "c-1", date: day, records: [{ studentId: "s-1", status: "PRESENT" }, { studentId: "s-4", status: "ABSENT" }] }],
    ["POST", "/api/exams", { name: "Quiz Z", type: "QUIZ", maxMarks: 20, date: day, subjectId: "sub-1" }],
    ["POST", "/api/results", { records: [{ studentId: "s-1", examId: "ex-1", marksObtained: 40 }] }],
    ["POST", "/api/assignments", { title: "HW Z", description: "d", dueDate: day, subjectId: "sub-1" }],
    ["PUT", "/api/submissions/subm-2/grade", { grade: "A", feedback: "good" }],
    ["POST", "/api/books", { title: "Book Z", author: "Au", isbn: "999", category: "Sci", quantity: 2 }],
    ["POST", "/api/borrow", { bookId: "b-1", studentId: "s-2", dueDate: day }],
    ["PUT", "/api/borrow/br-2/return"],
    ["POST", "/api/payments", { studentId: "s-2", title: "Fee Z", amount: 100, dueDate: day }],
    ["POST", "/api/announcements", { title: "Ann Z", content: "c" }],
    ["POST", "/api/timetable", { classId: "c-1", subjectId: "sub-1", teacherId: "t-1", dayOfWeek: 1, startTime: "08:00", endTime: "09:00" }],
    ["PUT", "/api/students/s-3", { name: "Student Three Renamed" }],
    ["DELETE", "/api/announcements/ann-2"],
    ["DELETE", "/api/students/s-5"],
  ];
  const broken = [];
  for (const [m, p, b] of routes) {
    const res = await call(A, m, p, b, owner);
    if (res.status >= 400) broken.push(`${m} ${p} -> ${res.status} ${res.text.slice(0, 100)}`);
  }
  check(`all ${routes.length} routes succeed for an admin`, broken.length === 0, broken.join(" | "));
  r = await call(A, "GET", `/api/attendance?classId=c-1&date=${day}`, null, owner);
  check("attendance is saved and filtered by class and date", r.json.length === 2 && r.json.every(a => a.date === day));
  await call(A, "POST", "/api/attendance", { classId: "c-1", date: day, records: [{ studentId: "s-1", status: "LATE" }, { studentId: "s-4", status: "PRESENT" }] }, owner);
  r = await call(A, "GET", `/api/attendance?classId=c-1&date=${day}`, null, owner);
  check("saving a day again replaces it", r.json.length === 2 && r.json.find(a => a.studentId === "s-1").status === "LATE");
  r = await call(A, "GET", "/api/stats", null, owner);
  check("dashboard shows the real student count", r.json.totalStudents === 5, String(r.json.totalStudents));
  check("dashboard attendance trend includes today", r.json.attendanceTrend.some(d => d.date === "01-01" && d.rate === 100), JSON.stringify(r.json.attendanceTrend));

  section("Accounts and passwords");
  r = await call(A, "POST", "/api/students", { name: "New Kid", email: "newkid@x.com" }, owner);
  check("admin-created account gets a temporary password", r.status === 201 && typeof r.json.temporaryPassword === "string");
  check("...which signs in", (await login(A, "newkid@x.com", r.json.temporaryPassword)).status === 200);
  r = await call(A, "POST", "/api/students", { name: "Dup", email: "newkid@x.com" }, owner);
  check("duplicate email is refused", r.status === 409);
  r = await call(A, "POST", "/api/auth/change-password", { currentPassword: "wrong", newPassword: "newpass123" }, student);
  check("changing password needs the current one", r.status === 400);
  r = await call(A, "POST", "/api/auth/change-password", { currentPassword: "student123", newPassword: "newpass123" }, student);
  check("student changes their own password", r.status === 200);
  check("old password stops working", (await login(A, "student1@example.com", "student123")).status === 401);
  check("new password works", (await login(A, "student1@example.com", "newpass123")).status === 200);
  const schoolAdmin = (await login(A, "schooladmin1@example.com", "admin123")).token;
  r = await call(A, "PUT", "/api/users/u-admin-1/password", null, schoolAdmin);
  check("a School Admin cannot reset a Super Admin", r.status === 403);
  r = await call(A, "PUT", "/api/users/u-std-1/password", null, schoolAdmin);
  check("a School Admin can reset a student", r.status === 200 && !!r.json.temporaryPassword);
  r = await call(A, "GET", "/api/teachers", null, owner);
  check("no password hashes ever leave the server", !r.text.includes("scrypt:") && !r.text.includes("ownerEnvPassword"));

  section("Backup download");
  r = await call(A, "GET", "/api/admin/backup", null, owner);
  check("Super Admin downloads a backup of every collection", r.status === 200 && Object.keys(r.json.data).length === 16 && r.json.data.students.length === r.json.counts.students);
  check("backup includes attendance", r.json.data.attendance.length > 0);
  check("backup leaves out password hashes", !r.text.includes("scrypt:") && !r.text.includes('"password"'));
  r = await call(A, "GET", "/api/admin/backup", null, schoolAdmin);
  check("School Admin cannot download a backup", r.status === 403);
  r = await call(A, "GET", "/api/admin/backup", null, teacher);
  check("teacher cannot download a backup", r.status === 403);

  section("Failed sign-in limits");
  const ip = "203.0.113.7";
  for (let i = 0; i < 5; i++) await login(A, "teacher1@example.com", "wrong" + i, ip);
  check("6th try after 5 failures is blocked", (await login(A, "teacher1@example.com", "teacher123", ip)).status === 429);
  check("same account from another network still works", (await login(A, "teacher1@example.com", "teacher123", "198.51.100.9")).status === 200);
  const ip2 = "203.0.113.8";
  for (let i = 0; i < 20; i++) await login(A, `nobody${i}@x.com`, "x", ip2);
  check("a network is blocked after 20 failures", (await login(A, "parent1@example.com", "parent123", ip2)).status === 429);
}

async function emptySchoolTests(E) {
  section("Empty school (no SEED_DEMO_DATA)");
  const owner = (await login(E, OWNER.email, OWNER.password)).token;
  check("owner can sign in", !!owner);
  let r = await call(E, "GET", "/api/students", null, owner);
  check("no students", Array.isArray(r.json) && r.json.length === 0);
  r = await call(E, "GET", "/api/stats", null, owner);
  check("dashboard shows real zeros", r.json.totalStudents === 0 && r.json.attendanceRate === 0);
  check("no demo admin exists", (await login(E, "admin@example.com", "admin123")).status === 401);

  section("Choosing a class at sign-up, approved or reassigned by an admin");
  const join = (email, grade, section, classId) => call(E, "POST", "/api/auth/signup", {
    name: "New Student", email, password: "longpassword", role: "STUDENT", extraDetails: { grade, section, classId },
  });
  const a = await join("g11a@x.com", 11, "G");
  await join("g11b@x.com", 11, "g");
  await join("bad@x.com", 13, "A", "c-someone-elses");
  let classes = (await call(E, "GET", "/api/classes", null, owner)).json;
  let students = (await call(E, "GET", "/api/students", null, owner)).json;
  const byEmail = email => students.find(s => s.user?.email === email);
  check("sign-up creates no class and places nobody yet", classes.length === 0 && students.every(s => s.classId === null), JSON.stringify(classes));
  check("the chosen class waits as a request", byEmail("g11a@x.com")?.placementStatus === "PENDING" && byEmail("g11b@x.com")?.requestedClassName === "Grade 11G");
  check("a grade outside 9 to 12 makes no request", !byEmail("bad@x.com")?.placementStatus);

  const sA = byEmail("g11a@x.com"), sB = byEmail("g11b@x.com"), sBad = byEmail("bad@x.com");
  const mine = await call(E, "GET", "/api/students", null, a.json.token);
  check("the student sees their own pending request", mine.json.length === 1 && mine.json[0].placementStatus === "PENDING");
  r = await call(E, "PUT", `/api/students/${sA.id}/placement`, { action: "approve" }, a.json.token);
  check("a student cannot approve their own request", r.status === 403, r.status);

  r = await call(E, "PUT", `/api/students/${sA.id}/placement`, { action: "approve" }, owner);
  check("admin approves: student is placed in the class they chose", r.status === 200 && r.json.className === "Grade 11G" && r.json.placementStatus === "APPROVED", JSON.stringify(r.json));
  r = await call(E, "PUT", `/api/students/${sA.id}/placement`, { action: "approve" }, owner);
  check("an answered request cannot be answered again", r.status === 400);

  r = await call(E, "PUT", `/api/students/${sB.id}/placement`, { action: "reject" }, owner);
  check("rejecting without a class to assign is refused", r.status === 400);
  r = await call(E, "PUT", `/api/students/${sB.id}/placement`, { action: "reject", grade: 9, section: "C" }, owner);
  check("admin rejects and assigns another class", r.status === 200 && r.json.className === "Grade 9C" && r.json.placementStatus === "REASSIGNED", JSON.stringify(r.json));
  r = await call(E, "PUT", `/api/students/${sBad.id}/placement`, { action: "approve" }, owner);
  check("a student with no request has nothing to approve", r.status === 400);

  classes = (await call(E, "GET", "/api/classes", null, owner)).json;
  check("only the classes actually used were created", classes.map(c => c.name).sort().join() === "Grade 11G,Grade 9C", JSON.stringify(classes.map(c => c.name)));
}

async function demoOffTests(C) {
  section("Demo accounts off (DEMO_ACCOUNTS=off)");
  let r = await call(C, "GET", "/api/auth/config");
  check("login page hides the demo buttons", r.json.demoAccounts === false);
  check("demo admin password is refused", (await login(C, "admin@example.com", "admin123")).status === 401);
  check("owner still signs in", (await login(C, OWNER.email, OWNER.password)).status === 200);
}

async function postgresTests(url) {
  section("Postgres with two servers sharing one database");
  const { default: pg } = await import("pg");
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  await client.query("DROP TABLE IF EXISTS records, app_kv");
  await client.end();

  const env = { DATABASE_URL: url };
  const A = await startServer(4111, env);
  const B = await startServer(4112, env);
  const owner = (await login(A, OWNER.email, OWNER.password)).token;
  let r = await call(B, "GET", "/api/students", null, owner);
  check("a session from one server works on the other", r.status === 200 && r.json.length === 5);
  await Promise.all(Array.from({ length: 10 }, (_, i) =>
    call(i % 2 ? A : B, "POST", "/api/announcements", { title: "Concurrent " + i, content: "x" }, owner)));
  r = await call(A, "GET", "/api/announcements", null, owner);
  const kept = r.json.filter(a => a.title.startsWith("Concurrent ")).length;
  check("10 saves at once from both servers are all kept", kept === 10, String(kept));
  await Promise.all([
    call(A, "PUT", "/api/students/s-1", { name: "Edit A" }, owner),
    call(B, "PUT", "/api/students/s-2", { name: "Edit B" }, owner),
  ]);
  r = await call(A, "GET", "/api/students", null, owner);
  check("parallel edits to two students are both kept", r.text.includes("Edit A") && r.text.includes("Edit B"));
  r = await call(B, "GET", "/api/admin/backup", null, owner);
  check("backup from Postgres includes every collection and attendance", r.status === 200 && Object.keys(r.json.data).length === 16 && r.json.data.attendance.length > 0);
  r = await call(A, "POST", "/api/auth/change-password", { currentPassword: OWNER.password, newPassword: "Owner-New-456" }, owner);
  const C = await startServer(4113, env);
  check("owner's password change survives a cold start", (await login(C, OWNER.email, "Owner-New-456")).status === 200);
  const D = await startServer(4114, { ...env, ADMIN_PASSWORD: "Rotated-789" });
  check("changing ADMIN_PASSWORD in settings applies it", (await login(D, OWNER.email, "Rotated-789")).status === 200);
}

// ---------------------------------------------------------------------------

try {
  const [A, E, C] = await Promise.all([
    startServer(4101, {}),
    startServer(4102, { SEED_DEMO_DATA: "off" }),
    startServer(4103, { DEMO_ACCOUNTS: "off" }),
  ]);
  await sampleSchoolTests(A);
  await emptySchoolTests(E);
  await demoOffTests(C);
  if (process.env.TEST_DATABASE_URL) await postgresTests(process.env.TEST_DATABASE_URL);
  else console.log("\n(Postgres tests skipped: set TEST_DATABASE_URL to a throwaway database to run them)");
} catch (error) {
  failures.push(String(error));
  console.error(error);
} finally {
  for (const s of servers) s.kill();
  fs.rmSync(tmp, { recursive: true, force: true });
}

console.log(`\n${passed} passed, ${failures.length} failed`);
process.exit(failures.length ? 1 : 0);
