# BCET Academic Automation System

> **BENGAL COLLEGE OF ENGINEERING AND TECHNOLOGY**  
> **Campus Address:** Shahid Sukumar Banerjee Sarani, Bidhan Nagar, Durgapur 713 212, West Bengal, India.  
> **System Purpose:** Centralized College Academic Management and Automation Platform.

---

## 1. Executive Summary

The **BCET Academic Automation System** is an enterprise-grade academic automation and ERP web platform tailored for the institutional operations of **Bengal College of Engineering and Technology (BCET)**.

The system connects three primary stakeholders—**Students**, **Faculty**, and **Administrators**—streamlining daily academic activities with real-time database persistence, role-based authorization barriers, automated attendance percentage tracking (with mandatory 75% threshold compliance), examination grading, coursework assignment workflows, weekly lecture scheduling, and departmental performance analytics.

---

## 2. Technology Architecture

- **Frontend:**
  - React 18 with TypeScript
  - Vite build tool & bundler
  - Tailwind CSS with custom institutional BCET color tokens
  - Lucide React iconography
  - React Router DOM v6
  - Recharts for data visualization charts (enrollment by department, attendance ratios, semester distribution)
- **Backend:**
  - Node.js & Express.js with TypeScript
  - Versioned REST API (`/api/v1`)
  - Zod request body validation & error formatting
  - Bcrypt password hashing (10 salt rounds)
  - JSON Web Tokens (JWT) authentication & RBAC middleware
  - Helmet security headers, CORS origin filtering, and Express Rate Limiting
- **Database & Persistence:**
  - **Prisma ORM** with relational schema modeling
  - **Default Development Engine:** SQLite persistent database file (`backend/prisma/dev.db`) ensuring 100% zero-configuration out-of-the-box local execution with real relational foreign keys and ACID transactions.
  - **Production PostgreSQL Engine:** PostgreSQL schema provided at `backend/prisma/schema.postgresql.prisma` with accompanying `docker-compose.yml`.
- **Quality Assurance & Testing:**
  - Vitest test suite covering critical business logic calculations, RBAC security barriers, authentication flows, and API endpoints.

---

## 3. Brand Identity & Visual Theme

- **Primary Navy:** `#142B4A` (`bg-bcet-navy`)
- **Secondary Blue:** `#2457A7` (`bg-bcet-blue`)
- **Accent Cyan:** `#21B8C7` (`text-bcet-cyan`)
- **Background Slate:** `#F5F7FB` (`bg-bcet-bg`)
- **Surface White:** `#FFFFFF` (`bg-white`)
- **Typography:** Inter (modern geometric sans-serif)

---

## 4. Pre-Configured Demonstration Accounts

The database comes pre-seeded with realistic institutional demo records. You can log in immediately using the credentials below or click the **Quick-Fill Demo** buttons on the Login page:

| Role | Name / Title | Institutional Email | Password | Department |
| :--- | :--- | :--- | :--- | :--- |
| **ADMIN** | System Administrator | `admin@bcet.edu.in` | `Admin@123` | Institutional Administration |
| **FACULTY** | Dr. Subhash Dey (HOD & Assoc. Prof.) | `subhash.dey@bcet.edu.in` | `Faculty@123` | Computer Science & Engineering |
| **FACULTY** | Prof. Ananya Sen (Asst. Prof.) | `ananya.sen@bcet.edu.in` | `Faculty@123` | Computer Science & Engineering |
| **FACULTY** | Dr. Rajesh Sharma (Professor) | `rajesh.sharma@bcet.edu.in` | `Faculty@123` | Electronics & Communication |
| **STUDENT** | Rahul Verma (Roll: 10101, 89% Attendance) | `rahul.verma@bcet.edu.in` | `Student@123` | CSE • Semester 5 • Section A |
| **STUDENT** | Priya Mukherjee (Roll: 10102, 71% Attendance) | `priya.mukherjee@bcet.edu.in` | `Student@123` | CSE • Semester 5 • Section A |
| **STUDENT** | Amit Das (Roll: 10103, 57% Attendance) | `amit.das@bcet.edu.in` | `Student@123` | CSE • Semester 5 • Section A |

*Note: All demonstration records are simulated for development validation and clearly identified as DEMO DATA.*

---

## 5. Core Application Modules

### 5.1. Authentication & Security
- Secure token authentication via `Authorization: Bearer <token>`
- Strict Role-Based Access Control (`ADMIN`, `FACULTY`, `STUDENT`)
- Rate limiting on authentication routes (100 req / 15 min)
- Safe password recovery workflow without account existence leakage
- Complete institutional audit logging for logins, marks submission, and records creation

