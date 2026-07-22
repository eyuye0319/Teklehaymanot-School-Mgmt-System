// src/db/initial_data.ts
// Robust pre-populated data for Teklehaymanot Secondary School Management System (TSSMS)

import { 
  User, Student, Teacher, Parent, Class, Subject, Attendance, 
  Exam, Result, Assignment, Submission, Book, BorrowRecord, 
  Payment, Announcement, Timetable, DashboardStats 
} from '../types';

export const initialUsers: User[] = [
  // Super Admin
  { id: 'u-admin-1', email: 'admin@teklehaymanot.edu.et', name: 'Abebe Kebede', role: 'SUPER_ADMIN', createdAt: '2026-01-10T08:00:00Z' },
  // School Admins
  { id: 'u-sadmin-1', email: 'almaz.b@teklehaymanot.edu.et', name: 'Almaz Belay', role: 'SCHOOL_ADMIN', createdAt: '2026-01-12T09:00:00Z' },
  { id: 'u-sadmin-2', email: 'solomon.t@teklehaymanot.edu.et', name: 'Solomon Tekle', role: 'SCHOOL_ADMIN', createdAt: '2026-01-15T10:00:00Z' },
  
  // Teachers
  { id: 'u-tch-1', email: 'kassa.g@teklehaymanot.edu.et', name: 'Dr. Kassa Gebre', role: 'TEACHER', createdAt: '2026-02-01T08:00:00Z' },
  { id: 'u-tch-2', email: 'marta.h@teklehaymanot.edu.et', name: 'Marta Hailu', role: 'TEACHER', createdAt: '2026-02-01T08:30:00Z' },
  { id: 'u-tch-3', email: 'yohannes.a@teklehaymanot.edu.et', name: 'Yohannes Assefa', role: 'TEACHER', createdAt: '2026-02-02T09:00:00Z' },
  { id: 'u-tch-4', email: 'tigist.m@teklehaymanot.edu.et', name: 'Tigist Mengistu', role: 'TEACHER', createdAt: '2026-02-02T09:30:00Z' },
  { id: 'u-tch-5', email: 'dawit.g@teklehaymanot.edu.et', name: 'Dawit Girma', role: 'TEACHER', createdAt: '2026-02-03T10:00:00Z' },

  // Parents
  { id: 'u-prnt-1', email: 'tadesse.w@gmail.com', name: 'Tadesse Wolde', role: 'PARENT', createdAt: '2026-03-01T08:00:00Z' },
  { id: 'u-prnt-2', email: 'aster.k@gmail.com', name: 'Aster Kassahun', role: 'PARENT', createdAt: '2026-03-02T08:00:00Z' },
  { id: 'u-prnt-3', email: 'haile.g@gmail.com', name: 'Haile Selassie', role: 'PARENT', createdAt: '2026-03-03T08:00:00Z' },

  // Students
  { id: 'u-std-1', email: 'bereket.t@teklehaymanot.edu.et', name: 'Bereket Tadesse', role: 'STUDENT', createdAt: '2026-03-10T08:00:00Z' },
  { id: 'u-std-2', email: 'selam.a@teklehaymanot.edu.et', name: 'Selam Aster', role: 'STUDENT', createdAt: '2026-03-11T08:00:00Z' },
  { id: 'u-std-3', email: 'kalkidan.h@teklehaymanot.edu.et', name: 'Kalkidan Haile', role: 'STUDENT', createdAt: '2026-03-12T08:00:00Z' },
  { id: 'u-std-4', email: 'yonas.t@teklehaymanot.edu.et', name: 'Yonas Tadesse', role: 'STUDENT', createdAt: '2026-03-10T08:30:00Z' },
  { id: 'u-std-5', email: 'meron.a@teklehaymanot.edu.et', name: 'Meron Aster', role: 'STUDENT', createdAt: '2026-03-11T08:30:00Z' }
];

