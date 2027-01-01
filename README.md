# Teklehaymanot Secondary School Management System (TSSMS)

A web app for running Teklehaymanot Secondary School in Addis Ababa: student
and staff records, classes and subjects, attendance, exams and grades,
homework, library loans, fees, announcements and timetables. Five roles
(Super Admin, School Admin, Teacher, Student, Parent) each see only what
they need.

Live site: https://teklehaymanot-school-mgmt-system.vercel.app

---

## Contents

1. [Roles and access](#roles-and-access)
2. [Project structure](#project-structure)
3. [Running it locally](#running-it-locally)
4. [Deploying on Vercel](#deploying-on-vercel)
5. [Settings (environment variables)](#settings-environment-variables)
6. [Tests](#tests)
7. [How the server works](#how-the-server-works)
8. [API reference](#api-reference)
9. [Backups](#backups)
10. [Before the school goes live](#before-the-school-goes-live)

---

## Roles and access

Every API request needs a signed-in session. The server enforces these
rules; the web app only hides buttons to match.

| Role | Can see | Can change |
| :--- | :--- | :--- |
| **Super Admin** | Everything | Everything, including creating admin accounts, resetting any password and downloading backups |
| **School Admin** | Everything | Students, teachers, classes, subjects, books, fees, announcements, timetables; reset passwords of non-admins |
| **Teacher** | All students and academic records (no fees) | Attendance, exams, results, assignments, grading |
| **Student** | Only their own records | Submit their own homework, borrow and return their own books |
| **Parent** | Only their own children's records | Pay their own children's fees |

- Anyone can sign up as a student, parent or teacher. Only a signed-in Super
  Admin can create admin accounts.
- The owner's Super Admin account comes from the `ADMIN_EMAIL` and
  `ADMIN_PASSWORD` settings.
- After 5 wrong passwords for one account from one network, or 20 from one
  network, sign-in is blocked for 15 minutes.

---

## Project structure

```text
├── client/                     # The web app (React + Vite)
│   ├── index.html
│   ├── public/                 # favicon and other static files
│   └── src/
│       ├── main.tsx            # Entry point; adds the session token to API calls
│       ├── App.tsx             # Layout, navigation, data loading, save handlers
│       ├── index.css           # Tailwind CSS v4 theme
│       └── components/         # One component per screen (Login, StudentModule, ...)
├── server/                     # The API (Express)
│   ├── app.ts                  # Creates the app and mounts everything below
│   ├── access.ts               # Runs before every route: loads data, checks session,
│   │                           #   role permissions and record ownership
│   ├── auth.ts                 # Passwords, session tokens, owner account, sign-in limits
│   ├── storage.ts              # Postgres (or local file) data layer
│   ├── routes/
│   │   ├── auth.ts             # Login, signup, passwords
│   │   ├── people.ts           # Students, teachers, parents, classes, subjects
│   │   ├── academics.ts        # Attendance, exams, results, assignments, submissions
│   │   ├── services.ts         # Dashboard, library, fees, announcements, timetable
│   │   └── admin.ts            # Backup download
│   └── data/demo_data.json     # Sample school, loaded only with SEED_DEMO_DATA=on
├── shared/types.ts             # Data types used by both client and server
├── api/index.ts                # Vercel serverless entry (exports server/app.ts)
├── tests/                      # End-to-end API tests (npm test)
├── prisma/schema.prisma        # Earlier relational design (not used by the app)
├── vercel.json                 # Routes /api/* to the API, everything else to the web app
└── vite.config.ts              # Builds client/ into dist/
```

**Stack:** React 19, TypeScript, Vite, Tailwind CSS v4, Recharts, Motion,
Lucide icons; Node.js, Express, Postgres (`pg`).

---

## Running it locally

Needs Node.js 20 or later.

```bash
npm install
cp .env.example .env     # then fill in ADMIN_EMAIL and ADMIN_PASSWORD
npm run dev              # http://localhost:3000
```

`npm run dev` serves the web app and the API together. Without
`DATABASE_URL`, data is saved to `data/db.json`. That folder is git-ignored,
so real records never end up in the repository.

To try the app with sample students and teachers, set `SEED_DEMO_DATA=on`
before the first start (or delete `data/db.json` and restart).

Other commands:

| Command | What it does |
| :--- | :--- |
| `npm run build` | Builds the web app into `dist/` |
| `npm run lint` | Type-checks the whole project |
| `npm test` | Runs the API tests |

---

## Deploying on Vercel

The project deploys automatically when `main` is pushed. One-time setup in
the Vercel dashboard:

1. **Storage → Create Database → Neon** (Postgres, free plan) and connect it
   to the project. This sets `DATABASE_URL`. Tables are created on first use.
2. **Settings → Environment Variables:** add the settings below.
3. **Deployments → ⋯ → Redeploy** after changing settings.

Without a database, the live site works but forgets every change.

---

## Settings (environment variables)

| Name | Needed | Purpose |
| :--- | :--- | :--- |
| `DATABASE_URL` | Yes, on Vercel | Postgres connection. Set by the Neon integration. |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Yes | The owner's Super Admin account. Changing `ADMIN_PASSWORD` resets that account's password. |
| `ADMIN_NAME` | No | Display name for the owner account |
| `AUTH_SECRET` | Recommended | Long random string for signing sessions. Without it a secret is generated and stored in the database. |
| `DEMO_ACCOUNTS` | Set to `off` for real use | `on` allows the public demo logins (`admin123`, ...) and shows quick-fill buttons |
| `SEED_DEMO_DATA` | No | `on` loads the sample school into an empty database |

See [.env.example](.env.example) for a template.

---

## Tests

```bash
npm test
```

Starts real API servers, each with its own temporary data file, and runs
about 60 checks: sign-in, role permissions, what each role can see, record
ownership, every route, attendance, passwords, sign-in limits and backups.

To also test Postgres with two servers sharing one database (simultaneous
saves, shared sessions, cold starts):

```bash
TEST_DATABASE_URL=postgres://user@localhost:5432/tssms_test npm test
```

**That database is wiped.** Never point it at the school's database.

---

## How the server works

- **Storage.** With `DATABASE_URL`, every record is one row in
  `records(collection, id, data jsonb)`. Each request loads only the
  collections its route needs; attendance, the largest, is loaded by class
  and date. Saves write only the rows that changed, in one transaction, so
  staff saving at the same time don't overwrite each other.
- **Per-request data.** Route handlers use `db.students`, `db.books` and so
  on as plain arrays. Each request gets its own copy (AsyncLocalStorage),
  and touching a collection the route didn't declare raises an error, so
  gaps show up in testing instead of as empty lists. The declarations live
  in `COLLECTIONS_BY_AREA` in `server/access.ts`.
- **Sessions.** Login returns an HMAC-signed token valid for 12 hours. The
  web app sends it with every API call and signs out when it is refused.
- **Honest saves.** If a save fails, the web app says the change was *not*
  saved, instead of showing it anyway.

---

## API reference

All routes need `Authorization: Bearer <token>` except login, signup and
config.

| Area | Routes |
| :--- | :--- |
| Sign-in | `POST /api/auth/login`, `POST /api/auth/signup`, `GET /api/auth/config`, `POST /api/auth/change-password`, `PUT /api/users/:id/password` (admin reset) |
| People | `GET /api/parents`, `GET·POST /api/students`, `PUT·DELETE /api/students/:id`, `GET·POST /api/teachers`, `GET·POST /api/classes`, `GET·POST /api/subjects` |
| Academics | `GET·POST /api/attendance` (GET takes `classId` and `date`), `GET·POST /api/exams`, `GET·POST /api/results`, `GET·POST /api/assignments`, `GET·POST /api/submissions`, `PUT /api/submissions/:id/grade` |
| Services | `GET /api/stats`, `GET·POST /api/books`, `GET·POST /api/borrow`, `PUT /api/borrow/:id/return`, `GET·POST /api/payments`, `PUT /api/payments/:id/pay`, `GET·POST /api/announcements`, `DELETE /api/announcements/:id`, `GET·POST /api/timetable` |
| Admin | `GET /api/admin/backup` (Super Admin) |

---

## Backups

A Super Admin can download every record as one dated JSON file with the
download button in the sidebar, next to Change password. Password hashes
are left out, so the file is safe to store, but passwords must be reset after
restoring from it. Download one regularly, for example every Friday, and
keep copies somewhere other than the computer you use every day.

---

## Before the school goes live

- [ ] Neon database connected, `AUTH_SECRET` set, `DEMO_ACCOUNTS=off`
- [ ] Written approval from the school administration for storing student
      data (Ethiopia's Personal Data Protection Proclamation No. 1321/2024)
- [ ] A pilot with one class or teacher for a few weeks
- [ ] A regular backup routine
- [ ] A named person at the school with admin access, and a plan for who
      maintains the system and holds the Vercel and GitHub accounts
