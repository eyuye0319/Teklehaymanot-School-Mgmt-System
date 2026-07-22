// src/components/DocPanel.tsx
import React, { useState } from 'react';
import { 
  BookOpen, Database, FolderTree, Network, 
  Map, Terminal, ShieldAlert, CheckCircle2 
} from 'lucide-react';

export default function DocPanel() {
  const [activeTab, setActiveTab] = useState<'architecture' | 'erd' | 'structure' | 'api' | 'roadmap'>('architecture');

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden" id="developer-documentation-panel">
      {/* Doc Panel Header */}
      <div className="bg-brand-green-900 text-white p-6">
        <h2 className="text-2xl font-display font-bold">TSSMS Portfolio & System Architecture Hub</h2>
        <p className="text-green-200 mt-1 text-sm">
          A detailed breakdown of the software engineering, database design, and architecture of the Teklehaymanot School System.
        </p>
        
        {/* Internal Tabs */}
        <div className="flex flex-wrap gap-2 mt-6">
          <button
            onClick={() => setActiveTab('architecture')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'architecture' ? 'bg-amber-500 text-brand-green-900 shadow-sm' : 'bg-brand-green-800 text-white hover:bg-brand-green-700'
            }`}
          >
            <Network className="w-3.5 h-3.5" />
            1. System Architecture
          </button>
          <button
            onClick={() => setActiveTab('erd')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'erd' ? 'bg-amber-500 text-brand-green-900 shadow-sm' : 'bg-brand-green-800 text-white hover:bg-brand-green-700'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            2. Database ER Diagram
          </button>
          <button
            onClick={() => setActiveTab('structure')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'structure' ? 'bg-amber-500 text-brand-green-900 shadow-sm' : 'bg-brand-green-800 text-white hover:bg-brand-green-700'
            }`}
          >
            <FolderTree className="w-3.5 h-3.5" />
            3. Folder Structures
          </button>
          <button
            onClick={() => setActiveTab('api')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'api' ? 'bg-amber-500 text-brand-green-900 shadow-sm' : 'bg-brand-green-800 text-white hover:bg-brand-green-700'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            4. API Endpoints Design
          </button>
          <button
            onClick={() => setActiveTab('roadmap')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'roadmap' ? 'bg-amber-500 text-brand-green-900 shadow-sm' : 'bg-brand-green-800 text-white hover:bg-brand-green-700'
            }`}
          >
            <Map className="w-3.5 h-3.5" />
            5. Implementation Roadmap
          </button>
        </div>
      </div>

      {/* Doc Panel Body */}
      <div className="p-6 overflow-y-auto max-h-[600px] text-slate-700 leading-relaxed text-sm">
        
        {/* TAB 1: SYSTEM ARCHITECTURE */}
        {activeTab === 'architecture' && (
          <div className="space-y-6">
            <div className="border-l-4 border-brand-green-600 pl-4">
              <h3 className="text-lg font-display font-bold text-slate-800">1. Complete System Architecture</h3>
              <p className="text-slate-500 text-xs mt-0.5">High-Performance, Multi-Tier Monolithic/Micro-Services Ready Blueprint</p>
            </div>
            <p>
              TSSMS implements a classic, secure **3-Tier Web Architecture** built on top of modern JavaScript technologies (TypeScript, Node.js, Express, React, Vite). This system utilizes the **MVC (Model-View-Controller)** pattern on the backend and modular functional state-driven patterns on the client.
            </p>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 font-mono text-xs text-slate-800 overflow-x-auto whitespace-pre">
{`+-----------------------------------------------------------------------------------+
|                                 1. PRESENTATION LAYER                             |
|                                                                                   |
|  [Admin Dashboard]     [Teacher Dashboard]     [Student Portal]     [Parent Portal]  |
|          |                      |                      |                  |       |
|          +----------------------+----------------------+------------------+       |
|                                 | (Vite React Client App)                          |
+---------------------------------|-------------------------------------------------+
                                  |
                                  | HTTPS REST Requests (Fetch API with Bearer JWT Token)
                                  v
+-----------------------------------------------------------------------------------+
|                                 2. APPLICATION LAYER                              |
|                                                                                   |
|                   [ Express.js Gateway Router / CORS / JSON Parser ]               |
|                                         |                                         |
|                 +-----------------------+-----------------------+                 |
|                 |                       |                       |                 |
|       [Auth Controller]       [Academic Controller]   [Finance & Library Ctrl]    |
|                 |                       |                       |                 |
|        - JWT Signing / RBAC    - Attendance Marks      - Invoice Generation       |
|        - Password Hashing      - Timetable Engine      - Borrow Logs Tracker      |
+-----------------------------------------|-----------------------------------------+
                                          |
                                          | Database Queries via Prisma ORM
                                          v
+-----------------------------------------------------------------------------------+
|                                 3. DATA PERSISTENCE LAYER                         |
|                                                                                   |
|                      [ PostgreSQL Relational Database Instance ]                  |
|                                                                                   |
|    - Structured Schemas    - Indexing & Constraints    - Real-time Transactions   |
+-----------------------------------------------------------------------------------+`}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 border border-slate-200 rounded-xl">
                <h4 className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-amber-500" /> Secure Gateways & RBAC
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  Authentication is governed by standard cryptographically-signed JWTs. Authorizations are checked at the middleware layer using strict Role-Based Access Control (RBAC). A user logged in as a STUDENT is immediately blocked at the gateway level from invoking PUT/DELETE calls on academic marks or billing tables.
                </p>
              </div>
              <div className="p-4 border border-slate-200 rounded-xl">
                <h4 className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-green-500" /> Audit Logs & Constraints
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  PostgreSQL enforces strong foreign-key referential integrity. If a student record is deleted, Cascade rules clean up corresponding attendance logs, results, and invoices automatically to maintain a clean database slate.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: DATABASE ER DIAGRAM */}
        {activeTab === 'erd' && (
          <div className="space-y-6">
            <div className="border-l-4 border-brand-green-600 pl-4">
              <h3 className="text-lg font-display font-bold text-slate-800">2. Database Entity-Relationship Diagram (ERD)</h3>
              <p className="text-slate-500 text-xs mt-0.5">Primary Key (PK) & Foreign Key (FK) relational mappings for educational workloads</p>
            </div>
            
            <p>
              The relational schema of TSSMS is normalized to **Third Normal Form (3NF)** to avoid transactional anomalies. Below is a detailed map of table connections, primary keys, and index fields:
            </p>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 font-mono text-xs text-slate-800 overflow-x-auto whitespace-pre">
{` +--------------+          1:1          +---------------+
 |    User      | --------------------> |    Student    | <--------------+
 |--------------|                       |---------------|                | 1:N
 | PK: id       |                       | PK: id        |                |
 | email        |                       | FK: userId    |                |
 | passwordHash |                       | studentId     |                |
 | name         |                       | FK: classId   | --+            |
 | role (enum)  |                       | FK: parentId  |   |            |
 +--------------+                       +---------------+   |            |
        | 1:1                                | 1:N          | 1:N        |
        v                                    v              v            |
 +--------------+                       +------------+  +--------+       |
 |   Teacher    |                       | Attendance |  | Result |       |
 |--------------|                       |------------|  |--------|       |
 | PK: id       |                       | PK: id     |  | PK: id |       |
 | FK: userId   |                       | studentId  |  | stdId  |       |
 | teacherId    |                       | classId    |  | FK:exId| ----+ |
 | specialty    |                       | date       |  | grade  |     | |
 +--------------+                       | status     |  +--------+     | |
    | 1:N     | 1:N                     +------------+                 | |
    |         v                                                        v |
    |    +------------+                                            +-------+
    |    | Timetable  |                                            |  Exam |
    |    |------------|                                            |-------|
    |    | PK: id     |                                            | PK:id |
    |    | FK: classId|                                            | name  |
    |    | FK: subjId | <----+                                     | type  |
    |    | FK: teachId|      |                                     | date  |
    +--->| roomNumber |      |                                     +-------+
         +------------+      | 1:N
                             |
                       +------------+   1:N   +------------+
                       |  Subject   | ------> | Assignment |
                       |------------|          |------------|
                       | PK: id     |          | PK: id     |
                       | code       |          | title      |
                       | FK: classId|          | FK: subjId |
                       +------------+          +------------+`}
            </div>

            <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl">
              <h4 className="font-semibold text-amber-900 text-xs uppercase tracking-wider">Key Relational Mappings:</h4>
              <ul className="list-disc pl-5 mt-2 space-y-1 text-xs text-amber-800">
                <li>**User to Student/Teacher/Parent**: 1-to-1 extension relationship. Helps maintain generic login credentials while isolating role-specific metadata.</li>
                <li>**Class to Students**: 1-to-Many. Each student belongs to exactly one class/section (e.g., Grade 10A).</li>
                <li>**Class to Subjects**: 1-to-Many. Defines what subjects are taught in each grade section (curriculum).</li>
                <li>**Student to Result**: 1-to-Many. Result record joins Student and Exam to list continuous assessment marks.</li>
                <li>**Subject to Timetable**: 1-to-Many. Each slot in the schedule represents a single Subject.</li>
              </ul>
            </div>
          </div>
        )}

        {/* TAB 3: FOLDER STRUCTURE */}
        {activeTab === 'structure' && (
          <div className="space-y-6">
            <div className="border-l-4 border-brand-green-600 pl-4">
              <h3 className="text-lg font-display font-bold text-slate-800">3. Project Folder Layout</h3>
              <p className="text-slate-500 text-xs mt-0.5">Production-ready, highly modularized file tree following enterprise software guidelines</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Backend Structure */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <h4 className="font-semibold text-slate-800 text-xs flex items-center gap-1.5 uppercase tracking-wider mb-3">
                  📁 BACKEND NODE/EXPRESS (MVC)
                </h4>
                <div className="font-mono text-xs text-slate-600 space-y-1">
                  <p>├── prisma/</p>
                  <p>│   └── schema.prisma <span className="text-slate-400 font-sans">(Relational Postgres tables)</span></p>
                  <p>├── src/db/</p>
                  <p>│   ├── initial_data.ts <span className="text-slate-400 font-sans">(Seed record dictionary)</span></p>
                  <p>│   └── simulated_db.json <span className="text-slate-400 font-sans">(Persistent JSON local engine)</span></p>
                  <p>├── src/controllers/ <span className="text-slate-400 font-sans">(Route business controllers)</span></p>
                  <p>│   ├── auth.controller.ts</p>
                  <p>│   ├── student.controller.ts</p>
                  <p>│   └── academic.controller.ts</p>
                  <p>├── src/middleware/</p>
                  <p>│   ├── auth.middleware.ts <span className="text-slate-400 font-sans">(JWT decoders)</span></p>
                  <p>│   └── rbac.middleware.ts <span className="text-slate-400 font-sans">(Role permission checks)</span></p>
                  <p>└── server.ts <span className="text-slate-400 font-sans">(Unified entry point & asset proxies)</span></p>
                </div>
              </div>

              {/* Frontend Structure */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <h4 className="font-semibold text-slate-800 text-xs flex items-center gap-1.5 uppercase tracking-wider mb-3">
                  📁 FRONTEND VITE/REACT & TYPESCRIPT
                </h4>
                <div className="font-mono text-xs text-slate-600 space-y-1">
                  <p>├── src/</p>
                  <p>│   ├── components/ <span className="text-slate-400 font-sans">(Extracted view widgets)</span></p>
                  <p>│   │   ├── DocPanel.tsx <span className="text-slate-400 font-sans">(Architecture Hub)</span></p>
                  <p>│   │   ├── Sidebar.tsx <span className="text-slate-400 font-sans">(Nav system)</span></p>
                  <p>│   │   └── PerformanceCharts.tsx <span className="text-slate-400 font-sans">(SVG visualizers)</span></p>
                  <p>│   ├── types.ts <span className="text-slate-400 font-sans">(Shared domain type definitions)</span></p>
                  <p>│   ├── App.tsx <span className="text-slate-400 font-sans">(Main Layout & multi-role panel hub)</span></p>
                  <p>│   ├── index.css <span className="text-slate-400 font-sans">(Tailwind entry & custom fonts)</span></p>
                  <p>│   └── main.tsx <span className="text-slate-400 font-sans">(Render root node)</span></p>
                  <p>├── index.html <span className="text-slate-400 font-sans">(Static index entry)</span></p>
                  <p>├── package.json <span className="text-slate-400 font-sans">(Vite/TS/Node dependency manager)</span></p>
                  <p>└── tsconfig.json <span className="text-slate-400 font-sans">(TypeScript build rules)</span></p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: API ENDPOINTS */}
        {activeTab === 'api' && (
          <div className="space-y-6">
            <div className="border-l-4 border-brand-green-600 pl-4">
              <h3 className="text-lg font-display font-bold text-slate-800">4. RESTful API Endpoints Design</h3>
              <p className="text-slate-500 text-xs mt-0.5">Complete REST architecture with corresponding HTTP Verbs, routes, payloads and responses</p>
            </div>

            <p>
              The system uses standard HTTP verbs (`GET`, `POST`, `PUT`, `DELETE`) with descriptive plural resource endpoints and clean JSON payloads:
            </p>

            <table className="w-full text-xs text-left border-collapse border border-slate-200">
              <thead>
                <tr className="bg-slate-100">
                  <th className="p-2 border border-slate-200 font-semibold">Module</th>
                  <th className="p-2 border border-slate-200 font-semibold">Verb & Endpoint</th>
                  <th className="p-2 border border-slate-200 font-semibold">Description</th>
                  <th className="p-2 border border-slate-200 font-semibold">Expected JSON Payload / Response</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="p-2 border border-slate-200 font-medium">Authentication</td>
                  <td className="p-2 border border-slate-200 font-mono text-blue-600">POST /api/auth/login</td>
                  <td className="p-2 border border-slate-200">User sign-in & authorization</td>
                  <td className="p-2 border border-slate-200 font-mono text-slate-500">{"{ email, password } => { user, token }"}</td>
                </tr>
                <tr>
                  <td className="p-2 border border-slate-200 font-medium">Analytics</td>
                  <td className="p-2 border border-slate-200 font-mono text-blue-600">GET /api/stats</td>
                  <td className="p-2 border border-slate-200">Dashboard bento indicators</td>
                  <td className="p-2 border border-slate-200 font-mono text-slate-500">{"[] => { totalStudents, totalTeachers, collectedFees }"}</td>
                </tr>
                <tr>
                  <td className="p-2 border border-slate-200 font-medium">Student Info</td>
                  <td className="p-2 border border-slate-200 font-mono text-blue-600">POST /api/students</td>
                  <td className="p-2 border border-slate-200">Enrolls a new student, triggers user creation</td>
                  <td className="p-2 border border-slate-200 font-mono text-slate-500">{"{ name, email, classId } => Student object"}</td>
                </tr>
                <tr>
                  <td className="p-2 border border-slate-200 font-medium">Attendance</td>
                  <td className="p-2 border border-slate-200 font-mono text-blue-600">POST /api/attendance</td>
                  <td className="p-2 border border-slate-200">Saves class attendance grid (batch upsert)</td>
                  <td className="p-2 border border-slate-200 font-mono text-slate-500">{"{ classId, date, records: [{ studentId, status }] }"}</td>
                </tr>
                <tr>
                  <td className="p-2 border border-slate-200 font-medium">Exams & Grades</td>
                  <td className="p-2 border border-slate-200 font-mono text-blue-600">POST /api/results</td>
                  <td className="p-2 border border-slate-200">Inputs test grades, auto-evaluates standard GPA</td>
                  <td className="p-2 border border-slate-200 font-mono text-slate-500">{"{ records: [{ studentId, examId, marksObtained }] }"}</td>
                </tr>
                <tr>
                  <td className="p-2 border border-slate-200 font-medium">Library Logs</td>
                  <td className="p-2 border border-slate-200 font-mono text-blue-600">PUT /api/borrow/:id/return</td>
                  <td className="p-2 border border-slate-200">Records returned book, releases inventory slot</td>
                  <td className="p-2 border border-slate-200 font-mono text-slate-500">{"{} => Updated Borrow Record with return dates"}</td>
                </tr>
                <tr>
                  <td className="p-2 border border-slate-200 font-medium">Financial Invoices</td>
                  <td className="p-2 border border-slate-200 font-mono text-blue-600">PUT /api/payments/:id/pay</td>
                  <td className="p-2 border border-slate-200">Records a student fee payment transaction</td>
                  <td className="p-2 border border-slate-200 font-mono text-slate-500">{"{ paidAmount } => Receipt number & balance"}</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 5: ROADMAP */}
        {activeTab === 'roadmap' && (
          <div className="space-y-6">
            <div className="border-l-4 border-brand-green-600 pl-4">
              <h3 className="text-lg font-display font-bold text-slate-800">5. Continuous Delivery & Development Roadmap</h3>
              <p className="text-slate-500 text-xs mt-0.5">Chronological execution steps for implementing TSSMS in production</p>
            </div>

            <div className="relative border-l-2 border-slate-200 pl-6 ml-4 space-y-6">
              {/* Phase 1 */}
              <div className="relative">
                <span className="absolute -left-[31px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand-green-600 ring-4 ring-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-white"></span>
                </span>
                <h4 className="font-semibold text-slate-800 text-xs">PHASE 1: Core Boilerplate & Schema Setup (Weeks 1-2)</h4>
                <p className="text-xs text-slate-500 mt-1">
                  - Setup Vite, Tailwind, Express scaffolding with strict TypeScript strict flags.<br />
                  - Author `schema.prisma` mapping database relations and deploy initial PostgreSQL migrations.<br />
                  - Seed foundational static values (Grade levels, mandatory academic courses).
                </p>
              </div>

              {/* Phase 2 */}
              <div className="relative">
                <span className="absolute -left-[31px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand-green-600 ring-4 ring-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-white"></span>
                </span>
                <h4 className="font-semibold text-slate-800 text-xs">PHASE 2: Auth Layer & RBAC Middleware (Weeks 3-4)</h4>
                <p className="text-xs text-slate-500 mt-1">
                  - Implement credential matching using cryptographically strong `bcryptjs` hashing.<br />
                  - Configure standard `jsonwebtoken` (JWT) token generators and middleware guard gates.<br />
                  - Implement front-end state lockers that change panel accessibility based on decoded roles.
                </p>
              </div>

              {/* Phase 3 */}
              <div className="relative">
                <span className="absolute -left-[31px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand-green-600 ring-4 ring-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-white"></span>
                </span>
                <h4 className="font-semibold text-slate-800 text-xs">PHASE 3: Academic & Attendance Modules (Weeks 5-8)</h4>
                <p className="text-xs text-slate-500 mt-1">
                  - Establish CRUD controllers for Students, Teachers, Classes and Subjects.<br />
                  - Build class-attendance grid widget permitting rapid checklist saving with dates.<br />
                  - Implement grades calculation helper: input numeric scores, translate to letter grades (A, B, C) and calculate active Semester GPAs.
                </p>
              </div>

              {/* Phase 4 */}
              <div className="relative">
                <span className="absolute -left-[31px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 ring-4 ring-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-white"></span>
                </span>
                <h4 className="font-semibold text-slate-800 text-xs">PHASE 4: Auxiliary Integrations (Library & Finance) (Weeks 9-10)</h4>
                <p className="text-xs text-slate-500 mt-1">
                  - Code dynamic book lending log matching borrowed books against active students.<br />
                  - Design tuition invoices with incremental payment handlers (Partial and Paid states) and receipt tracking code.<br />
                  - Setup real-time announcements board with filtering for student/parent groups.
                </p>
              </div>

              {/* Phase 5 */}
              <div className="relative">
                <span className="absolute -left-[31px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-slate-300 ring-4 ring-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-white"></span>
                </span>
                <h4 className="font-semibold text-slate-800 text-xs">PHASE 5: End-to-End Testing & Deployment (Weeks 11-12)</h4>
                <p className="text-xs text-slate-500 mt-1">
                  - Author unit tests for GPA calculator and payment processing controller using Jest/Supertest.<br />
                  - Standardize security headers with `helmet.js` and set CORS policies.<br />
                  - Containerize the complete service using Docker and deploy to high-availability Google Cloud Run instances.
                </p>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