export const initialTeachers: Teacher[] = [
  { id: 't-1', userId: 'u-tch-1', teacherId: 'TCH/2026/0001', specialization: 'Mathematics & Statistics', workload: 16, bio: 'PhD in Mathematics with over 15 years teaching secondary school and university level math.' },
  { id: 't-2', userId: 'u-tch-2', teacherId: 'TCH/2026/0002', specialization: 'Physics & Applied Sciences', workload: 14, bio: 'MSc in Physics, specializing in electromagnetism and laboratory instruction.' },
  { id: 't-3', userId: 'u-tch-3', teacherId: 'TCH/2026/0003', specialization: 'Biology & Chemistry', workload: 18, bio: 'BSc in Biology. Loves environmental studies and field experiments.' },
  { id: 't-4', userId: 'u-tch-4', teacherId: 'TCH/2026/0004', specialization: 'English Language & Literature', workload: 12, bio: 'Experienced literature teacher focusing on writing skills and vocabulary development.' },
  { id: 't-5', userId: 'u-tch-5', teacherId: 'TCH/2026/0005', specialization: 'Civics & Ethiopian History', workload: 15, bio: 'MA in History. Passionate about social development and civic responsibilities.' }
];

export const initialParents: Parent[] = [
  { id: 'p-1', userId: 'u-prnt-1', phone: '+251911223344', occupation: 'Civil Servant', address: 'Bole Subcity, Woreda 03, Addis Ababa' },
  { id: 'p-2', userId: 'u-prnt-2', phone: '+251912556677', occupation: 'Merchant', address: 'Arada Subcity, Kebele 12, Addis Ababa' },
  { id: 'p-3', userId: 'u-prnt-3', phone: '+251913990011', occupation: 'Health Professional', address: 'Kirkos Subcity, House 241, Addis Ababa' }
];

export const initialClasses: Class[] = [
  { id: 'c-1', name: 'Grade 10A', grade: 10, section: 'A', academicYear: '2025/2026', advisorTeacherId: 't-1' },
  { id: 'c-2', name: 'Grade 10B', grade: 10, section: 'B', academicYear: '2025/2026', advisorTeacherId: 't-2' },
  { id: 'c-3', name: 'Grade 11A', grade: 11, section: 'A', academicYear: '2025/2026', advisorTeacherId: 't-3' },
  { id: 'c-4', name: 'Grade 12A', grade: 12, section: 'A', academicYear: '2025/2026', advisorTeacherId: 't-4' }
];

export const initialStudents: Student[] = [
  { id: 's-1', userId: 'u-std-1', studentId: 'TSS/2026/0101', dateOfBirth: '2010-04-12', gender: 'Male', address: 'Bole, Addis Ababa', enrollmentDate: '2025-09-01', classId: 'c-1', parentId: 'p-1' },
  { id: 's-2', userId: 'u-std-2', studentId: 'TSS/2026/0102', dateOfBirth: '2010-09-24', gender: 'Female', address: 'Arada, Addis Ababa', enrollmentDate: '2025-09-01', classId: 'c-1', parentId: 'p-2' },
  { id: 's-3', userId: 'u-std-3', studentId: 'TSS/2026/0103', dateOfBirth: '2009-01-15', gender: 'Female', address: 'Kirkos, Addis Ababa', enrollmentDate: '2024-09-01', classId: 'c-3', parentId: 'p-3' },
  { id: 's-4', userId: 'u-std-4', studentId: 'TSS/2026/0104', dateOfBirth: '2010-11-05', gender: 'Male', address: 'Bole, Addis Ababa', enrollmentDate: '2025-09-01', classId: 'c-2', parentId: 'p-1' },
  { id: 's-5', userId: 'u-std-5', studentId: 'TSS/2026/0105', dateOfBirth: '2010-07-30', gender: 'Female', address: 'Arada, Addis Ababa', enrollmentDate: '2025-09-01', classId: 'c-2', parentId: 'p-2' }
];

