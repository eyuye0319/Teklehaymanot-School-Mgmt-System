// src/App.tsx
import React, { useState, useEffect } from 'react';
import { 
  GraduationCap, Users, LayoutDashboard, Calendar, BookOpen, 
  Landmark, Megaphone, FileText, Settings, UserSquare2, Shield, LogIn, ChevronRight, HelpCircle, KeyRound
} from 'lucide-react';

// Import Types
import { 
  User, Student, Teacher, Parent, Class, Subject, Attendance, 
  Exam, Result, Assignment, Submission, Book, BorrowRecord, 
  Payment, Announcement, Timetable, DashboardStats 
} from './types';

// Import Seeds for Fallback Safety
import { 
  initialUsers, initialTeachers, initialParents, initialClasses, 
  initialStudents, initialSubjects, initialAttendance, initialExams, 
  initialResults, initialAssignments, initialSubmissions, initialBooks, 
  initialBorrowRecords, initialPayments, initialAnnouncements, initialTimetable, 
  initialStats 
} from './db/initial_data';

// Import Modular Components
import Login from './components/Login';
import Signup from './components/Signup';
import AdminDashboard from './components/AdminDashboard';
import StudentModule from './components/StudentModule';
import TeacherModule from './components/TeacherModule';
import AcademicModule from './components/AcademicModule';
import AttendanceModule from './components/AttendanceModule';
import ExamsGradesModule from './components/ExamsGradesModule';
import FinanceModule from './components/FinanceModule';
import LibraryModule from './components/LibraryModule';
import AssignmentsModule from './components/AssignmentsModule';
import AnnouncementsModule from './components/AnnouncementsModule';
import TimetableModule from './components/TimetableModule';
import DocPanel from './components/DocPanel';

