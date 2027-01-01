// client/src/components/Dashboard.tsx
// The first screen after sign-in. Admins see school-wide figures and fees,
// teachers see school-wide figures without fees, and students and parents
// see a personal overview of one student's work, fees and library books.
import React from 'react';
import {
  Users, UserCheck, GraduationCap, BookOpen, Landmark, Megaphone,
  ClipboardList, Award, Library
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, AreaChart, Area
} from 'recharts';
import {
  DashboardStats, UserRole, Student, Subject, Result, Assignment,
  Submission, Payment, BorrowRecord, Announcement
} from '../../../shared/types';

interface DashboardProps {
  role: UserRole;
  userName: string;
  stats: DashboardStats;
  students: Student[];
  subjects: Subject[];
  results: Result[];
  assignments: Assignment[];
  submissions: Submission[];
  payments: Payment[];
  borrowRecords: BorrowRecord[];
  announcements: Announcement[];
  loggedStudentId: string;
  onOpenPanel?: (panel: string) => void;
}

function StatCard({ label, value, note, icon, tone }: {
  label: string; value: React.ReactNode; note: React.ReactNode; icon: React.ReactNode; tone: string;
}) {
  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between gap-3">
      <div className="min-w-0">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{label}</span>
        <h3 className="text-2xl font-display font-bold text-slate-800 mt-1">{value}</h3>
        <span className="text-xs font-medium text-slate-500 mt-1 block">{note}</span>
      </div>
      <div className={`p-3 rounded-xl flex-shrink-0 ${tone}`}>{icon}</div>
    </div>
  );
}

function Banner({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="bg-gradient-to-r from-brand-green-800 to-brand-green-900 text-white rounded-2xl p-6 shadow-sm border border-brand-green-900">
      <h1 className="text-2xl font-display font-bold">{title}</h1>
      <p className="text-green-200 text-sm mt-1">{subtitle}</p>
    </div>
  );
}

function LatestAnnouncements({ announcements, role }: { announcements: Announcement[]; role: UserRole }) {
  const visible = announcements
    .filter(a => a.audience === 'ALL' || a.audience === role)
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
    .slice(0, 3);
  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
      <h4 className="font-display font-bold text-slate-800 flex items-center gap-2">
        <Megaphone className="w-4 h-4 text-brand-green-800" /> Latest announcements
      </h4>
      {visible.length ? visible.map(a => (
        <div key={a.id} className="border-t border-slate-100 pt-3 first:border-0 first:pt-0">
          <p className="text-sm font-semibold text-slate-800">{a.title}</p>
          <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{a.content}</p>
        </div>
      )) : (
        <p className="text-xs text-slate-400">No announcements yet.</p>
      )}
    </div>
  );
}

const money = (n: number) => `${Math.round(n).toLocaleString()} ETB`;

// ---------------------------------------------------------------------------
// Admins and teachers: school-wide overview
// ---------------------------------------------------------------------------