export const initialSubjects: Subject[] = [
  // Grade 10A Subjects
  { id: 'sub-1', name: 'Mathematics', code: 'MATH10', creditHours: 4, classId: 'c-1', teacherId: 't-1' },
  { id: 'sub-2', name: 'Physics', code: 'PHYS10', creditHours: 3, classId: 'c-1', teacherId: 't-2' },
  { id: 'sub-3', name: 'Biology', code: 'BIOL10', creditHours: 3, classId: 'c-1', teacherId: 't-3' },
  { id: 'sub-4', name: 'English Language', code: 'ENGL10', creditHours: 4, classId: 'c-1', teacherId: 't-4' },
  { id: 'sub-5', name: 'Civics & Ethics', code: 'CIVI10', creditHours: 2, classId: 'c-1', teacherId: 't-5' },
  
  // Grade 10B Subjects
  { id: 'sub-6', name: 'Mathematics', code: 'MATH10', creditHours: 4, classId: 'c-2', teacherId: 't-1' },
  { id: 'sub-7', name: 'Physics', code: 'PHYS10', creditHours: 3, classId: 'c-2', teacherId: 't-2' },
  { id: 'sub-8', name: 'English Language', code: 'ENGL10', creditHours: 4, classId: 'c-2', teacherId: 't-4' },
  
  // Grade 11A Subjects
  { id: 'sub-9', name: 'Advanced Mathematics', code: 'MATH11', creditHours: 5, classId: 'c-3', teacherId: 't-1' },
  { id: 'sub-10', name: 'Biology', code: 'BIOL11', creditHours: 4, classId: 'c-3', teacherId: 't-3' }
];

export const initialAttendance: Attendance[] = [
  { id: 'a-1', studentId: 's-1', classId: 'c-1', date: '2026-07-14', status: 'PRESENT', remarks: 'On time' },
  { id: 'a-2', studentId: 's-2', classId: 'c-1', date: '2026-07-14', status: 'PRESENT', remarks: 'On time' },
  { id: 'a-3', studentId: 's-4', classId: 'c-2', date: '2026-07-14', status: 'LATE', remarks: 'Traffic delay' },
  { id: 'a-4', studentId: 's-5', classId: 'c-2', date: '2026-07-14', status: 'ABSENT', remarks: 'Unwell' },
  { id: 'a-5', studentId: 's-3', classId: 'c-3', date: '2026-07-14', status: 'PRESENT', remarks: 'Active in class' },

  { id: 'a-6', studentId: 's-1', classId: 'c-1', date: '2026-07-15', status: 'PRESENT', remarks: '' },
  { id: 'a-7', studentId: 's-2', classId: 'c-1', date: '2026-07-15', status: 'PRESENT', remarks: '' },
  { id: 'a-8', studentId: 's-4', classId: 'c-2', date: '2026-07-15', status: 'PRESENT', remarks: '' },
  { id: 'a-9', studentId: 's-5', classId: 'c-2', date: '2026-07-15', status: 'PRESENT', remarks: '' },
  { id: 'a-10', studentId: 's-3', classId: 'c-3', date: '2026-07-15', status: 'PRESENT', remarks: '' }
];

export const initialExams: Exam[] = [
  { id: 'ex-1', name: 'Mathematics Midterm', type: 'MIDTERM', maxMarks: 100, date: '2026-04-18', subjectId: 'sub-1' },
  { id: 'ex-2', name: 'Physics Quiz 1', type: 'QUIZ', maxMarks: 20, date: '2026-03-05', subjectId: 'sub-2' },
  { id: 'ex-3', name: 'Biology Practical Lab', type: 'TEST', maxMarks: 50, date: '2026-05-12', subjectId: 'sub-3' },
  { id: 'ex-4', name: 'English Essay Writing', type: 'ASSIGNMENT', maxMarks: 50, date: '2026-03-20', subjectId: 'sub-4' }
];

