// server/routes/auth.ts
// Sign-in and account routes
// Login, signup, password change, admin password reset, and the public
// config the login page reads.

import express from "express";
import {
  db, saveDB,
} from "../storage.js";
import {
  hashPassword, verifyPassword, publicUser, uid, authSecret, signToken,
  temporaryPassword, MAX_FAILS_PER_ACCOUNT, MAX_FAILS_PER_IP, clientIp,
  failCount, addFail, clearFails, demoAccountsEnabled, ADMINS,
} from "../auth.js";
import type {
  User, Student, Teacher, Parent,
} from "../../shared/types.js";

const router = express.Router();

// Change your own password
router.post("/api/auth/change-password", (req, res) => {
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
router.put("/api/users/:id/password", (req, res) => {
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

router.get("/api/auth/config", (req, res) => {
  res.json({ demoAccounts: demoAccountsEnabled });
});

// API REST Endpoints

// 1. Auth Endpoint (Credential check, returns mock JWT-like state)
router.post("/api/auth/login", async (req, res) => {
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

// Classes students can pick when signing up: Grade 9 to 12, sections A to G
const SIGNUP_GRADES = [9, 10, 11, 12];
const SIGNUP_SECTIONS = ["A", "B", "C", "D", "E", "F", "G"];

function currentAcademicYear(): string {
  const existing = db.classes.map(c => c.academicYear).filter(Boolean).sort();
  if (existing.length) return existing[existing.length - 1];
  const now = new Date();
  const start = now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1; // school year starts in September
  return `${start}/${start + 1}`;
}

// Returns the id of the class for this grade and section, creating it the
// first time a student picks it. Anything outside the allowed list is ignored.
function classIdFor(grade: unknown, section: unknown): string | null {
  const g = Number(grade);
  const sec = String(section || "").toUpperCase();
  if (!SIGNUP_GRADES.includes(g) || !SIGNUP_SECTIONS.includes(sec)) return null;
  const found = db.classes.find(c => Number(c.grade) === g && String(c.section).toUpperCase() === sec);
  if (found) return found.id;
  const created = {
    id: `c-${uid()}`,
    name: `Grade ${g}${sec}`,
    grade: g,
    section: sec,
    academicYear: currentAcademicYear(),
    advisorTeacherId: null,
  };
  db.classes.push(created);
  return created.id;
}

// 1b. Signup Endpoint (Creates new User and role-specific profile entry)
router.post("/api/auth/signup", (req, res) => {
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

  const userId = `u-${role.toLowerCase().substring(0, 3)}-${uid()}`;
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
      id: `s-${uid()}`,
      userId: userId,
      studentId: studentIdStr,
      dateOfBirth: extraDetails?.dateOfBirth || "2010-01-01",
      gender: extraDetails?.gender || "Male",
      address: extraDetails?.address || "Addis Ababa",
      enrollmentDate: new Date().toISOString().split('T')[0],
      classId: classIdFor(extraDetails?.grade, extraDetails?.section),
      parentId: extraDetails?.parentId || null
    };
    db.students.push(newStudent);
  } else if (role === "TEACHER") {
    const teacherCount = db.teachers.length + 1;
    const teacherIdStr = `TCH/2026/${String(100 + teacherCount).padStart(4, '0')}`;
    const newTeacher: Teacher = {
      id: `t-${uid()}`,
      userId: userId,
      teacherId: teacherIdStr,
      specialization: extraDetails?.specialization || "General Studies",
      workload: Number(extraDetails?.workload) || 12,
      bio: extraDetails?.bio || ""
    };
    db.teachers.push(newTeacher);
  } else if (role === "PARENT") {
    const newParent: Parent = {
      id: `p-${uid()}`,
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

export default router;
