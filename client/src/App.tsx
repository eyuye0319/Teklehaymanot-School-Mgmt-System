// src/App.tsx
import React, { useState, useEffect } from 'react';
import { 
  GraduationCap, Users, LayoutDashboard, Calendar, BookOpen, 
  Landmark, Megaphone, FileText, Settings, UserSquare2, Shield, LogIn, ChevronRight, HelpCircle, KeyRound, Download
} from 'lucide-react';

// Import Types
import { 
  User, Student, Teacher, Parent, Class, Subject, Attendance, 
  Exam, Result, Assignment, Submission, Book, BorrowRecord, 
  Payment, Announcement, Timetable, DashboardStats 
} from '../../shared/types';


// Import Modular Components
import Login from './components/Login';
import Signup from './components/Signup';
import Dashboard from './components/Dashboard';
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
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [parents, setParents] = useState<Parent[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [borrowRecords, setBorrowRecords] = useState<BorrowRecord[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [timetables, setTimetables] = useState<Timetable[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalStudents: 0, totalTeachers: 0, totalClasses: 0, totalBooks: 0,
    attendanceRate: 0, outstandingFees: 0, collectedFees: 0,
    monthlyRevenue: [], attendanceTrend: [], gradeDistribution: []
  });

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
      const pParents = fetch('/api/parents').then(res => res.ok ? res.json() : null);

      const [
        resStats, resStudents, resTeachers, resClasses, resSubjects, resExams, 
        resResults, resAssignments, resSubmissions, resBooks, resBorrow, resPayments, 
        resAnnounce, resTimetable, resParents
      ] = await Promise.all([
        pStats, pStudents, pTeachers, pClasses, pSubjects, pExams, 
        pResults, pAssignments, pSubmissions, pBooks, pBorrow, pPayments, 
        pAnnounce, pTimetable, pParents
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
      if (resParents) setParents(resParents);

    } catch (error) {
      console.warn("Could not load data from the server.", error);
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

  // Never pretend a change was saved: tell the user when it was not
  const reportNetworkError = () => {
    window.alert('Could not reach the server, so this change was NOT saved. Check your internet connection and try again.');
  };
  const reportSaveError = async (res: Response) => {
    const body = await res.json().catch(() => ({}));
    window.alert(`This change was NOT saved: ${body.error || `server error ${res.status}`}`);
  };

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

  // Super Admin: download every record as a backup file
  const handleDownloadBackup = async () => {
    const res = await fetch('/api/admin/backup').catch(() => null);
    if (!res || !res.ok) {
      const body = res ? await res.json().catch(() => ({})) : {};
      window.alert(body.error || 'Could not download the backup. Check your connection and try again.');
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tssms-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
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
      reportNetworkError();
    }
  };

  const handleUpdateStudent = async (id: string, data: any) => {
    try {
      const res = await fetch(`/api/students/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) fetchAllData(); else await reportSaveError(res);
    } catch (e) {
      reportNetworkError();
    }
  };

  const handleDeleteStudent = async (id: string) => {
    try {
      const res = await fetch(`/api/students/${id}`, { method: 'DELETE' });
      if (res.ok) fetchAllData(); else await reportSaveError(res);
    } catch (e) {
      reportNetworkError();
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
      reportNetworkError();
    }
  };

  const handleAddClass = async (data: any) => {
    try {
      const res = await fetch('/api/classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) fetchAllData(); else await reportSaveError(res);
    } catch (e) {
      reportNetworkError();
    }
  };

  const handleAddSubject = async (data: any) => {
    try {
      const res = await fetch('/api/subjects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) fetchAllData(); else await reportSaveError(res);
    } catch (e) {
      reportNetworkError();
    }
  };

  const handleSaveAttendance = async (classId: string, date: string, records: any[]) => {
    try {
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ classId, date, records })
      });
      if (res.ok) fetchAllData(); else await reportSaveError(res);
    } catch (e) {
      reportNetworkError();
    }
  };

  const handleAddExam = async (data: any) => {
    try {
      const res = await fetch('/api/exams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) fetchAllData(); else await reportSaveError(res);
    } catch (e) {
      reportNetworkError();
    }
  };

  const handlePublishGrades = async (records: any[]) => {
    try {
      const res = await fetch('/api/results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ records })
      });
      if (res.ok) fetchAllData(); else await reportSaveError(res);
    } catch (e) {
      reportNetworkError();
    }
  };

  const handleAddAssignment = async (data: any) => {
    try {
      const res = await fetch('/api/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) fetchAllData(); else await reportSaveError(res);
    } catch (e) {
      reportNetworkError();
    }
  };

  const handleSubmitAssignment = async (assignmentId: string, studentId: string, fileName: string) => {
    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assignmentId, studentId, fileName })
      });
      if (res.ok) fetchAllData(); else await reportSaveError(res);
    } catch (e) {
      reportNetworkError();
    }
  };

  const handleGradeSubmission = async (id: string, grade: number, feedback: string) => {
    try {
      const res = await fetch(`/api/submissions/${id}/grade`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ grade, feedback })
      });
      if (res.ok) fetchAllData(); else await reportSaveError(res);
    } catch (e) {
      reportNetworkError();
    }
  };

  const handleAddBook = async (data: any) => {
    try {
      const res = await fetch('/api/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) fetchAllData(); else await reportSaveError(res);
    } catch (e) {
      reportNetworkError();
    }
  };

  const handleBorrowBook = async (bookId: string, studentId: string, dueDate: string) => {
    try {
      const res = await fetch('/api/borrow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookId, studentId, dueDate })
      });
      if (res.ok) fetchAllData(); else await reportSaveError(res);
    } catch (e) {
      reportNetworkError();
    }
  };

  const handleReturnBook = async (recordId: string) => {
    try {
      const res = await fetch(`/api/borrow/${recordId}/return`, { method: 'PUT' });
      if (res.ok) fetchAllData(); else await reportSaveError(res);
    } catch (e) {
      reportNetworkError();
    }
  };

  const handleAddPayment = async (data: any) => {
    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) fetchAllData(); else await reportSaveError(res);
    } catch (e) {
      reportNetworkError();
    }
  };

  const handleRecordPayment = async (id: string, paidAmount: number) => {
    try {
      const res = await fetch(`/api/payments/${id}/pay`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paidAmount })
      });
      if (res.ok) fetchAllData(); else await reportSaveError(res);
    } catch (e) {
      reportNetworkError();
    }
  };

  const handleAddAnnouncement = async (data: any) => {
    try {
      const res = await fetch('/api/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, createdById: 'u-admin-1' })
      });
      if (res.ok) fetchAllData(); else await reportSaveError(res);
    } catch (e) {
      reportNetworkError();
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    try {
      const res = await fetch(`/api/announcements/${id}`, { method: 'DELETE' });
      if (res.ok) fetchAllData(); else await reportSaveError(res);
    } catch (e) {
      reportNetworkError();
    }
  };

  const handleAddTimetable = async (data: any) => {
    try {
      const res = await fetch('/api/timetable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) fetchAllData(); else await reportSaveError(res);
    } catch (e) {
      reportNetworkError();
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
              {currentUserRole === 'SUPER_ADMIN' && (
                <button
                  onClick={handleDownloadBackup}
                  title="Download a backup of all school data"
                  className="text-slate-400 hover:text-brand-green-800 p-1.5 hover:bg-brand-green-50 rounded-lg transition-all cursor-pointer flex-shrink-0"
                >
                  <Download className="w-4 h-4" />
                </button>
              )}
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
                    id={`nav-${item.id}`}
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
            <Dashboard
              role={currentUserRole}
              userName={currentUserName}
              stats={stats}
              students={students}
              subjects={subjects}
              results={results}
              assignments={assignments}
              submissions={submissions}
              payments={payments}
              borrowRecords={borrowRecords}
              announcements={announcements}
              loggedStudentId={loggedStudentId}
            />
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
