// server/routes/academics.ts
// Teaching and learning
// Attendance, exams, results, assignments and submissions.

import express from "express";
import {
  db, saveDB,
} from "../storage.js";
import {
  uid,
} from "../auth.js";
import type {
  Student, Class, Subject, Attendance, Exam, Result, Assignment, Submission,
} from "../../shared/types.js";

const router = express.Router();

// 7. Attendance Management API
router.get("/api/attendance", (req, res) => {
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

router.post("/api/attendance", (req, res) => {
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
router.get("/api/exams", (req, res) => {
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

router.post("/api/exams", (req, res) => {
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

router.get("/api/results", (req, res) => {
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

router.post("/api/results", (req, res) => {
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
router.get("/api/assignments", (req, res) => {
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

router.post("/api/assignments", (req, res) => {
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
router.get("/api/submissions", (req, res) => {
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

router.post("/api/submissions", (req, res) => {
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

router.put("/api/submissions/:id/grade", (req, res) => {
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

export default router;
