# System Architecture — DJMHS ERP & Public Website

## 1. Monorepo Workspaces

- **`frontend/`** — React 18 + TypeScript + Vite + Tailwind CSS + TanStack Query ERP application (`Admin`, `Teacher`, and `Parent` portals) with English (`en`), Gujarati (`gu`), and Hindi (`hi`) localization via `i18next`.
- **`backend/`** — Node.js + Express REST API (`/api/*`, `/health`), Helmet security headers, explicit CORS origin whitelist, `no-store` API cache control, and gzip compression.
- **`Website/`** — Standalone multilingual public school website (`/en/`, `/hi/`, `/gu/` across 7 pages = 21 routes) with an offline admission inquiry retry queue (`localStorage` key `djmhs_pending_inquiries`).

*(Note: `frontend/` and `backend/` are npm workspaces managed by root `package.json` and `package-lock.json`; `Website/` manages its own `Website/package.json` and `Website/node_modules`.)*

---

## 2. Hybrid Database Architecture

### PostgreSQL (Primary — Prisma ORM in `backend/prisma/schema.prisma`)
Stores all relational institutional data with soft-delete filtering (`deletedAt: null`):
- **Identity & Access:** `Role` (`ADMIN`, `TEACHER`), `Permission`, `RolePermission`, `User`, `Session`, `AuditLog`
- **Guardian Auth:** `Parent`, `ParentSession` (independent from `User` so staff who are also parents can share the same email/phone without collision)
- **Academics & People:** `AcademicYear`, `Department`, `Standard`, `Division`, `Subject`, `Staff`, `StaffSubjectMapping`, `ClassTeacherMapping`, `Student` (no login), `StudentParentMapping`, `StudentAcademicHistory`
- **Operations:** `Timetable`, `StaffAttendance`, `StudentAttendance`, `Holiday`, `Exam`, `ExamSchedule`, `Mark`, `Result`
- **Finance & CRM:** `FeeStructure`, `FeeInstallment`, `FeePayment`, `AdmissionInquiry`, `Complaint`, `Document`, `Setting`, `SchoolProfile`, `ImportJob`

### MongoDB Atlas (Communication Subsystem — Mongoose in `backend/src/models/mongo/`)
Non-blocking communication store:
- `Announcement` — School-wide/role-targeted notices and circulars
- `Notification` — In-app notifications (including real-time Admin alerts when a website admission inquiry arrives)
- `MessageLog` — SMS, Email, and OTP dispatch audit logs

---

## 3. Security & Caching Design

- **Backend:** Express `etag` and `x-powered-by` disabled; `/api/*` sets `Cache-Control: no-store, no-cache, must-revalidate, private`, `Pragma: no-cache`, `Expires: 0`, and `Vary: Authorization, Origin`.
- **Frontend:** `queryClient` clears all in-memory cached queries (`queryClient.clear()`) on login, logout, and `401` responses. Notification polling pauses when `document.hidden === true` and stops immediately on `401`/`403`/logout.
- **Modals:** `Modal` and `ConfirmDialog` render via `ReactDOM.createPortal(..., document.body)` to avoid layout offset from `space-y-*` containers.
