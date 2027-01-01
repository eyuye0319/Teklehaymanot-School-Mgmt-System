// src/types.ts
// Shared TypeScript models and interfaces representing the relational schema for TSSMS

export type UserRole = 'SUPER_ADMIN' | 'SCHOOL_ADMIN' | 'TEACHER' | 'STUDENT' | 'PARENT';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
}

export interface Student {
  id: string;
  userId: string;
  user?: User;
  studentId: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  enrollmentDate: string;
  classId: string | null;
  parentId: string | null;
  // The class chosen at sign-up, waiting for an admin to approve it
  // (APPROVED) or to assign a different class instead (REASSIGNED)
  requestedClass?: { grade: number; section: string } | null;
  placementStatus?: 'PENDING' | 'APPROVED' | 'REASSIGNED';
  // Included properties for ease of UI mapping
  className?: string;
  requestedClassName?: string;
  parentName?: string;
}

export interface Teacher {
  id: string;
  userId: string;
  user?: User;
  teacherId: string;
  specialization: string;
  workload: number;
  bio: string;
}

export interface Parent {
  id: string;
  userId: string;
  user?: User;
  phone: string;
  occupation: string;
  address: string;
}

export interface Class {
  id: string;
  name: string; // "Grade 10A", etc.
  grade: number; // 9, 10, 11, 12
  section: string; // "A", "B", "C"
  academicYear: string;
  advisorTeacherId: string | null;
  advisorName?: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  creditHours: number;
  classId: string;
  teacherId: string | null;
  className?: string;
  teacherName?: string;
}

export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';

export interface Attendance {
  id: string;
  studentId: string;
  studentName?: string;
  classId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  remarks?: string;
}

export type ExamType = 'QUIZ' | 'TEST' | 'MIDTERM' | 'FINAL' | 'ASSIGNMENT';

export interface Exam {
  id: string;
  name: string;
  type: ExamType;
  maxMarks: number;
  date: string;
  subjectId: string;
  subjectName?: string;
  className?: string;
}

export interface Result {
  id: string;
  studentId: string;
  studentName?: string;
  examId: string;
  examName?: string;
  subjectName?: string;
  marksObtained: number;
  grade: string; // "A", "B", "C", etc.
  gpa: number;
  remarks?: string;
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  subjectId: string;
  subjectName?: string;
  className?: string;
  createdAt: string;
}

export interface Submission {
  id: string;
  assignmentId: string;
  assignmentTitle?: string;
  studentId: string;
  studentName?: string;
  submittedAt: string;
  fileUrl?: string;
  fileName?: string;
  grade?: number;
  feedback?: string;
  status: 'SUBMITTED' | 'GRADED' | 'LATE';
}

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  category: string;
  quantity: number;
  availableQuantity: number;
}

export interface BorrowRecord {
  id: string;
  bookId: string;
  bookTitle?: string;
  studentId: string;
  studentName?: string;
  borrowedAt: string;
  dueDate: string;
  returnedAt?: string | null;
  status: 'BORROWED' | 'RETURNED' | 'OVERDUE';
}

export interface Payment {
  id: string;
  studentId: string;
  studentName?: string;
  title: string;
  amount: number;
  paidAmount: number;
  dueDate: string;
  paymentDate?: string | null;
  status: 'PAID' | 'PARTIAL' | 'UNPAID';
  receiptNumber?: string;
}

export type AnnouncementCategory = 'GENERAL' | 'IMPORTANT' | 'ACADEMIC' | 'EVENT';

export interface Announcement {
  id: string;
  title: string;
  content: string;
  category: AnnouncementCategory;
  audience: UserRole | 'ALL';
  createdAt: string;
  createdById: string;
  createdByUserName?: string;
}

export interface Timetable {
  id: string;
  classId: string;
  className?: string;
  subjectId: string;
  subjectName?: string;
  teacherId: string;
  teacherName?: string;
  dayOfWeek: number; // 1 = Mon, 2 = Tue, etc.
  startTime: string; // "08:30"
  endTime: string; // "09:15"
  roomNumber: string;
}

export interface DashboardStats {
  totalStudents: number;
  totalTeachers: number;
  totalClasses: number;
  totalBooks: number;
  attendanceRate: number; // percentage
  outstandingFees: number;
  collectedFees: number;
  monthlyRevenue: { month: string; collected: number; target: number }[];
  attendanceTrend: { date: string; rate: number }[];
  gradeDistribution: { grade: string; count: number }[];
}