export const initialResults: Result[] = [
  // Math Midterm
  { id: 'res-1', studentId: 's-1', examId: 'ex-1', marksObtained: 88, grade: 'A', gpa: 4.0, remarks: 'Excellent logical skills.' },
  { id: 'res-2', studentId: 's-2', examId: 'ex-1', marksObtained: 92, grade: 'A+', gpa: 4.0, remarks: 'Top scores in analytical questions.' },
  // Physics Quiz
  { id: 'res-3', studentId: 's-1', examId: 'ex-2', marksObtained: 17, grade: 'B', gpa: 3.0, remarks: 'Good formula application.' },
  { id: 'res-4', studentId: 's-2', examId: 'ex-2', marksObtained: 19, grade: 'A', gpa: 4.0, remarks: 'Precise measurements.' },
  // Biology Lab
  { id: 'res-5', studentId: 's-1', examId: 'ex-3', marksObtained: 42, grade: 'B+', gpa: 3.5, remarks: 'Neat documentation.' },
  { id: 'res-6', studentId: 's-2', examId: 'ex-3', marksObtained: 46, grade: 'A', gpa: 4.0, remarks: 'Active engagement and discovery.' }
];

export const initialAssignments: Assignment[] = [
  { id: 'asm-1', title: 'Quadratic Equations Worksheet', description: 'Solve questions 1 through 20 from Chapter 4 of the textbook. Show all steps clearly.', dueDate: '2026-07-20', subjectId: 'sub-1', createdAt: '2026-07-12' },
  { id: 'asm-2', title: 'Newtonian Laws Experiment Report', description: 'Write a 2-page lab report summarizing the force, mass, and acceleration experiment we conducted yesterday.', dueDate: '2026-07-18', subjectId: 'sub-2', createdAt: '2026-07-13' },
  { id: 'asm-3', title: 'Cell Structure Diorama Project', description: 'Construct a 3D model of a plant or animal cell using everyday items. Write a paragraph explaining organelle roles.', dueDate: '2026-07-28', subjectId: 'sub-3', createdAt: '2026-07-14' }
];

export const initialSubmissions: Submission[] = [
  { id: 'subm-1', assignmentId: 'asm-1', studentId: 's-1', submittedAt: '2026-07-15T09:42:00Z', fileUrl: '/uploads/math_bereket.pdf', fileName: 'Math_Bereket_Quadratic.pdf', status: 'SUBMITTED' },
  { id: 'subm-2', assignmentId: 'asm-1', studentId: 's-2', submittedAt: '2026-07-14T14:15:00Z', fileUrl: '/uploads/math_selam.pdf', fileName: 'Selam_Math_Worksheet.pdf', status: 'GRADED', grade: 96, feedback: 'Fantastic work! Completely accurate.' },
  { id: 'subm-3', assignmentId: 'asm-2', studentId: 's-1', submittedAt: '2026-07-14T11:00:00Z', fileUrl: '/uploads/phys_bereket.pdf', fileName: 'Bereket_Physics_Report.pdf', status: 'GRADED', grade: 84, feedback: 'Good data representation, format your tables better next time.' }
];

export const initialBooks: Book[] = [
  { id: 'b-1', title: 'Introduction to Modern Algebra', author: 'Dr. G. Lemma', isbn: '978-0131433104', category: 'Mathematics', quantity: 15, availableQuantity: 12 },
  { id: 'b-2', title: 'Fundamentals of Mechanics', author: 'R. P. Feynman', isbn: '978-0465025275', category: 'Physics', quantity: 8, availableQuantity: 7 },
  { id: 'b-3', title: 'Organic Chemistry & Biochemistry', author: 'Lehninger', isbn: '978-1464126116', category: 'Chemistry', quantity: 10, availableQuantity: 10 },
  { id: 'b-4', title: 'The Biology of Ethiopian Flora', author: 'Dr. Tedla G.', isbn: '978-9994400234', category: 'Biology', quantity: 6, availableQuantity: 5 },
  { id: 'b-5', title: 'Sophocles & Modern Literature', author: 'H. Bloom', isbn: '978-1501134591', category: 'English Language', quantity: 12, availableQuantity: 12 }
];

