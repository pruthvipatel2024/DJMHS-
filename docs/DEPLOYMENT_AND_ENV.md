# Deployment & Environment Configuration Guide

## 1. Environment Variables

### Backend (`backend/.env` and Render Environment)
```env
NODE_ENV=production
PORT=5000

# PostgreSQL (Neon Serverless Pooler)
DATABASE_URL="postgresql://<user>:<password>@<neon-pooler-host>/neondb?sslmode=require&pgbouncer=true&connect_timeout=15&pool_timeout=30&connection_limit=10"

# JWT Secrets
JWT_ACCESS_SECRET="<random-64-char-secret>"
JWT_REFRESH_SECRET="<random-64-char-secret>"

# Parent TOTP Encryption Key (REQUIRED: exactly 64 hex chars = 32 bytes)
# Generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
TOTP_ENCRYPTION_KEY="<64-hex-characters>"

# Allowed Frontend / Website Origins (CORS)
FRONTEND_URL="https://your-erp-frontend.vercel.app"
WEBSITE_URL="https://your-school-website.vercel.app"

# Optional MongoDB Atlas (Communication Subsystem)
MONGODB_URI="mongodb+srv://<user>:<password>@<cluster>/<db>?retryWrites=true&w=majority"
```

### ERP Frontend (`frontend/.env` and Vercel)
```env
VITE_API_URL="https://your-backend-service.onrender.com/api"
```

### Public Website (`Website/.env` and Vercel)
```env
VITE_API_URL="https://your-backend-service.onrender.com/api"
```

---

## 2. Database Sync & Seeding Commands

```powershell
# Validate Prisma schema
cd backend
npx prisma validate

# Push schema changes to PostgreSQL
npx prisma db push

# Regenerate Prisma Client (stop running Node server first on Windows if EPERM occurs)
npx prisma generate

# Seed core roles (ADMIN, TEACHER), departments, standards, and permissions
npm run db:seed
```

---

## 3. Local Development

```powershell
# From repository root (d:\DJMHS)
npm run dev

# Or run Website independently
npm --prefix Website run dev
```
