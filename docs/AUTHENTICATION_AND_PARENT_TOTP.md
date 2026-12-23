# Authentication & Parent Authenticator Handbook

## 1. Role Separation

The DJMHS ERP strictly separates authentication by role:

| Role | Login Method | Database Tables | Portal Route |
|---|---|---|---|
| **Admin (Principal)** | Identifier + Password | `User` + `Session` (`actorType: 'STAFF'`) | `/admin/*` |
| **Teacher (Faculty)** | Identifier + Password | `User` + `Session` (`actorType: 'STAFF'`) | `/teacher/*` |
| **Parent (Guardian)** | Registered Phone/Email + 6-digit TOTP (or Recovery Code) | `Parent` + `ParentSession` (`actorType: 'PARENT'`) | `/portal/*` |
| **Student** | *No portal login* | `Student` (linked via `StudentParentMapping`) | — |

---

## 2. Parent Passwordless TOTP Authenticator Flow

### A. Admin Office Onboarding / Reset (Anytime)
1. Sign in as **Admin (Principal)** at `/login` (**Admin / Teacher** tab).
2. Go to **Students** (`/admin/students`) and open the student's **Student Profile** (`/admin/students/:id`).
3. Open the **Guardian & Sibling Connections** tab.
4. Click **Generate / Reset Authenticator** on the guardian's card (`POST /api/auth/parent-totp/admin/setup-link`).
5. A modal displays:
   - A scannable **QR code** (for instant scanning in the school office)
   - A copyable **15-minute one-time setup link** (`/parent/setup-authenticator?token=...`)
   - A **Copy WhatsApp / SMS Message** button

> Resetting/generating a new link does **not** disable the parent's existing Authenticator until they actually verify the new 6-digit code in `/setup/confirm`.

### B. Parent First-Time Setup (`/parent/setup-authenticator`)
1. Parent opens the 15-minute link on their phone.
2. Scans the QR code (or copies the manual key) into **Google Authenticator**, **Microsoft Authenticator**, or **Authy**.
3. Enters the 6-digit code to activate (`POST /api/auth/parent-totp/setup/confirm`).
4. Saves or prints/downloads the **8 single-use recovery codes** (`XXXX-XXXX`), shown once.

### C. Parent Sign-In (`/login` → Parent Tab)
- Enter **Registered Mobile or Email** and the **6-digit Authenticator Code** (or toggle to enter a single-use **Recovery Code**).
- Security protections: 5 failed attempts trigger a 5-minute lockout; 30-second time-step replay protection (`totpLastUsedStep`) prevents code reuse; rate-limited to 10 requests per 5 minutes per IP.