### 5.2. Admin Dashboard (`/admin/dashboard`)
1. **Executive Overview:** 6 real-time metric cards (Students, Faculty, Departments, Active Subjects, Conducted Sessions, College-wide Attendance Average), Recharts visual analytics, and live audit feed.
2. **Student Directory:** Searchable, filterable by department and semester, Add Student modal, and one-click CSV export.
3. **Faculty Directory:** Instructor designations, subject assignments, and workload breakdown.
4. **Departments & Courses:** Department management (CSE, IT, ECE, ME, CE, EE) and course credit configurations.
5. **Academic Sessions:** Multi-year academic session lifecycle with active session flags.
6. **Attendance Audit Reports:** Class-wide verification with downloadable CSV reports.
7. **Official Notice Board:** High-priority circular announcements with instant notifications.

### 5.3. Faculty Dashboard (`/faculty/dashboard`)
1. **Instructional Overview:** Scoped specifically to classes and subjects assigned to the logged-in professor.
2. **8-Step Attendance Workflow:**
   - Select assigned class (e.g., `CSE-A`) and course (e.g., `CS501: DBMS`).
   - Pick lecture date and time slot.
   - Load student roll list with one-click **"Mark All Present"** toggle.
   - Interactive Present/Absent toggles with live present and absent counters.
   - Confirmation dialog preventing duplicate attendance records for the same class and time slot.
   - Authorized correction workflow.
3. **Coursework & Assignments:** Create assignments, define due dates and maximum marks, review student text/code solutions, and award grades with written feedback.
4. **Examination Marks Entry:** Score evaluation with automatic validation ensuring marks never exceed maximum permitted scores or drop below zero.
5. **Study Materials Distribution:** Upload and share lecture notes, PDF files, and reference documentation.

### 5.4. Student Dashboard (`/student/dashboard`)
1. **Personal Academic Overview:** Personalized welcome banner, roll number, section, upcoming assignments, and real-time attendance compliance badge.
2. **Attendance Tracker:**
   - Color-coded compliance progress bars:
     - 🟢 **Green (>= 75.0%):** Examination Eligible
     - 🟡 **Amber (65.0% – 74.9%):** Condonation Review Required
     - 🔴 **Red (< 65.0%):** Debarred Warning
   - Exact mathematical formula: `(Classes Attended / Classes Conducted) × 100`
   - Complete lecture history log with instructor name, date, time, and topic.
3. **Examination Results & Digital Scorecard:**
   - Official published marks, subject credits, letter grades (`O`, `E`, `A`, `B`, `C`, `D`, `F`), and grade points.
   - Print-optimized digital scorecard formatted with BCET institutional header and watermark.
4. **Coursework Submission:** Review active tasks, urgency badges (Active, Due Soon, Overdue, Submitted, Reviewed), submit solution text and repository links, and read instructor comments.
5. **Class Timetable:** Interactive Monday-to-Saturday routine with automatic highlighting for the current day.
6. **In-App Notifications:** Real-time bell drawer for assignment grading alerts, result publication notices, and attendance warnings.

---

## 6. Installation & Local Development Setup

### Prerequisites
- Node.js (version 20 LTS or higher recommended)
- npm (version 10 or higher)

### Step 1: Clone or Navigate to the Workspace
```powershell
cd C:\Users\bishn\.gemini\antigravity\scratch\bcet-academic-system
```

### Step 2: Configure Environment Variables
Copy `.env.example` to `backend/.env`:
```powershell
cp .env.example backend/.env
```

### Step 3: Install Dependencies
```powershell
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Step 4: Initialize Relational Database & Seed Demo Data
```powershell
cd ../backend

# Generate Prisma Client & Sync Database
npx prisma generate
npx prisma db push

# Seed Realistic BCET Institutional Data
npx tsx prisma/seed.ts
```

### Step 5: Run Automated Tests
```powershell
npm test
```
*Executes all 26 unit and API integration tests with Vitest.*

### Step 6: Start the Development Servers

**Option A — Running Both Frontend and Backend in Dev Mode:**
- Terminal 1 (Backend API on `http://localhost:5000`):
  ```powershell
  cd backend
  npm run dev
  ```
- Terminal 2 (Frontend with Vite HMR on `http://localhost:5173`):
  ```powershell
  cd frontend
  npm run dev
  ```

**Option B — Unified Production Mode:**
Build both packages and start Express (which serves both the REST API and the bundled frontend from `http://localhost:5000`):
```powershell
# From root directory:
npm run build
npm start
```
Open **`http://localhost:5000`** in any web browser.

---

## 7. PostgreSQL Setup (Optional Production Database)

If you wish to switch from the default persistent SQLite to PostgreSQL:

1. **Start PostgreSQL via Docker Compose:**
   ```powershell
   docker compose up -d
   ```
2. **Update Database Connection in `backend/.env`:**
   ```env
   DATABASE_URL="postgresql://bcet_user:bcet_secure_password@localhost:5432/bcet_academic_db?schema=public"
   ```