export const initialBorrowRecords: BorrowRecord[] = [
  { id: 'br-1', bookId: 'b-1', studentId: 's-1', borrowedAt: '2026-07-01', dueDate: '2026-07-15', returnedAt: '2026-07-14', status: 'RETURNED' },
  { id: 'br-2', bookId: 'b-1', studentId: 's-2', borrowedAt: '2026-07-10', dueDate: '2026-07-24', status: 'BORROWED' },
  { id: 'br-3', bookId: 'b-2', studentId: 's-1', borrowedAt: '2026-07-05', dueDate: '2026-07-19', status: 'BORROWED' },
  { id: 'br-4', bookId: 'b-4', studentId: 's-3', borrowedAt: '2026-06-25', dueDate: '2026-07-09', status: 'OVERDUE' }
];

export const initialPayments: Payment[] = [
  { id: 'pay-1', studentId: 's-1', title: 'Grade 10 Semester I Registration', amount: 4500, paidAmount: 4500, dueDate: '2025-09-15', paymentDate: '2025-09-10', status: 'PAID', receiptNumber: 'REC-2025-1049' },
  { id: 'pay-2', studentId: 's-1', title: 'Grade 10 Semester II Tuition', amount: 6000, paidAmount: 3000, dueDate: '2026-02-15', paymentDate: '2026-02-12', status: 'PARTIAL', receiptNumber: 'REC-2026-0211' },
  { id: 'pay-3', studentId: 's-2', title: 'Grade 10 Semester I Registration', amount: 4500, paidAmount: 4500, dueDate: '2025-09-15', paymentDate: '2025-09-11', status: 'PAID', receiptNumber: 'REC-2025-1082' },
  { id: 'pay-4', studentId: 's-2', title: 'Grade 10 Semester II Tuition', amount: 6000, paidAmount: 6000, dueDate: '2026-02-15', paymentDate: '2026-02-14', status: 'PAID', receiptNumber: 'REC-2026-0245' },
  { id: 'pay-5', studentId: 's-3', title: 'Grade 11 Semester I Registration', amount: 5000, paidAmount: 0, dueDate: '2025-09-15', status: 'UNPAID' },
  { id: 'pay-6', studentId: 's-4', title: 'Grade 10 Semester II Tuition', amount: 6000, paidAmount: 0, dueDate: '2026-02-15', status: 'UNPAID' }
];

export const initialAnnouncements: Announcement[] = [
  { id: 'ann-1', title: 'First Semester Examination Schedule', content: 'The first semester examinations will commence on October 24, 2026. All students are advised to clear any outstanding tuition payments at the finance office and collect their admit cards by October 18. Detailed timetables will be pinned in respective homerooms.', category: 'IMPORTANT', audience: 'ALL', createdAt: '2026-07-01T10:00:00Z', createdById: 'u-sadmin-1' },
  { id: 'ann-2', title: 'Annual Parent-Teacher Association Meeting', content: 'Our annual general body PTA meeting is scheduled for Saturday, July 18, 2026 at 9:00 AM in the main school assembly hall. We will discuss critical curriculum adjustments, school infrastructure upgrades, and academic support tools. Attendance of parents is highly requested.', category: 'EVENT', audience: 'PARENT', createdAt: '2026-07-10T11:30:00Z', createdById: 'u-admin-1' },
  { id: 'ann-3', title: 'Science and Innovation Fair 2026', content: 'Attention creative minds! Teklehaymanot Secondary Science Fair will take place on July 30. Registration forms for project models, robotics projects, and botanical charts are available in the Physics and Chemistry lab cabins. Submit your project designs to Dr. Kassa Gebre before July 22.', category: 'GENERAL', audience: 'STUDENT', createdAt: '2026-07-13T09:00:00Z', createdById: 'u-tch-1' },
  { id: 'ann-4', title: 'Grading Scheme Review Session', content: 'All teachers must attend the grading and continuous assessment standardization meeting in the conference room this Thursday at 3:30 PM. Please bring your class mark logs and sample exam worksheets.', category: 'ACADEMIC', audience: 'TEACHER', createdAt: '2026-07-14T08:15:00Z', createdById: 'u-admin-1' }
];

