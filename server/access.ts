// server/access.ts
// Runs before every API route: loads the data the route needs, checks the
// session, applies role permissions and record ownership, limits list
// responses to what the user may see, and saves changes before replying.

import express from "express";
import {
  db, withData, COLLECTIONS, hasChanges, persistChanges, type CollectionName,
  type AttendanceFilter,
} from "./storage.js";
import {
  getAuthSecret, verifyToken, ensureOwnerAdmin, linkedStudentIds, ADMINS,
  STAFF,
} from "./auth.js";

// List endpoints whose rows belong to one student, and how to find that student
export const STUDENT_SCOPED_LISTS: Record<string, (row: any) => string | undefined> = {
  "/api/students": row => row.id,
  "/api/attendance": row => row.studentId,
  "/api/results": row => row.studentId,
  "/api/submissions": row => row.studentId,
  "/api/borrow": row => row.studentId,
  "/api/payments": row => row.studentId,
};

// Write routes where a student or parent may only act on their own records
export function ownsWriteTarget(method: string, fullPath: string, body: any, linked: Set<string>): boolean {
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

// --- Per-request middleware: load data, persist changes, authenticate ---

// Which roles may call each write route; anything not listed is admin-only
export const WRITE_PERMISSIONS: [string, RegExp, string[]][] = [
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

export const PUBLIC_ROUTES = ["/api/auth/login", "/api/auth/signup", "/api/auth/config"];

// Which collections each API area reads or writes, besides users, students
// and parents (always loaded for sign-in and access checks). A handler that
// touches anything else fails loudly, so a gap shows up in testing.
export const BASE_COLLECTIONS: CollectionName[] = ["users", "students", "parents"];
export const COLLECTIONS_BY_AREA: Record<string, CollectionName[]> = {
  auth: ["teachers", "classes"],
  users: [],
  parents: [],
  stats: ["payments", "results", "teachers", "classes", "books"],
  students: ["classes"],
  teachers: ["teachers"],
  classes: ["classes", "teachers"],
  subjects: ["subjects", "classes", "teachers"],
  attendance: [],
  exams: ["exams", "subjects", "classes"],
  results: ["results", "exams", "subjects"],
  assignments: ["assignments", "subjects", "classes"],
  submissions: ["submissions", "assignments"],
  books: ["books"],
  borrow: ["borrowRecords", "books"],
  payments: ["payments"],
  announcements: ["announcements"],
  timetable: ["timetables", "classes", "subjects", "teachers"],
  // Backup export reads everything
  admin: COLLECTIONS,
};

// Attendance is the largest collection, so only the needed slice is loaded
export function attendanceNeeded(req: express.Request, area: string): AttendanceFilter | "none" {
  if (area === "admin") return {}; // all attendance, for the backup
  if (area !== "attendance") return "none";
  if (req.method === "GET") {
    const q = req.query as Record<string, unknown>;
    return {
      classId: typeof q.classId === "string" ? q.classId : undefined,
      date: typeof q.date === "string" ? q.date : undefined,
    };
  }
  const date = req.body?.date;
  return typeof date === "string" && date ? { date } : "none";
}

// Mounted on /api in app.ts
export async function apiAccess(req: express.Request, res: express.Response, next: express.NextFunction) {
  const fullPath = req.originalUrl.split("?")[0];
  const area = fullPath.split("/")[2] || "";
  const collections = [...BASE_COLLECTIONS, ...(COLLECTIONS_BY_AREA[area] || [])];
  try {
    await withData(`${req.method} ${fullPath}`, collections, attendanceNeeded(req, area), () => {
      authorize(req, res, next, fullPath).catch(error => {
        console.error(error);
        if (!res.headersSent) res.status(503).json({ error: "The database is unavailable, please try again" });
      });
    });
  } catch (error) {
    console.error(error);
    if (!res.headersSent) res.status(503).json({ error: "The database is unavailable, please try again" });
  }
}

export async function authorize(req: express.Request, res: express.Response, next: express.NextFunction, fullPath: string) {
    ensureOwnerAdmin();

    // Write any changes to the database before the response goes out
    const originalJson = res.json.bind(res);
    res.json = ((body: any) => {
      if (!hasChanges()) return originalJson(body);
      persistChanges()
        .then(() => originalJson(body))
        .catch(err => {
          console.error(err);
          res.status(500);
          originalJson({ error: "Failed to save changes, please try again" });
        });
      return res;
    }) as any;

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
}