function SchoolDashboard({ role, userName, stats, announcements, students, onOpenPanel }: DashboardProps) {
  const isAdmin = role === 'SUPER_ADMIN' || role === 'SCHOOL_ADMIN';
  const pendingRequests = isAdmin ? students.filter(s => s.placementStatus === 'PENDING').length : 0;
  const hasAttendance = stats.attendanceTrend.length > 0;
  const hasFees = stats.monthlyRevenue.some(m => m.collected > 0 || m.target > 0);

  return (
    <div className="space-y-6" id="dashboard-container">
      <Banner
        title={`Welcome, ${userName}`}
        subtitle={isAdmin
          ? "An overview of Teklehaymanot Secondary School's students, staff, attendance and fees."
          : "An overview of Teklehaymanot Secondary School's students, classes and attendance."}
      />

      {pendingRequests > 0 && (
        <div id="dashboard-class-requests" className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-amber-800">
            <strong>{pendingRequests} new student{pendingRequests === 1 ? '' : 's'}</strong> {pendingRequests === 1 ? 'is' : 'are'} waiting for you to approve their class.
          </p>
          <button
            onClick={() => onOpenPanel?.('students')}
            className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg text-xs font-semibold self-start sm:self-auto"
          >
            Review requests
          </button>
        </div>
      )}

      <div className={`grid grid-cols-1 sm:grid-cols-2 ${isAdmin ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-4`}>
        <StatCard
          label="Students" value={stats.totalStudents}
          note={`${stats.totalClasses} class${stats.totalClasses === 1 ? '' : 'es'}`}
          icon={<GraduationCap className="w-6 h-6" />} tone="bg-brand-green-50 text-brand-green-800"
        />
        <StatCard
          label="Teachers" value={stats.totalTeachers}
          note={`${stats.totalBooks} book title${stats.totalBooks === 1 ? '' : 's'} in the library`}
          icon={<Users className="w-6 h-6" />} tone="bg-slate-50 text-slate-600"
        />
        <StatCard
          label="Attendance rate" value={hasAttendance ? `${stats.attendanceRate}%` : '—'}
          note={hasAttendance ? 'Present or late, all recorded days' : 'No attendance recorded yet'}
          icon={<UserCheck className="w-6 h-6" />} tone="bg-blue-50 text-blue-600"
        />
        {isAdmin && (
          <StatCard
            label="Fees collected" value={money(stats.collectedFees)}
            note={<span className={stats.outstandingFees > 0 ? 'text-red-500' : ''}>{money(stats.outstandingFees)} still owed</span>}
            icon={<Landmark className="w-6 h-6" />} tone="bg-amber-50 text-amber-600"
          />
        )}
      </div>

      <div className={`grid grid-cols-1 ${isAdmin ? 'lg:grid-cols-2' : ''} gap-6`}>
        {isAdmin && (
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div>
              <h4 className="font-display font-bold text-slate-800">Fees over the last 6 months</h4>
              <p className="text-xs text-slate-400">Fees due each month against payments received (ETB)</p>
            </div>
            <div className="h-64 w-full">
              {hasFees ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.monthlyRevenue} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <Tooltip cursor={{ fill: '#f8fafc' }} />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="collected" name="Received" fill="#16a34a" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="target" name="Due" fill="#ca8a04" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">No fees recorded in the last 6 months.</div>
              )}
            </div>
          </div>
        )}

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div>
            <h4 className="font-display font-bold text-slate-800">Attendance, last 7 recorded days</h4>
            <p className="text-xs text-slate-400">Share of students present or late each day</p>
          </div>
          <div className="h-64 w-full">
            {hasAttendance ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.attendanceTrend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorAttendance" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} domain={[0, 100]} unit="%" />
                  <Tooltip />
                  <Area type="monotone" dataKey="rate" name="Present %" stroke="#2563eb" strokeWidth={2} fillOpacity={1} fill="url(#colorAttendance)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">No attendance recorded yet.</div>
            )}
          </div>
        </div>
      </div>

      <LatestAnnouncements announcements={announcements} role={role} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Students and parents: one student's overview
// ---------------------------------------------------------------------------