3. **Switch to PostgreSQL Schema:**
   Copy `backend/prisma/schema.postgresql.prisma` to `backend/prisma/schema.prisma`.
4. **Push Schema and Re-seed:**
   ```powershell
   npx prisma generate
   npx prisma db push
   npx tsx prisma/seed.ts
   ```

---

## 8. REST API Documentation

The backend provides a live OpenAPI specification at:
**`GET /api/v1/docs`**

Health check endpoint:
**`GET /api/v1/health`**

### Summary of REST Endpoints:
- **Authentication:** `POST /api/v1/auth/login`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`, `POST /api/v1/auth/forgot-password`, `POST /api/v1/auth/reset-password`, `POST /api/v1/auth/change-password`
- **Students:** `GET /api/v1/students`, `POST /api/v1/students`, `GET /api/v1/students/:id`, `PATCH /api/v1/students/:id`, `GET /api/v1/students/export/csv`
- **Faculty:** `GET /api/v1/faculty`, `POST /api/v1/faculty`, `GET /api/v1/faculty/:id`, `PATCH /api/v1/faculty/:id`, `POST /api/v1/faculty/assign`, `DELETE /api/v1/faculty/assign/:id`
- **Departments & Courses:** `GET /api/v1/departments`, `POST /api/v1/departments`, `GET /api/v1/subjects`, `POST /api/v1/subjects`
- **Sessions & Classes:** `GET /api/v1/sessions`, `POST /api/v1/sessions`, `PATCH /api/v1/sessions/:id/activate`, `GET /api/v1/classes`, `POST /api/v1/classes`, `GET /api/v1/classes/semesters`
- **Attendance:** `POST /api/v1/attendance/sessions`, `GET /api/v1/attendance/sessions`, `GET /api/v1/attendance/sessions/:id`, `PUT /api/v1/attendance/sessions/:id`, `GET /api/v1/attendance/student/:studentId`
- **Assignments:** `GET /api/v1/assignments`, `POST /api/v1/assignments`, `POST /api/v1/assignments/:id/submit`, `GET /api/v1/assignments/:id/submissions`, `POST /api/v1/assignments/submissions/:id/grade`
- **Examinations & Results:** `GET /api/v1/examinations`, `POST /api/v1/examinations`, `POST /api/v1/examinations/marks`, `PATCH /api/v1/examinations/:id/publish`, `GET /api/v1/examinations/results/:studentId`
- **Materials & Timetable:** `GET /api/v1/materials`, `POST /api/v1/materials`, `GET /api/v1/timetable`, `POST /api/v1/timetable`
- **Notices & Notifications:** `GET /api/v1/notices`, `POST /api/v1/notices`, `GET /api/v1/notifications`, `PATCH /api/v1/notifications/:id/read`
- **Reports & Auditing:** `GET /api/v1/reports/admin/stats`, `GET /api/v1/reports/faculty/stats`, `GET /api/v1/reports/attendance/csv`, `GET /api/v1/audit`

---

## 9. Institutional Contact & Attribution

**BENGAL COLLEGE OF ENGINEERING AND TECHNOLOGY**  
Shahid Sukumar Banerjee Sarani, Bidhan Nagar, Durgapur 713 212, West Bengal, India.  
*Support Email:* support@bcet.edu.in  
*Campus EPABX:* +91 (0343) 2533180 / 81

---

## 10. Pushing to GitHub

1. Initialize Git (if not already initialized) and stage all tracked files (`.gitignore` automatically excludes `node_modules/`, `.env`, `dist/`, and `dev.db`):
   ```powershell
   git init
   git add .
   git commit -m "Initial commit: BCET Academic Automation System"
   ```
2. Connect your GitHub repository and push:
   ```powershell
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo-name>.git
   git push -u origin main
   ```

---

## 11. Deploying to Vercel

This repository includes `vercel.json` and `api/[...path].js` for deploying the React frontend and Express REST API together on Vercel.

1. **Provision a PostgreSQL Database** (e.g., Neon, Supabase, or Vercel Postgres) — SQLite (`file:./dev.db`) cannot persist on Vercel's serverless filesystem.
2. **Set Environment Variables in Vercel Project Settings:**
   - `DATABASE_URL` = your PostgreSQL connection string (`postgresql://...`)
   - `JWT_SECRET` = a strong random 256-bit secret
   - `NODE_ENV` = `production`
3. **Push Schema & Seed Your Cloud Database (one-time from local terminal):**
   ```powershell
   cd backend
   $env:DATABASE_URL="postgresql://..."
   npm run db:push
   npm run db:seed
   ```
4. **Deploy:** Vercel will automatically install `backend` and `frontend` dependencies, prepare Prisma (switching to PostgreSQL when `DATABASE_URL` starts with `postgres`), and build both apps via `vercel.json`.
