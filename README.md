# Teklehaymanot Secondary School Management System (TSSMS)

![Teklehaymanot Secondary School](https://img.shields.io/badge/System-TSSMS%20v1.0-emerald?style=for-the-badge)
![License](https://img.shields.io/badge/License-Proprietary-amber?style=for-the-badge)
![Status](https://img.shields.io/badge/Build-Passing-brightgreen?style=for-the-badge)

A comprehensive, full-stack enterprise education management platform designed for **Teklehaymanot Secondary School** in Addis Ababa, Ethiopia. TSSMS streamlines school administration, academic record-keeping, student assessment, attendance tracking, financial fee collection, library inventory, and home-school communication across five distinct operational roles.

---

## 📋 Table of Contents
1. [System Overview](#-system-overview)
2. [Key Roles & Access Control](#-key-roles--access-control)
3. [Core Operational Modules](#-core-operational-modules)
4. [Technology Stack](#-technology-stack)
5. [REST API Reference](#-rest-api-reference)
6. [Project Structure](#-project-structure)
7. [Installation & Getting Started](#-installation--getting-started)
8. [How to Download / Export Project ZIP](#-how-to-download--export-project-zip)

---

## 🏫 System Overview

TSSMS provides a unified digital infrastructure for Teklehaymanot Secondary School. Built with a client-server architecture, it handles real-time RESTful persistence, interactive role-specific dashboards, and data visualization for administrative leaders, teaching staff, students, and parents.

### Core Highlights
* **Role-Based Security & Auth:** Dynamic login, registration, and role switching supporting Super Admin, Registrar/School Admin, Teacher, Student, and Parent accounts.
* **Interactive Data Visualization:** Real-time metrics powered by Recharts, showing grade distributions, tuition collection rates, and daily attendance percentages.
* **In-App Interactive Documentation Panel:** Built-in floating documentation drawer (`DocPanel.tsx`) providing user guides, role permissions matrix, keyboard shortcuts, and REST API documentation directly within the app.
* **Ethiopian Academic Context:** Built specifically to mirror local Ethiopian secondary school streams, grade structures (Grades 9–12), fee structures in ETB, and academic schedules.

---

## 👥 Key Roles & Access Control

| Role | Access Scope | Primary Capabilities |
| :--- | :--- | :--- |
| **Super Admin** | Full System Operations | Global statistics, system logs, user management, audit trails, database backup/restore triggers. |
| **School Admin / Registrar** | Administrative Operations | Student enrollments, class assignment, fee invoice management, library catalogue, school-wide announcements. |
| **Teacher / Faculty** | Classroom Management | Attendance logging, assignment posting, exam mark entry, grade submission, student conduct reports. |
| **Student** | Personal Portal | Personal gradebook, assignment submissions, daily schedule/timetable, library book reservation, announcements. |
| **Parent / Guardian** | Linked Child View | Real-time monitoring of child's attendance records, fee payment status, academic performance, and direct teacher notifications. |

---

## 📦 Core Operational Modules

1. **Dashboard & Analytics (`AdminDashboard.tsx`)**
   * Overview cards displaying total enrollment, active faculty, overall attendance rate, and pending fee balances.
   * Visual charts tracking monthly attendance trends, grade averages, and financial collections.

2. **Student Management (`StudentModule.tsx`)**
   * Searchable directory of enrolled students with filtering by Grade level and Section.
   * Modal forms to register new students, update homeroom assignments, and view detailed profiles.

3. **Teacher & Faculty Management (`TeacherModule.tsx`)**
   * Departmental grouping (Mathematics, Natural Sciences, Social Sciences, Languages).
   * Weekly teaching workload tracking and subject assignment.

4. **Academic Classes & Streams (`AcademicModule.tsx`)**
   * Management of homeroom sections (e.g., Grade 9A, 10B, 11 Natural Science, 12 Social Science).

5. **Attendance Tracking (`AttendanceModule.tsx`)**
   * Date-wise daily attendance recorder (Present, Absent, Late, Excused).
   * Automated percentage calculation per student and per class.

6. **Assignments & Homework (`AssignmentsModule.tsx`)**
   * Teacher submission workflow for homework and projects with due dates and attached files.
   * Student submission status tracker.

7. **Exams & Grading (`ExamsGradesModule.tsx`)**
   * Assessment entry (Midterm, Final Exam, Quiz, Assignment weights).
   * Automated GPA and letter grade computation (A, B, C, D, F).

8. **Finance & Tuition (`FinanceModule.tsx`)**
   * Tuition invoice generation in Ethiopian Birr (ETB).
   * Payment logging (Cash, Telebirr, CBE Birr, Bank Transfer) and receipt generation.

9. **Library Management (`LibraryModule.tsx`)**
   * Catalogue search for curriculum textbooks and reference literature.
   * Book check-out, return logging, and overdue tracking.

10. **Announcements (`AnnouncementsModule.tsx`)**
    * School-wide and role-targeted notice board.

11. **Timetable & Schedule (`TimetableModule.tsx`)**
    * Period-by-period daily schedule viewer for classes and teachers.

---

## 🛠️ Technology Stack

* **Frontend:**
  * React 19 + TypeScript
  * Vite & Tailwind CSS v4
  * Motion (`motion/react`) for smooth panel transitions
  * Recharts for data analytics charts
  * Lucide React for consistent icons
* **Backend:**
  * Node.js + Express REST API (`server.ts`)
  * `tsx` for TypeScript execution in development
  * `esbuild` for production CommonJS bundling
  * Simulated database engine (`src/db/simulated_db.json`) with auto-seeding (`initial_data.ts`)

---

## 🔌 REST API Reference

### Authentication
* `POST /api/auth/login` - Authenticate user credentials and return JWT demo token.
* `POST /api/auth/signup` - Register a new user with role-specific profile data (Student, Teacher, Parent).

### Core Resources
* `GET /api/stats` - Fetch aggregate school overview metrics.
* `GET /api/students` | `POST /api/students` - Student records management.
* `GET /api/teachers` | `POST /api/teachers` - Faculty management.
* `GET /api/parents` | `POST /api/parents` - Parent/guardian contact linkage.
* `GET /api/classes` | `POST /api/classes` - Academic streams and homerooms.
* `GET /api/attendance` | `POST /api/attendance` - Daily attendance logs.
* `GET /api/assignments` | `POST /api/assignments` - Homework assignments.
* `GET /api/grades` | `POST /api/grades` - Academic marks and assessments.
* `GET /api/finance` | `POST /api/finance/pay` - Tuition invoices and payment processing.
* `GET /api/library` | `POST /api/library/checkout` - Book borrowing ledger.
* `GET /api/announcements` - School notifications.
* `GET /api/timetables` - Schedule data.

---

## 📁 Project Structure

```text
├── server.ts                   # Express server entry point & REST API routes
├── package.json                # Project dependencies and npm scripts
├── index.html                  # HTML entry point
├── vite.config.ts              # Vite configuration
├── metadata.json               # Platform metadata & permissions
├── src/
│   ├── main.tsx                # React root mount point
│   ├── App.tsx                 # Main application controller & router
│   ├── index.css               # Tailwind CSS v4 configuration
│   ├── types.ts                # Shared TypeScript interfaces & types
│   ├── db/
│   │   ├── initial_data.ts     # Initial seed dataset for school records
│   │   └── simulated_db.json   # Persistent local JSON data store
│   └── components/
│       ├── Login.tsx           # Portal login component with demo quick-fills
│       ├── Signup.tsx          # Dynamic role-based registration form
│       ├── AdminDashboard.tsx  # Central analytics and metrics overview
│       ├── StudentModule.tsx   # Student directory & management
│       ├── TeacherModule.tsx   # Faculty directory & workloads
│       ├── AcademicModule.tsx  # Classes & academic streams
│       ├── AttendanceModule.tsx# Daily attendance recorder
│       ├── AssignmentsModule.tsx# Homework & submissions
│       ├── ExamsGradesModule.tsx# Assessment & gradebook
│       ├── FinanceModule.tsx   # Tuition fees & payment collection
│       ├── LibraryModule.tsx   # Library catalogue & checkout
│       ├── AnnouncementsModule.tsx# Notice board
│       ├── TimetableModule.tsx # Weekly schedules
│       └── DocPanel.tsx        # Built-in documentation & user guide drawer
```

---

## 🚀 Installation & Getting Started

### Prerequisites
* Node.js (v18 or higher)
* npm or bun

### Local Setup Instructions

1. **Clone or Extract Project Files**
   Ensure all files from the workspace are extracted into a local directory.

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```
   The application will start at `http://localhost:3000`.

4. **Build for Production**
   ```bash
   npm run build
   ```

5. **Start Production Server**
   ```bash
   npm start
   ```

---

## 📥 How to Download / Export Project ZIP

To download the complete project as a `.zip` archive from **Google AI Studio**:

1. **Look at the Top Navigation Bar or Settings Menu** in your AI Studio window.
2. Click on the **Settings Gear Icon** ⚙️ or the **Export / Share button** located at the top right of the screen.
3. Select **"Export App"** or **"Download ZIP"**.
4. The system will automatically bundle all project source code (`src/`, `server.ts`, `package.json`, `README.md`, etc.) into a ZIP file and prompt your browser to save it locally.
5. Once downloaded, extract the ZIP, run `npm install` and `npm run dev` in your terminal to start working locally!

---

*Teklehaymanot Secondary School Management System — Built for Educational Excellence.*
