// server/app.ts
// Full-Stack Express Server with simulated persistent database for TSSMS

import "dotenv/config";
import express from "express";
import path from "path";
import cors from "cors";
import {
  db, saveDB, attendanceSummary,
} from "./storage.js";

import {
  uid, ADMINS,
} from "./auth.js";
import {
  apiAccess,
} from "./access.js";
import peopleRoutes from "./routes/people.js";
import authRoutes from "./routes/auth.js";
import type {
  Student, Class, Subject, Attendance, Exam, Result, Assignment, Submission,
  Book, BorrowRecord, Payment, Announcement, Timetable,
} from "../shared/types.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use("/api", apiAccess);
app.use(peopleRoutes);
app.use(authRoutes);

// 2. Dashboard Stats
app.get("/api/stats", async (req, res) => {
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

  // Attendance: overall rate, and the rate on each of the last 7 recorded
  // days (totalled in the database, so attendance is never loaded whole)
  let summary;
  try {
    summary = await attendanceSummary();
  } catch (error) {
    console.error(error);
    res.status(503).json({ error: "The database is unavailable, please try again" });
    return;
  }
  const rate = (present: number, total: number) => total > 0 ? Number(((present / total) * 100).toFixed(1)) : 0;
  const attendanceRate = rate(summary.present, summary.total);
  const attendanceTrend = summary.byDate.map(d => ({ date: d.date.slice(5), rate: rate(d.present, d.total) }));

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
    id: `ex-${uid()}`,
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
    id: `asm-${uid()}`,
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
    id: `subm-${uid()}`,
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
    id: `b-${uid()}`,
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
    id: `br-${uid()}`,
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
    id: `pay-${uid()}`,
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
    id: `ann-${uid()}`,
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
    id: `tt-${uid()}`,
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
