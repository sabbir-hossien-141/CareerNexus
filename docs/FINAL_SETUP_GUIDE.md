# CareerNexus — Final Setup & Local Execution Guide

**Document Version:** 1.0.0  
**Target Environments:** Windows 10/11 (PowerShell), macOS, Linux  

---

## 1. System Prerequisites

| Software | Minimum Version | Purpose | Download |
|---|---|---|---|
| **Node.js** | `v20.x` LTS (`v20.11+` / `v22.x`) | Frontend build & Backend Express runtime | [nodejs.org](https://nodejs.org/) |
| **npm** | `v10.x+` | Package & script management | Bundled with Node.js |
| **PostgreSQL** | `v14.x` – `v17.x` | Primary relational database | [postgresql.org/download/windows](https://www.postgresql.org/download/windows/) |
| **Git** | `v2.40+` | Version control | [git-scm.com](https://git-scm.com/) |

Verify your prerequisites in Windows PowerShell:
```powershell
node -v
npm -v
psql --version
```

---

## 2. Repository Setup & Dependency Installation

```powershell
# 1. Clone the repository and enter the workspace
git clone <your-repository-url>
Set-Location CareerNexus

# 2. Install all workspace dependencies (React, Vite, Express, Prisma, PDFKit, Gemini SDK)
npm install
```

---

## 3. Environment Configuration

CareerNexus provides three environment templates:
- `.env.example` — Unified template at repository root (recommended for local runs).
- `frontend/.env.example` — Client-only `VITE_*` configuration reference.
- `backend/.env.example` — Express API, PostgreSQL, JWT, Gemini, Payment, and PDF configuration reference.

### Create `.env` in Windows PowerShell
```powershell
Copy-Item .env.example .env
```

*(Optional)* If running separated frontend and backend configurations:
```powershell
Copy-Item backend\.env.example backend\.env
```

### Complete Environment Variable Reference

| Variable | Scope | Default / Placeholder | Description |
|---|---|---|---|
| `VITE_API_URL` | Frontend | `/api` | Base URL for Axios/fetch API calls. Use `/api` with Vite integrated proxy or `http://localhost:5000/api` for split servers. |
| `VITE_APP_NAME` | Frontend | `CareerNexus` | Application display name. |
| `VITE_APP_ENV` | Frontend | `development` | Active frontend environment badge (`development` \| `demo` \| `production`). |
| `BACKEND_PORT` | Backend | `5000` | Standalone backend Express listening port (`npm run dev:backend`). |
| `PORT` | Backend | `5000` | Standard PaaS port fallback used when `BACKEND_PORT` is unset. |
| `NODE_ENV` | Backend | `development` | Runtime mode (`development` \| `production` \| `test`). |
| `DATABASE_URL` | Backend / Prisma | `postgresql://postgres:CHANGE_ME_POSTGRES_PASSWORD@localhost:5432/careernexus?schema=public` | PostgreSQL connection URI used by Prisma Client & Prisma CLI. |
| `JWT_SECRET` | Backend | `CHANGE_ME_REPLACE_WITH_LONG_RANDOM_JWT_SECRET` | HMAC signing secret for JWT tokens. Generate with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. |
| `JWT_EXPIRES_IN` | Backend | `7d` | JWT access token lifetime. |
| `CORS_ORIGIN` | Backend | `http://localhost:3000,http://localhost:5173` | Comma-separated list of allowed frontend origins. |
| `GEMINI_API_KEY` | Backend | `""` | Google Gemini API key (`@google/genai`). Leave empty to run deterministic AI Demo Mode. |
| `GEMINI_MODEL` | Backend | `gemini-3.8-flash` | Gemini model alias for career chat, CV critique, skill-gap & roadmap generation. |
| `PAYMENT_GATEWAY_URL` | Backend | `https://sandbox.nexuspay.io/api` | Sandbox/live payment gateway endpoint. |
| `PAYMENT_SECRET_KEY` | Backend | `CHANGE_ME_PAYMENT_WEBHOOK_HMAC_SECRET` | HMAC-SHA256 webhook verification secret for payment callbacks. |
| `PAYMENT_CURRENCY` | Backend | `USD` | Default course checkout currency. |
| `PDF_STORAGE_MODE` | Backend | `memory-stream` | PDF generation mode (`memory-stream` streams `%PDF-` buffers directly to HTTP response). |
| `MAX_CV_PDF_SIZE_MB` | Backend | `5` | Maximum generated CV PDF payload threshold. |

---

## 4. Clean PostgreSQL Installation & Initialization (Windows PowerShell)

1. **Install PostgreSQL on Windows:**
   - Run the PostgreSQL Windows installer, keep default port `5432`, and note the `postgres` superuser password you enter.
   - Ensure PostgreSQL binaries are added to `PATH` (typically `C:\Program Files\PostgreSQL\16\bin`).

2. **Start & Verify PostgreSQL Service:**
   ```powershell
   Get-Service -Name postgresql*
   ```
   *(If stopped, start it from an elevated PowerShell prompt: `Start-Service postgresql-x64-16`)*

3. **Create the `careernexus` Database:**
   ```powershell
   psql -U postgres -h localhost -c "CREATE DATABASE careernexus;"
   ```

4. **Update `DATABASE_URL` inside `.env`:**
   ```env
   DATABASE_URL="postgresql://postgres:YOUR_POSTGRES_PASSWORD@localhost:5432/careernexus?schema=public"
   ```

5. **Validate Schema, Generate Prisma Client & Apply Migrations:**
   ```powershell
   npm run db:validate
   npm run db:generate
   npm run db:migrate -- --name initial_schema
   ```
   *(Alternative quick sync without creating a `migrations/` directory: `npm run db:push`)*

6. **Seed Initial Database Data (Idempotent):**
   ```powershell
   npm run db:seed
   ```
   Seeds 10 foundational skills, 4 core persona accounts (`STUDENT`, `COMPANY`, `ADMIN`, `OWNER`), 3 courses, and 2 sample job vacancies.

7. **Verify Connection & Inspect Tables:**
   ```powershell
   # Optional visual DB browser:
   npm run db:studio
   ```

---

## 5. Local Execution Modes

### Mode 1: Integrated Full-Stack Server (Single Terminal)
Vite serves the React UI on port `3000` and mounts the Express `/api` middleware directly:
```powershell
npm run dev
```
- UI: `http://localhost:3000`
- Health Check: `http://localhost:3000/api/health`

### Mode 2: Decoupled Frontend + Backend Servers (Two PowerShell Windows)
In `.env`, set `VITE_API_URL="http://localhost:5000/api"`:

- **Window 1 — Backend API (`http://localhost:5000`):**
  ```powershell
  npm run dev:backend
  ```
- **Window 2 — Frontend Client (`http://localhost:3000`):**
  ```powershell
  npm run dev:frontend
  ```

---

## 6. Verification Walkthrough Checklist

1. **Health Check (`GET /api/health`):** Confirm HTTP `200 OK` and check `database.status` (`"connected"` with PostgreSQL running, or `"offline_fallback"` when PostgreSQL is stopped).
2. **Authentication & Session Recovery:** Sign in with `student@careernexus.edu` / `password123` (or switch roles via top Navbar).
3. **Profile & CV PDF Export:** Open **UI-02 Self Development** -> edit skills/education -> open **UI-03 CV Builder** -> reorder sections -> click **Export PDF** -> verify readable A4 PDF download.
4. **Courses & Sandbox Payment:** Open **Learning & Courses** -> enroll in free course -> initiate checkout on a paid course -> test `FAILED` (remains locked) and `SUCCESS` (unlocks lessons).
5. **AI Career Assistant:** Open **AI Career Bot** -> verify chat response, CV analysis, skill-gap benchmark, and 6-month roadmap (runs in Gemini mode when `GEMINI_API_KEY` is configured or deterministic demo mode otherwise).
6. **Job Search, Bookmarking & Application:** Switch to **Job Seeker** workspace -> filter jobs -> bookmark -> submit application -> track timeline under **My Applications**.
7. **Company / Admin / Owner:** Switch roles via top Navbar -> create/publish a job (`COMPANY`), review applicants, verify audit logs (`ADMIN`), and check executive reports (`OWNER`).

---

## 7. Automated Build & Test Commands

```powershell
npm run lint     # TypeScript check (tsc --noEmit)
npm run build    # Production Vite bundle -> dist/
npm test         # Execute all 129 automated backend & frontend tests
```

---

## 8. Common Windows Troubleshooting

- **`Environment variable not found: DATABASE_URL` when running `npm run db:validate`:** Ensure `.env` exists in the project root (`Copy-Item .env.example .env`) before invoking Prisma CLI commands.
- **Port `3000` or `5000` already in use:**
  ```powershell
  Get-NetTCPConnection -LocalPort 3000,5000 | Select-Object LocalPort, OwningProcess
  Stop-Process -Id <PID> -Force
  ```
- **PostgreSQL `P1001` connection refused:** Start the Windows `postgresql-x64-*` service or confirm port `5432` and credentials in `.env`. Without PostgreSQL running, the API server starts cleanly in offline fallback mode.
- **PowerShell script execution policy error for `npm`:** Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once in PowerShell.