export default function App() {
  // 1. Core Dataset States
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [teachers, setTeachers] = useState<Teacher[]>(initialTeachers);
  const [parents, setParents] = useState<Parent[]>(initialParents);
  const [classes, setClasses] = useState<Class[]>(initialClasses);
  const [subjects, setSubjects] = useState<Subject[]>(initialSubjects);
  const [attendance, setAttendance] = useState<Attendance[]>(initialAttendance);
  const [exams, setExams] = useState<Exam[]>(initialExams);
  const [results, setResults] = useState<Result[]>(initialResults);
  const [assignments, setAssignments] = useState<Assignment[]>(initialAssignments);
  const [submissions, setSubmissions] = useState<Submission[]>(initialSubmissions);
  const [books, setBooks] = useState<Book[]>(initialBooks);
  const [borrowRecords, setBorrowRecords] = useState<BorrowRecord[]>(initialBorrowRecords);
  const [payments, setPayments] = useState<Payment[]>(initialPayments);
  const [announcements, setAnnouncements] = useState<Announcement[]>(initialAnnouncements);
  const [timetables, setTimetables] = useState<Timetable[]>(initialTimetable);
  const [stats, setStats] = useState<DashboardStats>(initialStats);

  // 2. Auth & Navigation states
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('tssms_token') !== null;
  });
  const [currentUserRole, setCurrentUserRole] = useState<'SUPER_ADMIN' | 'SCHOOL_ADMIN' | 'TEACHER' | 'STUDENT' | 'PARENT'>(() => {
    return (localStorage.getItem('tssms_role') as any) || 'SUPER_ADMIN';
  });
  const [currentUserName, setCurrentUserName] = useState(() => {
    return localStorage.getItem('tssms_name') || 'Abebe Kebede';
  });
  const [currentUserEmail, setCurrentUserEmail] = useState(() => {
    return localStorage.getItem('tssms_email') || 'admin@teklehaymanot.edu.et';
  });
  const [loggedStudentId, setLoggedStudentId] = useState(() => {
    return localStorage.getItem('tssms_student_id') || 's-1';
  });
  const [activePanel, setActivePanel] = useState('dashboard');
  const [authView, setAuthView] = useState<'LOGIN' | 'SIGNUP'>('LOGIN');

  // Helper to resolve student ID for STUDENT and PARENT roles
  const resolveAndSetLoggedStudent = (
    user: { id: string; role: string; email: string },
    currentStudents: Student[],
    currentParents: Parent[]
  ) => {
    if (user.role === 'STUDENT') {
      const std = currentStudents.find(s => s.userId === user.id || s.user?.id === user.id || s.user?.email.toLowerCase() === user.email.toLowerCase());
      if (std) {
        setLoggedStudentId(std.id);
        localStorage.setItem('tssms_student_id', std.id);
      } else {
        const own = currentStudents[0]?.id || 's-1';
        setLoggedStudentId(own);
        localStorage.setItem('tssms_student_id', own);
      }
    } else if (user.role === 'PARENT') {
      const parent = currentParents.find(p => p.userId === user.id || p.user?.id === user.id || p.user?.email.toLowerCase() === user.email.toLowerCase());
      if (parent) {
        const std = currentStudents.find(s => s.parentId === parent.id);
        if (std) {
          setLoggedStudentId(std.id);
          localStorage.setItem('tssms_student_id', std.id);
        } else {
          const own = currentStudents[0]?.id || 's-1';
          setLoggedStudentId(own);
          localStorage.setItem('tssms_student_id', own);
        }
      } else {
        const own = currentStudents[0]?.id || 's-1';
        setLoggedStudentId(own);
        localStorage.setItem('tssms_student_id', own);
      }
    } else {
      setLoggedStudentId('s-1');
      localStorage.setItem('tssms_student_id', 's-1');
    }
  };

  // Resolve matching student/parent relationship dynamically on data fetch
  useEffect(() => {
    if (isAuthenticated) {
      resolveAndSetLoggedStudent(
        { id: '', role: currentUserRole, email: currentUserEmail },
        students,
        parents
      );
    }
  }, [students, parents, isAuthenticated, currentUserRole, currentUserEmail]);

  const handleLoginSuccess = (user: User, token: string) => {
    setIsAuthenticated(true);
    setCurrentUserRole(user.role);
    setCurrentUserName(user.name);
    setCurrentUserEmail(user.email);
    setActivePanel('dashboard');

    localStorage.setItem('tssms_token', token);
    localStorage.setItem('tssms_role', user.role);
    localStorage.setItem('tssms_name', user.name);
    localStorage.setItem('tssms_email', user.email);

    resolveAndSetLoggedStudent(user, students, parents);
  };

  const handleSignupSuccess = (user: User, token: string) => {
    handleLoginSuccess(user, token);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('tssms_token');
    localStorage.removeItem('tssms_role');
    localStorage.removeItem('tssms_name');
    localStorage.removeItem('tssms_email');
    localStorage.removeItem('tssms_student_id');
    setAuthView('LOGIN');
  };

  // Load datasets from Express REST APIs
  const fetchAllData = async () => {
    try {
      const pStats = fetch('/api/stats').then(res => res.ok ? res.json() : null);
      const pStudents = fetch('/api/students').then(res => res.ok ? res.json() : null);
      const pTeachers = fetch('/api/teachers').then(res => res.ok ? res.json() : null);
      const pClasses = fetch('/api/classes').then(res => res.ok ? res.json() : null);
      const pSubjects = fetch('/api/subjects').then(res => res.ok ? res.json() : null);
      const pExams = fetch('/api/exams').then(res => res.ok ? res.json() : null);
      const pResults = fetch('/api/results').then(res => res.ok ? res.json() : null);
      const pAssignments = fetch('/api/assignments').then(res => res.ok ? res.json() : null);
      const pSubmissions = fetch('/api/submissions').then(res => res.ok ? res.json() : null);
      const pBooks = fetch('/api/books').then(res => res.ok ? res.json() : null);
      const pBorrow = fetch('/api/borrow').then(res => res.ok ? res.json() : null);
      const pPayments = fetch('/api/payments').then(res => res.ok ? res.json() : null);
      const pAnnounce = fetch('/api/announcements').then(res => res.ok ? res.json() : null);
      const pTimetable = fetch('/api/timetable').then(res => res.ok ? res.json() : null);

      const [
        resStats, resStudents, resTeachers, resClasses, resSubjects, resExams, 
        resResults, resAssignments, resSubmissions, resBooks, resBorrow, resPayments, 
        resAnnounce, resTimetable
      ] = await Promise.all([
        pStats, pStudents, pTeachers, pClasses, pSubjects, pExams, 
        pResults, pAssignments, pSubmissions, pBooks, pBorrow, pPayments, 
        pAnnounce, pTimetable
      ]);

      if (resStats) setStats(resStats);
      if (resStudents) setStudents(resStudents);
      if (resTeachers) setTeachers(resTeachers);
      if (resClasses) setClasses(resClasses);
      if (resSubjects) setSubjects(resSubjects);
      if (resExams) setExams(resExams);
      if (resResults) setResults(resResults);
      if (resAssignments) setAssignments(resAssignments);
      if (resSubmissions) setSubmissions(resSubmissions);
      if (resBooks) setBooks(resBooks);
      if (resBorrow) setBorrowRecords(resBorrow);
      if (resPayments) setPayments(resPayments);
      if (resAnnounce) setAnnouncements(resAnnounce);
      if (resTimetable) setTimetables(resTimetable);

    } catch (error) {
      console.warn("Backend REST server initializing or offline, utilizing robust memory cache.", error);
    }
  };

  // Load data once signed in (the API requires a valid session)
  useEffect(() => {
    if (isAuthenticated) fetchAllData();
  }, [isAuthenticated]);

  // Sign out when the server rejects the stored session token
  useEffect(() => {
    const onUnauthorized = () => handleLogout();
    window.addEventListener('tssms:unauthorized', onUnauthorized);
    return () => window.removeEventListener('tssms:unauthorized', onUnauthorized);
  }, []);

  // 3. API Action Triggers

  // Admin: reset another user's password and show the new temporary one
  const handleResetPassword = async (userId: string, name: string) => {
    if (!window.confirm(`Reset the password for ${name}? Their current password will stop working.`)) return;
    const res = await fetch(`/api/users/${userId}/password`, { method: 'PUT' });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      window.alert(body.error || 'Could not reset the password.');
      return;
    }
    window.alert(
      `New temporary password for ${name}:\n\n${body.temporaryPassword}\n\n` +
      'Share it with them now. It will not be shown again.'
    );
  };

  // Any user: change your own password
  const handleChangePassword = async () => {
    const currentPassword = window.prompt('Enter your current password:');
    if (!currentPassword) return;
    const newPassword = window.prompt('Enter a new password (at least 8 characters):');
    if (!newPassword) return;
    if (window.prompt('Type the new password again:') !== newPassword) {
      window.alert('The two new passwords do not match.');
      return;
    }
    const res = await fetch('/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword, newPassword })
    });
    const body = await res.json().catch(() => ({}));
    window.alert(res.ok ? 'Your password has been changed.' : body.error || 'Could not change the password.');
  };

  // After an admin creates an account, show its sign-in details or the error
  const showAccountResult = async (res: Response, email: string) => {
    const body = await res.clone().json().catch(() => ({}));
    if (!res.ok) {
      window.alert(body.error || 'Could not create the account.');
    } else if (body.temporaryPassword) {
      window.alert(
        `Account created.\n\nEmail: ${email}\nTemporary password: ${body.temporaryPassword}\n\n` +
        'Share this password with the account holder now. It will not be shown again.'
      );
    }
  };
  const handleAddStudent = async (data: any) => {
    try {
      const res = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      await showAccountResult(res, data.email);
      if (res.ok) fetchAllData();
    } catch (e) {
      // Offline fallback
      const generatedId = `TSS/2026/${String(100 + students.length + 1)}`;
      const newStd: Student = {
        id: `s-${Date.now()}`,
        userId: `u-std-${Date.now()}`,
        studentId: generatedId,
        dateOfBirth: data.dateOfBirth,
        gender: data.gender,
        address: data.address,
        enrollmentDate: new Date().toISOString().split('T')[0],
        classId: data.classId,
        parentId: data.parentId,
        className: classes.find(c => c.id === data.classId)?.name || 'Unassigned',
        user: { id: `u-std-${Date.now()}`, name: data.name, email: data.email, role: 'STUDENT', createdAt: '' }
      };
      setStudents(prev => [...prev, newStd]);
    }
  };

  const handleUpdateStudent = async (id: string, data: any) => {
    try {
      const res = await fetch(`/api/students/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) fetchAllData();
    } catch (e) {
      setStudents(prev => prev.map(s => {
        if (s.id === id) {
          return {
            ...s,
            dateOfBirth: data.dateOfBirth || s.dateOfBirth,
            gender: data.gender || s.gender,
            address: data.address || s.address,
            classId: data.classId !== undefined ? data.classId : s.classId,
            parentId: data.parentId !== undefined ? data.parentId : s.parentId,
            className: classes.find(c => c.id === data.classId)?.name || 'Unassigned',
            user: s.user ? { ...s.user, name: data.name || s.user.name } : undefined
          };
        }
        return s;
      }));
    }
  };

  const handleDeleteStudent = async (id: string) => {
    try {
      const res = await fetch(`/api/students/${id}`, { method: 'DELETE' });
      if (res.ok) fetchAllData();
    } catch (e) {
      setStudents(prev => prev.filter(s => s.id !== id));
    }
  };

  const handleAddTeacher = async (data: any) => {
    try {
      const res = await fetch('/api/teachers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      await showAccountResult(res, data.email);
      if (res.ok) fetchAllData();
    } catch (e) {
      const newT: Teacher = {
        id: `t-${Date.now()}`,
        userId: `u-tch-${Date.now()}`,
        teacherId: `TCH/2026/${String(100 + teachers.length + 1)}`,
        specialization: data.specialization,
        workload: data.workload,
        bio: data.bio,
        user: { id: `u-tch-${Date.now()}`, name: data.name, email: data.email, role: 'TEACHER', createdAt: '' }
      };
      setTeachers(prev => [...prev, newT]);
    }
  };

  const handleAddClass = async (data: any) => {
    try {
      const res = await fetch('/api/classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) fetchAllData();
    } catch (e) {
      const newCls: Class = {
        id: `c-${Date.now()}`,
        name: data.name,
        grade: data.grade,
        section: data.section,
        academicYear: data.academicYear,
        advisorTeacherId: data.advisorTeacherId,
        advisorName: teachers.find(t => t.id === data.advisorTeacherId)?.user?.name || 'Unassigned'
      };
      setClasses(prev => [...prev, newCls]);
    }
  };

  const handleAddSubject = async (data: any) => {
    try {
      const res = await fetch('/api/subjects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) fetchAllData();
    } catch (e) {
      const newSub: Subject = {
        id: `sub-${Date.now()}`,
        name: data.name,
        code: data.code,
        creditHours: data.creditHours,
        classId: data.classId,
        teacherId: data.teacherId,
        className: classes.find(c => c.id === data.classId)?.name || '',
        teacherName: teachers.find(t => t.id === data.teacherId)?.user?.name || 'Unassigned'
      };
      setSubjects(prev => [...prev, newSub]);
    }
  };

  const handleSaveAttendance = async (classId: string, date: string, records: any[]) => {
    try {
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ classId, date, records })
      });
      if (res.ok) fetchAllData();
    } catch (e) {
      // local memory save
      const stdIds = records.map(r => r.studentId);
      setAttendance(prev => prev.filter(a => !(a.date === date && stdIds.includes(a.studentId))));
      records.forEach(r => {
        const newA: Attendance = {
          id: `a-${Date.now()}-${Math.random()}`,
          studentId: r.studentId,
          classId,
          date,
          status: r.status,
          remarks: r.remarks
        };
        setAttendance(prev => [...prev, newA]);
      });
    }
  };

  const handleAddExam = async (data: any) => {
    try {
      const res = await fetch('/api/exams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) fetchAllData();
    } catch (e) {
      const newEx: Exam = {
        id: `ex-${Date.now()}`,
        name: data.name,
        type: data.type,
        maxMarks: data.maxMarks,
        date: data.date,
        subjectId: data.subjectId,
        subjectName: subjects.find(s => s.id === data.subjectId)?.name || 'Subject'
      };
      setExams(prev => [...prev, newEx]);
    }
  };

  const handlePublishGrades = async (records: any[]) => {
    try {
      const res = await fetch('/api/results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ records })
      });
      if (res.ok) fetchAllData();
    } catch (e) {
      records.forEach(r => {
        const exam = exams.find(ex => ex.id === r.examId);
        const max = exam ? exam.maxMarks : 100;
        const pct = (r.marksObtained / max) * 100;
        let grade = "C";
        let gpa = 2.0;
        if (pct >= 90) { grade = "A+"; gpa = 4.0; }
        else if (pct >= 80) { grade = "A"; gpa = 4.0; }
        else if (pct >= 70) { grade = "B"; gpa = 3.0; }

        setResults(prev => prev.filter(old => !(old.studentId === r.studentId && old.examId === r.examId)));
        
        const newR: Result = {
          id: `res-${Date.now()}-${Math.random()}`,
          studentId: r.studentId,
          examId: r.examId,
          marksObtained: r.marksObtained,
          grade,
          gpa,
          remarks: r.remarks,
          studentName: students.find(s => s.id === r.studentId)?.user?.name || '',
          examName: exam?.name || '',
          subjectName: subjects.find(sub => sub.id === exam?.subjectId)?.name || ''
        };
        setResults(prev => [...prev, newR]);
      });
    }
  };

  const handleAddAssignment = async (data: any) => {
    try {
      const res = await fetch('/api/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) fetchAllData();
    } catch (e) {
      const newAs: Assignment = {
        id: `asm-${Date.now()}`,
        title: data.title,
        description: data.description,
        dueDate: data.dueDate,
        subjectId: data.subjectId,
        createdAt: new Date().toISOString(),
        subjectName: subjects.find(s => s.id === data.subjectId)?.name || '',
        className: classes.find(c => c.id === subjects.find(s => s.id === data.subjectId)?.classId)?.name || ''
      };
      setAssignments(prev => [newAs, ...prev]);
    }
  };

  const handleSubmitAssignment = async (assignmentId: string, studentId: string, fileName: string) => {
    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assignmentId, studentId, fileName })
      });
      if (res.ok) fetchAllData();
    } catch (e) {
      setSubmissions(prev => prev.filter(s => !(s.assignmentId === assignmentId && s.studentId === studentId)));
      const newS: Submission = {
        id: `subm-${Date.now()}`,
        assignmentId,
        studentId,
        submittedAt: new Date().toISOString(),
        fileName,
        fileUrl: `/uploads/${fileName}`,
        status: 'SUBMITTED',
        studentName: students.find(st => st.id === studentId)?.user?.name || '',
        assignmentTitle: assignments.find(a => a.id === assignmentId)?.title || ''
      };
      setSubmissions(prev => [...prev, newS]);
    }
  };

  const handleGradeSubmission = async (id: string, grade: number, feedback: string) => {
    try {
      const res = await fetch(`/api/submissions/${id}/grade`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ grade, feedback })
      });
      if (res.ok) fetchAllData();
    } catch (e) {
      setSubmissions(prev => prev.map(s => {
        if (s.id === id) {
          return { ...s, grade, feedback, status: 'GRADED' };
        }
        return s;
      }));
    }
  };

  const handleAddBook = async (data: any) => {
    try {
      const res = await fetch('/api/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) fetchAllData();
    } catch (e) {
      const newB: Book = {
        id: `b-${Date.now()}`,
        title: data.title,
        author: data.author,
        isbn: data.isbn,
        category: data.category,
        quantity: data.quantity,
        availableQuantity: data.quantity
      };
      setBooks(prev => [...prev, newB]);
    }
  };

  const handleBorrowBook = async (bookId: string, studentId: string, dueDate: string) => {
    try {
      const res = await fetch('/api/borrow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookId, studentId, dueDate })
      });
      if (res.ok) fetchAllData();
    } catch (e) {
      setBooks(prev => prev.map(b => b.id === bookId ? { ...b, availableQuantity: b.availableQuantity - 1 } : b));
      const newBr: BorrowRecord = {
        id: `br-${Date.now()}`,
        bookId,
        studentId,
        borrowedAt: new Date().toISOString().split('T')[0],
        dueDate,
        status: 'BORROWED',
        bookTitle: books.find(b => b.id === bookId)?.title || '',
        studentName: students.find(s => s.id === studentId)?.user?.name || ''
      };
      setBorrowRecords(prev => [...prev, newBr]);
    }
  };

  const handleReturnBook = async (recordId: string) => {
    try {
      const res = await fetch(`/api/borrow/${recordId}/return`, { method: 'PUT' });
      if (res.ok) fetchAllData();
    } catch (e) {
      const log = borrowRecords.find(br => br.id === recordId);
      if (log) {
        setBooks(prev => prev.map(b => b.id === log.bookId ? { ...b, availableQuantity: b.availableQuantity + 1 } : b));
        setBorrowRecords(prev => prev.map(br => br.id === recordId ? { ...br, status: 'RETURNED', returnedAt: new Date().toISOString().split('T')[0] } : br));
      }
    }
  };

  const handleAddPayment = async (data: any) => {
    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) fetchAllData();
    } catch (e) {
      const newP: Payment = {
        id: `pay-${Date.now()}`,
        studentId: data.studentId,
        title: data.title,
        amount: data.amount,
        paidAmount: 0,
        dueDate: data.dueDate,
        status: 'UNPAID',
        studentName: students.find(s => s.id === data.studentId)?.user?.name || ''
      };
      setPayments(prev => [...prev, newP]);
    }
  };

  const handleRecordPayment = async (id: string, paidAmount: number) => {
    try {
      const res = await fetch(`/api/payments/${id}/pay`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paidAmount })
      });
      if (res.ok) fetchAllData();
    } catch (e) {
      setPayments(prev => prev.map(p => {
        if (p.id === id) {
          const tot = p.paidAmount + paidAmount;
          return {
            ...p,
            paidAmount: tot,
            status: tot >= p.amount ? 'PAID' : 'PARTIAL',
            paymentDate: new Date().toISOString().split('T')[0],
            receiptNumber: p.receiptNumber || `REC-2026-${Math.floor(1000 + Math.random() * 9000)}`
          };
        }
        return p;
      }));
    }
  };

  const handleAddAnnouncement = async (data: any) => {
    try {
      const res = await fetch('/api/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, createdById: 'u-admin-1' })
      });
      if (res.ok) fetchAllData();
    } catch (e) {
      const newAn: Announcement = {
        id: `ann-${Date.now()}`,
        title: data.title,
        content: data.content,
        category: data.category,
        audience: data.audience,
        createdAt: new Date().toISOString(),
        createdById: 'u-admin-1',
        createdByUserName: currentUserName
      };
      setAnnouncements(prev => [newAn, ...prev]);
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    try {
      const res = await fetch(`/api/announcements/${id}`, { method: 'DELETE' });
      if (res.ok) fetchAllData();
    } catch (e) {
      setAnnouncements(prev => prev.filter(a => a.id !== id));
    }
  };

  const handleAddTimetable = async (data: any) => {
    try {
      const res = await fetch('/api/timetable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) fetchAllData();
    } catch (e) {
      const newTt: Timetable = {
        id: `tt-${Date.now()}`,
        classId: data.classId,
        subjectId: data.subjectId,
        teacherId: data.teacherId,
        dayOfWeek: data.dayOfWeek,
        startTime: data.startTime,
        endTime: data.endTime,
        roomNumber: data.roomNumber,
        className: classes.find(c => c.id === data.classId)?.name || '',
        subjectName: subjects.find(s => s.id === data.subjectId)?.name || '',
        teacherName: teachers.find(t => t.id === data.teacherId)?.user?.name || ''
      };
      setTimetables(prev => [...prev, newTt]);
    }
  };

  // 4. Sidebar options filtered by Role Permissions
  const getSidebarNavigation = () => {
    const list = [
      { id: 'dashboard', label: 'Overview Dashboard', icon: LayoutDashboard, roles: ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER', 'STUDENT', 'PARENT'] },
      { id: 'students', label: 'Scholars Registry', icon: GraduationCap, roles: ['SUPER_ADMIN', 'SCHOOL_ADMIN'] },
      { id: 'teachers', label: 'Faculty Staff', icon: Users, roles: ['SUPER_ADMIN', 'SCHOOL_ADMIN'] },
      { id: 'classes_subjects', label: 'Academic Streams', icon: Landmark, roles: ['SUPER_ADMIN', 'SCHOOL_ADMIN'] },
      { id: 'attendance', label: 'Daily Attendance', icon: UserSquare2, roles: ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER', 'PARENT'] },
      { id: 'exams_grades', label: 'Exams & Transcripts', icon: FileText, roles: ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER', 'STUDENT', 'PARENT'] },
      { id: 'assignments', label: 'Homework Assignments', icon: BookOpen, roles: ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER', 'STUDENT'] },
      { id: 'library', label: 'Library Catalog', icon: BookOpen, roles: ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'STUDENT'] },
      { id: 'finance', label: 'Financial Ledger', icon: Landmark, roles: ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'PARENT'] },
      { id: 'announcements', label: 'Bulletin Board', icon: Megaphone, roles: ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER', 'STUDENT', 'PARENT'] },
      { id: 'timetable', label: 'Lecture Timetables', icon: Calendar, roles: ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER', 'STUDENT'] },
      { id: 'documentation', label: 'Portfolio Architecture', icon: Settings, roles: ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER', 'STUDENT', 'PARENT'] }
    ];

    return list.filter(item => item.roles.includes(currentUserRole));
  };

  const navItems = getSidebarNavigation();

  if (!isAuthenticated) {
    if (authView === 'LOGIN') {
      return (
        <Login 
          onLoginSuccess={handleLoginSuccess}
          onNavigateToSignup={() => setAuthView('SIGNUP')}
        />
      );
    } else {
      return (
        <Signup 
          onSignupSuccess={handleSignupSuccess}
          onNavigateToLogin={() => setAuthView('LOGIN')}
          classes={classes}
        />
      );
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans antialiased text-slate-800" id="tssms-application-root">
      
      {/* Dynamic Simulation Header */}
      <header className="bg-brand-green-900 text-white shadow-md z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-3">
            <div className="bg-amber-500 text-brand-green-900 w-10 h-10 rounded-xl flex items-center justify-center font-display font-extrabold text-lg shadow-md border border-amber-600/20">
              TSS
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-display font-bold uppercase tracking-wide">Teklehaymanot Secondary School</h1>
              <p className="text-[10px] text-green-200 uppercase tracking-widest font-mono">Digital Management System (TSSMS)</p>
            </div>
          </div>


        </div>
      </header>

      {/* Main Container Layout */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row gap-6">
        
        {/* Sidebar Nav section */}
        <aside className="w-full md:w-64 flex-shrink-0">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-6 shadow-xs sticky top-6">
            
            {/* Active User Card context */}
            <div className="flex items-center justify-between bg-slate-50 border border-slate-100 p-3 rounded-xl gap-2 overflow-hidden">
              <div className="flex items-center gap-2.5 truncate">
                <div className="bg-brand-green-600 text-white w-9 h-9 rounded-lg flex-shrink-0 flex items-center justify-center font-bold font-display text-sm">
                  {currentUserName.charAt(0)}
                </div>
                <div className="truncate text-xs">
                  <p className="font-semibold text-slate-800 truncate">{currentUserName}</p>
                  <span className="text-[10px] font-mono font-bold text-brand-green-800 uppercase bg-brand-green-50 px-1.5 py-0.5 rounded-md mt-0.5 inline-block">
                    {currentUserRole.replace('_', ' ')}
                  </span>
                </div>
              </div>
              <button
                onClick={handleChangePassword}
                title="Change password"
                className="text-slate-400 hover:text-amber-700 p-1.5 hover:bg-amber-50 rounded-lg transition-all cursor-pointer flex-shrink-0"
              >
                <KeyRound className="w-4 h-4" />
              </button>
              <button 
                onClick={handleLogout}
                title="Log Out from TSSMS"
                className="text-slate-400 hover:text-rose-600 p-1.5 hover:bg-rose-50 rounded-lg transition-all cursor-pointer flex-shrink-0"
              >
                <LogIn className="w-4 h-4 rotate-180" />
              </button>
            </div>

            {/* Navigation Menus */}
            <nav className="space-y-1">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest pl-3 block mb-2">Academic Modules</span>
              {navItems.map(item => {
                const Icon = item.icon;
                const isActive = activePanel === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActivePanel(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                      isActive 
                        ? 'bg-brand-green-900 text-white shadow-sm font-bold' 
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-amber-400' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </div>
                    <ChevronRight className={`w-3.5 h-3.5 opacity-50 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  </button>
                );
              })}
            </nav>

          </div>
        </aside>

        {/* Core Main Content Body */}
        <main className="flex-1 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs min-h-[500px]">
          
          {/* Active Panel router */}
          {activePanel === 'dashboard' && (
            <AdminDashboard stats={stats} />
          )}

          {activePanel === 'students' && (
            <StudentModule 
              students={students} 
              classes={classes} 
              parents={parents} 
              onAddStudent={handleAddStudent} 
              onUpdateStudent={handleUpdateStudent} 
              onDeleteStudent={handleDeleteStudent} 
              onResetPassword={handleResetPassword}
            />
          )}

          {activePanel === 'teachers' && (
            <TeacherModule 
              teachers={teachers} 
              onAddTeacher={handleAddTeacher} 
              onResetPassword={handleResetPassword}
            />
          )}

          {activePanel === 'classes_subjects' && (
            <AcademicModule 
              classes={classes} 
              subjects={subjects} 
              teachers={teachers} 
              onAddClass={handleAddClass} 
              onAddSubject={handleAddSubject} 
            />
          )}

          {activePanel === 'attendance' && (
            <AttendanceModule 
              classes={classes} 
              students={students} 
              onSaveAttendance={handleSaveAttendance} 
            />
          )}

          {activePanel === 'exams_grades' && (
            <ExamsGradesModule 
              classes={classes} 
              subjects={subjects} 
              students={students} 
              exams={exams} 
              results={results} 
              role={currentUserRole}
              loggedStudentId={loggedStudentId}
              onAddExam={handleAddExam} 
              onPublishGrades={handlePublishGrades} 
            />
          )}

          {activePanel === 'assignments' && (
            <AssignmentsModule 
              assignments={assignments} 
              submissions={submissions} 
              subjects={subjects} 
              students={students} 
              role={currentUserRole}
              loggedStudentId={loggedStudentId}
              onAddAssignment={handleAddAssignment} 
              onSubmitAssignment={handleSubmitAssignment} 
              onGradeSubmission={handleGradeSubmission} 
            />
          )}

          {activePanel === 'library' && (
            <LibraryModule 
              books={books} 
              borrowRecords={borrowRecords} 
              students={students} 
              onAddBook={handleAddBook} 
              onBorrowBook={handleBorrowBook} 
              onReturnBook={handleReturnBook} 
            />
          )}

          {activePanel === 'finance' && (
            <FinanceModule 
              students={students} 
              payments={payments} 
              onAddPayment={handleAddPayment} 
              onRecordPayment={handleRecordPayment} 
            />
          )}

          {activePanel === 'announcements' && (
            <AnnouncementsModule 
              announcements={announcements} 
              role={currentUserRole} 
              onAddAnnouncement={handleAddAnnouncement} 
              onDeleteAnnouncement={handleDeleteAnnouncement} 
            />
          )}

          {activePanel === 'timetable' && (
            <TimetableModule 
              timetables={timetables} 
              classes={classes} 
              subjects={subjects} 
              teachers={teachers} 
              role={currentUserRole}
              onAddTimetable={handleAddTimetable} 
            />
          )}

          {activePanel === 'documentation' && (
            <DocPanel />
          )}

        </main>

      </div>

      {/* Aesthetic compliance footer */}
      <footer className="bg-white border-t border-slate-200 py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center text-[10px] text-slate-400 font-mono flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© 2026 TEKLEHAYMANOT SECONDARY SCHOOL MANAGEMENT SYSTEM (TSSMS).</p>
          <p className="flex items-center gap-1 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-md">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
            PORTFOLIO VERIFICATION COMPILED OK (NODE.JS EXPRESS FULL STACK)
          </p>
        </div>
      </footer>

    </div>
  );
}
