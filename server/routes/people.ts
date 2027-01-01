// server/routes/people.ts
// People and school structure
// Students, teachers, parents, classes and subjects.

import express from "express";
import {
  db, saveDB,
} from "../storage.js";
import {
  hashPassword, publicUser, uid, temporaryPassword, prepareAccountPassword,
  ADMINS,
} from "../auth.js";
import { classIdFor, validPlacement } from "../classes.js";
import type {
  User, Student, Teacher, Parent, Class, Subject,
} from "../../shared/types.js";

const router = express.Router();

// Parent list (used to link a parent to a student). Admins see every
// parent; a parent sees only their own record; others see none.
router.get("/api/parents", (req, res) => {
  const user = (req as any).user as User;
  const list = ADMINS.includes(user.role)
    ? db.parents
    : user.role === "PARENT" ? db.parents.filter(p => p.userId === user.id) : [];
  res.json(list.map(p => ({ ...p, user: publicUser(db.users.find(u => u.id === p.userId)) })));
});

// 3. Student Management API
router.get("/api/students", (req, res) => {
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
      requestedClassName: s.requestedClass ? `Grade ${s.requestedClass.grade}${s.requestedClass.section}` : undefined,
      parentName: parentUserObj ? parentUserObj.name : "No Parent Linked"
    };
  });
  res.json(enrichedStudents);
});

router.post("/api/students", (req, res) => {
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
  const newUserId = `u-std-${uid()}`;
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
    id: `s-${uid()}`,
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

router.put("/api/students/:id", (req, res) => {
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
  // Placing a student by hand settles any class request they are waiting on
  if (student.placementStatus === "PENDING" && classId) {
    db.students[studentIndex].placementStatus = "REASSIGNED";
  }

  saveDB(db);
  res.json(db.students[studentIndex]);
});

// Class requests from sign-up. An admin approves the class the student
// picked, or rejects it and assigns the student to another class.
router.put("/api/students/:id/placement", (req, res) => {
  const student = db.students.find(s => s.id === req.params.id);
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }
  if (student.placementStatus !== "PENDING" || !student.requestedClass) {
    res.status(400).json({ error: "This student has no class request waiting" });
    return;
  }
  const { action, grade, section } = req.body || {};
  if (action === "approve") {
    student.classId = classIdFor(student.requestedClass.grade, student.requestedClass.section);
    student.placementStatus = "APPROVED";
  } else if (action === "reject") {
    const place = validPlacement(grade, section);
    if (!place) {
      res.status(400).json({ error: "Choose the class to put this student in (Grade 9 to 12, section A to G)" });
      return;
    }
    student.classId = classIdFor(place.grade, place.section);
    student.placementStatus = "REASSIGNED";
  } else {
    res.status(400).json({ error: "Action must be approve or reject" });
    return;
  }
  saveDB(db);
  const cls = db.classes.find(c => c.id === student.classId);
  res.json({ ...student, className: cls?.name });
});

router.delete("/api/students/:id", (req, res) => {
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
router.get("/api/teachers", (req, res) => {
  const enrichedTeachers = db.teachers.map(t => {
    const user = db.users.find(u => u.id === t.userId);
    return {
      ...t,
      user: publicUser(user)
    };
  });
  res.json(enrichedTeachers);
});

router.post("/api/teachers", (req, res) => {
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

  const newUserId = `u-tch-${uid()}`;
  const newUser: User = {
    id: newUserId,
    email: email.toLowerCase(),
    name,
    role: "TEACHER",
    createdAt: new Date().toISOString()
  };
  (newUser as any).password = hashPassword(account.password);

  const newTeacher: Teacher = {
    id: `t-${uid()}`,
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
router.get("/api/classes", (req, res) => {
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

router.post("/api/classes", (req, res) => {
  const { name, grade, section, academicYear, advisorTeacherId } = req.body;
  if (!name || !grade || !section) {
    res.status(400).json({ error: "Class name, grade, and section are required" });
    return;
  }

  const newClass: Class = {
    id: `c-${uid()}`,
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
router.get("/api/subjects", (req, res) => {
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

router.post("/api/subjects", (req, res) => {
  const { name, code, creditHours, classId, teacherId } = req.body;
  if (!name || !code || !classId) {
    res.status(400).json({ error: "Subject Name, Code, and Class ID are required" });
    return;
  }

  const newSubject: Subject = {
    id: `sub-${uid()}`,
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

export default router;
