# Shree Dhaneshkumar Jasvantlal Maheta High School — Enterprise ERP System

![SDJM High School Est. 1959](https://img.shields.io/badge/SDJM_High_School-Est._1959-1E40AF?style=for-the-badge&labelColor=F59E0B)
![Enterprise SaaS ERP](https://img.shields.io/badge/Enterprise_SaaS-Production_Ready-1E40AF?style=for-the-badge)
![PostgreSQL & Prisma](https://img.shields.io/badge/Database-PostgreSQL_|_Prisma-336791?style=for-the-badge)
![React & Tailwind](https://img.shields.io/badge/Frontend-React_|_Tailwind_CSS-38B2AC?style=for-the-badge)

## 0. Executive Institutional Overview

**Shree Dhaneshkumar Jasvantlal Maheta High School**, established in 1959 in Bhavnagar, Gujarat, India, is a distinguished educational institution. This software repository encompasses its cloud-native, enterprise-grade **School Enterprise Resource Planning (ERP) platform**. 

Engineered with modern SaaS product principles, the system brings together academic administration, financial management, examination evaluation, attendance tracking, and home-school messaging into a multi-role web platform supporting **Administrators (Principal), Teachers, and Parents** (with a companion multilingual public school website in `Website/`).

---

## 1. Monorepo Architecture

The codebase is organized as a professional modular workspace monorepo:

```
d:/DJMHS/
├── frontend/             # React (Vite) ERP Single Page Application with Tailwind CSS
│   ├── src/
│   │   ├── components/   # Reusable UI Design System primitives (DataTable, Forms, Portal Modals)
│   │   ├── features/     # Feature modules (auth, dashboard, staff, students, exams, etc.)
│   │   ├── services/     # Axios API client, TanStack Query connectors
│   │   └── types/        # Comprehensive TypeScript schemas & domain type definitions
│   └── package.json
├── Website/              # Multilingual public school website (/en/, /hi/, /gu/) with offline inquiry queue
├── backend/              # Node.js + Express REST API Server
│   ├── src/
│   │   ├── controllers/  # Route handler logic per feature module
│   │   ├── middleware/   # Separate Staff (JWT+Session) & Parent (TOTP+ParentSession) auth, RBAC, Rate Limiting
│   │   ├── models/mongo/ # Mongoose models (Announcement, Notification, MessageLog)
│   │   ├── services/     # Core logic, PDF generator, Excel/OCR bulk importer, Notifications
│   │   └── app.js        # Express configuration, Helmet/CORS whitelist, and API router mount point
│   ├── prisma/           # PostgreSQL normalized schema (schema.prisma) and seeding scripts
│   └── package.json
├── docs/                 # Operational manuals and PRD specifications
├── uploads/              # Object file storage directory for documents and avatars
└── package.json          # Monorepo concurrent execution script configuration
```

---

## 2. Technology Stack & Design Philosophy

### Core Technologies
- **Frontend Engine:** React.js powered by Vite, TypeScript, and TanStack Query for optimal server state synchronization.
- **Styling & Aesthetics:** Vanilla & Tailwind CSS implementing the bespoke **Royal Blue (`#1D4ED8`) & Golden Yellow (`#F59E0B`)** institutional design system with crisp Inter typography and soft-shadow `rounded-2xl` structural geometry.
- **Form Architecture:** React Hook Form accompanied by runtime Zod validation and automatic draft persistence.
- **Backend API Engine:** Node.js & Express.js with structured error boundaries and enterprise REST patterns.
- **Security Suite:** Separate **Staff/Admin** (`User` + `Session`, bcrypt password + JWT `actorType: 'STAFF'`) and **Parent** (`Parent` + `ParentSession`, passwordless TOTP Authenticator + recovery codes + JWT `actorType: 'PARENT'`) authentication, 5-strike automatic lockouts, Helmet headers, explicit CORS origin whitelist, `no-store` API cache headers, and granular RBAC (`Role` / `Permission`).
- **Database Layer:** Hybrid PostgreSQL (via Prisma ORM with soft deletion `deletedAt`) for core academic/ERP/auth records + MongoDB Atlas (via Mongoose) for `Announcement`, `Notification`, and `MessageLog`.
- **Reporting & Imports:** PDFKit for formal receipts, bonafide/leaving certificates & report cards; ExcelJS & Tesseract OCR for bulk spreadsheet/image import and export.

---

## 3. Supported Institutional Modules

1. **Authentication & Identity Security** — Admin/Teacher password login (`User` + `Session`), passwordless Parent TOTP Authenticator login with 8 single-use recovery codes (`Parent` + `ParentSession`), Admin one-time QR/link onboarding & reset, concurrent session management, and enforced 1st-login password change for staff.
2. **Role-Based Dashboards** — Personalized real-time KPI aggregations for Administrators, Teachers, and Parents (with integrated multi-sibling switcher).
3. **Staff & Faculty Management** — Lifecycle records, departments, automated SMS/Email account provisioning, and Excel bulk partial-success importing.
4. **Student Lifecycle & Promotion Engine** — Admission processing, immutable General Register (GR) numbering, annual roll sequencing, document storage, and end-of-year batch promotions.
5. **Attendance Operations** — Daily period grid sheets with automated absence parent SMS alerts and aggregate leave tracking.
6. **Examination & Assessment Evaluation** — Exam calendars, rapid grade calculation matrices, configurable grade scales, and downloadable academic transcripts.
7. **Timetable Matrix Scheduler** — Conflict-free period planning and classroom schedule publishing.
8. **Fee Collection & Ledger Management** — Standard-specific fee installments, payment receipts generation, and delinquent account reporting.
9. **Communication & Admissions CRM** — Inquiry lead pipeline with instant conversion to student enrollment; ticketing helpdesk with SLAs; targeted institutional broadcasts with read verification.

---

## 4. Development & Quick Start Instructions

### Prerequisites
- **Node.js:** v18.x or above
- **PostgreSQL:** v14.x or above (running locally or accessible via remote network string)

### Installation & Execution
```bash
# 1. Install dependencies across root, frontend, and backend workspaces
npm install

# 2. Configure environment variables in backend/.env
# Required: DATABASE_URL, JWT_ACCESS_SECRET, JWT_REFRESH_SECRET, TOTP_ENCRYPTION_KEY (64 hex chars), FRONTEND_URL, MONGODB_URI (optional)

# 3. Synchronize Prisma Schema with PostgreSQL database & seed institutional records
cd backend
npx prisma db push
npx prisma generate
npm run db:seed

# 4. Launch concurrent frontend dev server (Vite - Port 5173) and API server (Express - Port 5000)
cd ..
npm run dev
```

---

## 5. Proprietary Notice
This software is developed exclusively for **Shree Dhaneshkumar Jasvantlal Maheta High School, Bhavnagar**. All institutional logos, structural rules, and database schema configurations are confidential.