export const initialTimetable: Timetable[] = [
  // Class 1 (Grade 10A) - Monday
  { id: 'tt-1', classId: 'c-1', subjectId: 'sub-1', teacherId: 't-1', dayOfWeek: 1, startTime: '08:30', endTime: '09:15', roomNumber: 'A-101' },
  { id: 'tt-2', classId: 'c-1', subjectId: 'sub-2', teacherId: 't-2', dayOfWeek: 1, startTime: '09:15', endTime: '10:00', roomNumber: 'A-101' },
  { id: 'tt-3', classId: 'c-1', subjectId: 'sub-4', teacherId: 't-4', dayOfWeek: 1, startTime: '10:30', endTime: '11:15', roomNumber: 'A-101' },
  { id: 'tt-4', classId: 'c-1', subjectId: 'sub-3', teacherId: 't-3', dayOfWeek: 1, startTime: '11:15', endTime: '12:00', roomNumber: 'Bio-Lab' },
  
  // Class 1 (Grade 10A) - Tuesday
  { id: 'tt-5', classId: 'c-1', subjectId: 'sub-5', teacherId: 't-5', dayOfWeek: 2, startTime: '08:30', endTime: '09:15', roomNumber: 'A-101' },
  { id: 'tt-6', classId: 'c-1', subjectId: 'sub-1', teacherId: 't-1', dayOfWeek: 2, startTime: '09:15', endTime: '10:00', roomNumber: 'A-101' },
  { id: 'tt-7', classId: 'c-1', subjectId: 'sub-2', teacherId: 't-2', dayOfWeek: 2, startTime: '10:30', endTime: '11:15', roomNumber: 'Phys-Lab' },
  
  // Class 2 (Grade 10B) - Monday
  { id: 'tt-8', classId: 'c-2', subjectId: 'sub-8', teacherId: 't-4', dayOfWeek: 1, startTime: '08:30', endTime: '09:15', roomNumber: 'A-102' },
  { id: 'tt-9', classId: 'c-2', subjectId: 'sub-6', teacherId: 't-1', dayOfWeek: 1, startTime: '09:15', endTime: '10:00', roomNumber: 'A-102' },
  { id: 'tt-10', classId: 'c-2', subjectId: 'sub-7', teacherId: 't-2', dayOfWeek: 1, startTime: '10:30', endTime: '11:15', roomNumber: 'A-102' }
];

export const initialStats: DashboardStats = {
  totalStudents: 142,
  totalTeachers: 14,
  totalClasses: 8,
  totalBooks: 420,
  attendanceRate: 94.2,
  outstandingFees: 48500,
  collectedFees: 124000,
  monthlyRevenue: [
    { month: 'Jan', collected: 15000, target: 18000 },
    { month: 'Feb', collected: 24000, target: 25000 },
    { month: 'Mar', collected: 21000, target: 22000 },
    { month: 'Apr', collected: 18000, target: 20000 },
    { month: 'May', collected: 14000, target: 18000 },
    { month: 'Jun', collected: 16000, target: 16000 },
    { month: 'Jul', collected: 16000, target: 16000 }
  ],
  attendanceTrend: [
    { date: 'Mon', rate: 95.8 },
    { date: 'Tue', rate: 94.2 },
    { date: 'Wed', rate: 93.6 },
    { date: 'Thu', rate: 95.1 },
    { date: 'Fri', rate: 92.4 }
  ],
  gradeDistribution: [
    { grade: 'Grade 9', count: 42 },
    { grade: 'Grade 10', count: 38 },
    { grade: 'Grade 11', count: 34 },
    { grade: 'Grade 12', count: 28 }
  ]
};