function PersonalDashboard(props: DashboardProps) {
  const { role, userName, students, subjects, results, assignments, submissions, payments, borrowRecords, announcements, loggedStudentId } = props;
  const student = students.find(s => s.id === loggedStudentId) || students[0];

  if (!student) {
    return (
      <div className="space-y-6" id="dashboard-container">
        <Banner title={`Welcome, ${userName}`} subtitle="Your account is ready." />
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm text-sm text-slate-600">
          {role === 'PARENT'
            ? 'No student is linked to your account yet. Please ask the school office to link your child to your account.'
            : 'Your student record is not set up yet. Please ask the school office to add you to a class.'}
        </div>
        <LatestAnnouncements announcements={announcements} role={role} />
      </div>
    );
  }

  const name = student.user?.name || 'your child';
  const className = student.classId ? student.className : '';
  const today = new Date().toISOString().slice(0, 10);

  const myResults = results.filter(r => r.studentId === student.id);
  const average = myResults.length
    ? myResults.reduce((sum, r) => sum + (Number(r.gpa) || 0), 0) / myResults.length
    : null;

  const classSubjectIds = new Set(subjects.filter(s => s.classId === student.classId).map(s => s.id));
  const submitted = new Set(submissions.filter(s => s.studentId === student.id).map(s => s.assignmentId));
  const due = assignments
    .filter(a => classSubjectIds.has(a.subjectId) && a.dueDate >= today && !submitted.has(a.id))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const myPayments = payments.filter(p => p.studentId === student.id);
  const owed = myPayments.reduce((sum, p) => sum + Math.max(0, (Number(p.amount) || 0) - (Number(p.paidAmount) || 0)), 0);

  const onLoan = borrowRecords.filter(b => b.studentId === student.id && b.status !== 'RETURNED');
  const overdue = onLoan.filter(b => b.status === 'OVERDUE' || b.dueDate < today);

  return (
    <div className="space-y-6" id="dashboard-container">
      <Banner
        title={`Welcome, ${userName}`}
        subtitle={role === 'PARENT'
          ? `Here is how ${name}${className ? ` (${className})` : ''} is doing.`
          : `Your overview${className ? ` for ${className}` : ''}.`}
      />

      {student.placementStatus === 'PENDING' && (
        <div id="placement-pending" role="status" className="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-4 text-sm">
          {role === 'PARENT' ? `${name}'s` : 'Your'} request to join <strong>{student.requestedClassName}</strong> is waiting for the school office to approve it.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Average GPA" value={average === null ? '—' : average.toFixed(2)}
          note={myResults.length ? `From ${myResults.length} result${myResults.length === 1 ? '' : 's'}` : 'No results yet'}
          icon={<Award className="w-6 h-6" />} tone="bg-brand-green-50 text-brand-green-800"
        />
        <StatCard
          label="Homework due" value={due.length}
          note={due[0] ? `Next: ${due[0].title} (${due[0].dueDate})` : 'Nothing due'}
          icon={<ClipboardList className="w-6 h-6" />} tone="bg-blue-50 text-blue-600"
        />
        <StatCard
          label="Fees owed" value={money(owed)}
          note={myPayments.length ? `${myPayments.filter(p => p.status === 'PAID').length} of ${myPayments.length} fees paid` : 'No fees recorded'}
          icon={<Landmark className="w-6 h-6" />} tone="bg-amber-50 text-amber-600"
        />
        <StatCard
          label="Library books" value={onLoan.length}
          note={overdue.length ? <span className="text-red-500">{overdue.length} overdue</span> : 'None overdue'}
          icon={<Library className="w-6 h-6" />} tone="bg-slate-50 text-slate-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
          <h4 className="font-display font-bold text-slate-800 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-brand-green-800" /> Latest results
          </h4>
          {myResults.length ? myResults.slice(-5).reverse().map(r => (
            <div key={r.id} className="flex items-center justify-between text-sm border-t border-slate-100 pt-2 first:border-0 first:pt-0">
              <span className="text-slate-700">{r.subjectName || 'Subject'} · {r.examName || 'Exam'}</span>
              <span className="font-semibold text-slate-900">{r.marksObtained} ({r.grade})</span>
            </div>
          )) : (
            <p className="text-xs text-slate-400">No results recorded yet.</p>
          )}
        </div>
        <LatestAnnouncements announcements={announcements} role={role} />
      </div>
    </div>
  );
}

export default function Dashboard(props: DashboardProps) {
  return props.role === 'STUDENT' || props.role === 'PARENT'
    ? <PersonalDashboard {...props} />
    : <SchoolDashboard {...props} />;
}
