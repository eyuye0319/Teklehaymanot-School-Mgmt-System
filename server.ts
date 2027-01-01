// server.ts
// Full-Stack Express Server with simulated persistent database for TSSMS

import express from "express";
import fs from "fs";
import path from "path";
import cors from "cors";
import crypto from "crypto";
import {
  initialUsers, initialTeachers, initialParents, initialClasses, 
  initialStudents, initialSubjects, initialAttendance, initialExams, 
  initialResults, initialAssignments, initialSubmissions, initialBooks, 
  initialBorrowRecords, initialPayments, initialAnnouncements, initialTimetable, 
  initialStats 
} from "./src/db/initial_data.js";


import type { 
  User, Student, Teacher, Parent, Class, Subject, Attendance, 
  Exam, Result, Assignment, Submission, Book, BorrowRecord, 
  Payment, Announcement, Timetable 
} from "./src/types.js";

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(process.cwd(), "src", "db", "simulated_db.json");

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
  const { password, ...rest } = user as any;
  return rest as T;
}

// Ensure Database directory exists
const dbDir = path.dirname(DB_PATH);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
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

function loadDB(): DatabaseSchema {
  try {
    if (fs.existsSync(DB_PATH)) {
      const data = fs.readFileSync(DB_PATH, "utf-8");
      return JSON.parse(data);
    }
  } catch (error) {
    console.error("Failed to load simulated DB, falling back to seed data", error);
  }
  
  // Seed initial data if file doesn't exist or is invalid
  const defaultDB: DatabaseSchema = {
    users: initialUsers,
    teachers: initialTeachers,
    parents: initialParents,
    classes: initialClasses,
    students: initialStudents,
    subjects: initialSubjects,
    attendance: initialAttendance,
    exams: initialExams,
    results: initialResults,
    assignments: initialAssignments,
    submissions: initialSubmissions,
    books: initialBooks,
    borrowRecords: initialBorrowRecords,
    payments: initialPayments,
    announcements: initialAnnouncements,
    timetables: initialTimetable
  };
  saveDB(defaultDB);
  return defaultDB;
}

function saveDB(db: DatabaseSchema) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
  } catch (error) {
    console.error("Failed to persist simulated DB", error);
  }
}

// Load DB once at start
let db = loadDB();

// API REST Endpoints

// 1. Auth Endpoint (Credential check, returns mock JWT-like state)
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: "Email and password are required" });
    return;
  }

  // Handle default demonstration log-ins
  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  if (typeof password !== "string" || !verifyPassword(user, password)) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  res.json({
    user: publicUser(user),
    token: `demo-jwt-token-for-${user.id}-${user.role}`,
    message: "Successfully logged in via Role-Based Access Control"
  });
});

// 1b. Signup Endpoint (Creates new User and role-specific profile entry)
app.post("/api/auth/signup", (req, res) => {
  const { name, email, password, role, extraDetails } = req.body;
  if (!name || !email || !password || !role) {
    res.status(400).json({ error: "Name, email, password, and role are required" });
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
    token: `demo-jwt-token-for-${newUser.id}-${newUser.role}`,
    message: "Registration successful"
  });
});

// 2. Dashboard Stats
app.get("/api/stats", (req, res) => {
  const studentsCount = db.students.length;
  const teachersCount = db.teachers.length;
  const classesCount = db.classes.length;
  const booksCount = db.books.length;

  // Calculate live finance stats
  let outstandingFees = 0;
  let collectedFees = 0;
  db.payments.forEach(p => {
    collectedFees += p.paidAmount;
    outstandingFees += (p.amount - p.paidAmount);
  });

  // Calculate overall attendance rate
  const totalAtt = db.attendance.length;
  const presentAtt = db.attendance.filter(a => a.status === 'PRESENT' || a.status === 'LATE').length;
  const attendanceRate = totalAtt > 0 ? Number(((presentAtt / totalAtt) * 100).toFixed(1)) : 95.0;

  res.json({
    totalStudents: studentsCount * 12 + 82, // scaled for realistic dashboard look
    totalTeachers: teachersCount,
    totalClasses: classesCount,
    totalBooks: booksCount * 25 + 50,
    attendanceRate,
    outstandingFees,
    collectedFees,
    monthlyRevenue: initialStats.monthlyRevenue,
    attendanceTrend: initialStats.attendanceTrend,
    gradeDistribution: initialStats.gradeDistribution
  });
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
  const { name, email, dateOfBirth, gender, address, classId, parentId } = req.body;
  if (!name || !email) {
    res.status(400).json({ error: "Name and Email are required" });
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

  res.status(201).json({ ...newStudent, user: newUser });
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
  const { name, email, specialization, workload, bio } = req.body;
  if (!name || !email) {
    res.status(400).json({ error: "Name and Email are required" });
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

  res.status(201).json({ ...newTeacher, user: newUser });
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
