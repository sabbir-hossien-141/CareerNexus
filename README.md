# CareerNexus — AI Career Development, Learning & Recruitment Platform

CareerNexus is a full-stack career development, dynamic CV compilation, course learning, AI career advisory, and recruitment web platform built for the **SE 331 Software Engineering Design Capstone**.

It unifies academic growth, portfolio engineering, skill-gap guidance, course monetization, and employer hiring pipelines across **five distinct platform roles**: **Job Seeker / Student**, **Company / Recruiter**, **Platform Administrator**, **Platform Owner**, and **External Payment Gateway (Sandbox)**.

---

## Key Features

### 1. Job Seeker / Student Workspace
- **Profile & Portfolio Builder:** CRUD management for personal details, education history, categorized technical/soft skills, portfolio projects, certifications, and career goals (`FR-04` to `FR-08`).
- **Deterministic Profile Completeness Engine:** 100-point weighted scoring across 6 sections with actionable gap recommendations (`NFR-14`).
- **Dynamic CV Builder & A4 PDF Export:** Live side-by-side preview, custom section selection & ordering, theme switching (`Modern`, `Classic`, `Compact`), and server-side `%PDF-` binary generation via PDFKit (`FR-09` to `FR-11`).
- **AI Career Assistant & Fallback Engine:** Modular Gemini integration (`@google/genai`) with deterministic offline simulation fallback for Career Chat, CV Critique, Skill-Gap Analysis, and Learning Roadmaps (`FR-16` to `FR-19`, `NFR-09`).
- **Learning & Sandbox Course Payments:** Catalog filtering, free course enrollment, progress tracking, paid lesson gating (`403 COURSE_LOCKED`), and NexusPay demo checkout handling `SUCCESS`, `FAILED`, `PENDING`, and `CANCELLED` states with idempotent callbacks (`FR-12` to `FR-15`, `NFR-10`).
- **Job Search, Deterministic Matching & Application Tracking:** Multi-filter search, reproducible match scoring (skills, role overlap, academic alignment, location), bookmarks, one-click CV snapshot applications with duplicate prevention (`409 Conflict`), and status history tracking (`FR-20` to `FR-22`).

### 2. Company / Recruiter Workspace
- **Company Profile & Verification Status:** Create and update corporate profiles (`FR-23`).
- **Vacancy Lifecycle Management:** Create, edit, publish, close, and delete job postings with required skill weights and deadlines (`FR-23`).
- **Applicant Pipeline & Cross-Company Isolation:** Review applicants strictly for company-owned jobs, inspect frozen CV snapshots, and advance candidates (`SUBMITTED` -> `UNDER_REVIEW` -> `SHORTLISTED` -> `SELECTED` / `REJECTED`) with audit history and server-side ownership enforcement (`FR-24`, `NFR-12`).

### 3. Platform Administrator & Owner Governance
- **Admin Moderation Panel:** Manage user statuses/roles, verify companies, moderate job listings, manage courses, edit platform content policies, configure AI settings, and inspect security audit logs (`FR-25`).
- **Owner Executive Oversight:** Platform-wide user, company, job, course, and payment reports; create, configure permissions for, suspend, and remove Admin accounts; enforce Owner-only guardrails (`FR-25`, `NFR-15`).

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4, Axios, Lucide Icons, Motion |
| **Backend** | Node.js (v20+), Express 4.21, REST API, Rate Limiting, Security Headers, PDFKit |
| **Database & ORM** | PostgreSQL 14+, Prisma ORM v6 (21 normalized 3NF models + offline resilient fallback) |
| **Auth & Security** | JWT (`jsonwebtoken`), `bcryptjs` (10 salt rounds), RBAC middleware, JWT revocation on logout, XSS/URL sanitization |
| **AI Integration** | Google GenAI SDK (`@google/genai`, `gemini-3.8-flash`) with deterministic fallback service |
| **Testing** | Node built-in test runner (`node:test`) via `tsx --test`, Playwright CLI E2E verification |

---

## Architecture Overview

```text
CareerNexus/
├── src/                         # React 19 Frontend (Vite root)
│   ├── components/              # Shared UI, Sidebar, Navbar, Modals, ProfileStrength
│   ├── context/                 # AppContext (role state, auto JWT expiry recovery, profile sync)
│   ├── data/                    # Initial demo seed data for offline resilience
│   ├── pages/                   # Role workspaces (auth/, student/, company/, admin/, owner/)
│   ├── services/                # Axios client + domain API wrappers
│   └── utils/                   # Profile completeness math + frontend integration tests
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma        # 21-table PostgreSQL schema (enums, constraints, indexes)
│   │   └── seed.ts              # Idempotent database seed (4 roles, skills, courses, jobs)
│   └── src/
│       ├── config/              # Environment loader (.env + backend/.env) & Prisma DB probe
│       ├── controllers/         # HTTP request handlers (auth, profile, cv, course, ai, job, company, admin, owner)
│       ├── middleware/          # JWT auth/revocation, RBAC, CORS, security headers, rate limiters, error handler
│       ├── routes/              # Modular Express routers mounted under /api/*
│       ├── services/            # Business logic, deterministic matching, AI orchestrator, NexusPay demo gateway
│       ├── utils/               # PDFKit exporter, bcrypt, JWT, XSS/URL sanitizer
│       ├── validators/          # Payload validation & sanitization
│       ├── tests/               # Backend unit, security & live HTTP integration tests
│       ├── app.ts               # Express application export (shared by Vite middleware & standalone server)
│       └── server.ts            # Standalone Node HTTP entry point (port 5000 / ENV.PORT)
├── frontend/.env.example        # Client Vite environment template
├── backend/.env.example         # Backend environment template
├── .env.example                 # Unified root environment template
└── docs/                        # Architecture, DB design, API spec, QA, Setup, Deployment & Final reports
```

---

## Prerequisites & Windows Installation (PowerShell)

### Prerequisites
- **Node.js** `v20.x` LTS or newer ([nodejs.org](https://nodejs.org/))
- **npm** `v10.x+` (bundled with Node.js)
- **PostgreSQL** `v14+` ([postgresql.org/download/windows](https://www.postgresql.org/download/windows/)) — *Optional for quick demo evaluation: CareerNexus automatically activates its resilient in-memory fallback repositories if PostgreSQL is offline, though full persistence requires PostgreSQL.*

### Step 1: Clone & Install Dependencies (Windows PowerShell)
```powershell
git clone <your-repository-url>
Set-Location CareerNexus
node -v
npm install
```

### Step 2: Environment Configuration (PowerShell)
Copy the unified root template (and/or `backend/.env.example`):
```powershell
Copy-Item .env.example .env
```
Update `.env` with your local PostgreSQL password and a strong `JWT_SECRET`:
```env
VITE_API_URL="/api"
BACKEND_PORT=5000
PORT=5000
NODE_ENV="development"
DATABASE_URL="postgresql://postgres:YOUR_LOCAL_PASSWORD@localhost:5432/careernexus?schema=public"
JWT_SECRET="replace_with_a_64_character_random_secret"
JWT_EXPIRES_IN="7d"
CORS_ORIGIN="http://localhost:3000,http://localhost:5173"
GEMINI_API_KEY=""
PAYMENT_GATEWAY_URL="https://sandbox.nexuspay.io/api"
PAYMENT_SECRET_KEY="replace_with_sandbox_hmac_secret"
PDF_STORAGE_MODE="memory-stream"
```
*Note: Never commit `.env`, `frontend/.env`, or `backend/.env` to source control. `.gitignore` excludes all `.env` files while keeping `*.env.example` templates.*

---

## Database Setup (PostgreSQL + Prisma)

1. **Create the PostgreSQL database (PowerShell / `psql`):**
   ```powershell
   psql -U postgres -c "CREATE DATABASE careernexus;"
   ```
2. **Validate Prisma schema & generate Prisma Client:**
   ```powershell
   npm run db:validate
   npm run db:generate
   ```
3. **Run database migrations (or push schema for fresh dev databases):**
   ```powershell
   npm run db:migrate -- --name init
   # Or without creating migration history folders:
   npm run db:push
   ```
4. **Seed initial roles, skills taxonomy, courses, and sample jobs (idempotent):**
   ```powershell
   npm run db:seed
   ```
5. **Verify database connectivity:** Start the backend and open `http://localhost:5000/api/health` (or `http://localhost:3000/api/health`). When connected, `data.database.status` reports `"connected"`.

---

## Running Locally

### Option A: Integrated Full-Stack Mode (Recommended Quick Start)
Runs the Vite React frontend with the Express REST API mounted directly via `vite.config.ts`:
```powershell
npm run dev
```
- **App URL:** `http://localhost:3000`
- **API Health Probe:** `http://localhost:3000/api/health`

### Option B: Split Frontend & Backend Terminals (PowerShell)
Keep `VITE_API_URL="http://localhost:5000/api"` in `.env` when running separated servers.

- **Terminal 1 (Backend Express Server on Port 5000):**
  ```powershell
  npm run dev:backend
  ```
- **Terminal 2 (Frontend Vite Server on Port 3000):**
  ```powershell
  npm run dev:frontend
  ```

---

## Automated Testing & Build Verification

```powershell
# Run the complete unit, security & HTTP integration test suite (129 tests across 19 suites)
npm test

# Static TypeScript type checking
npm run lint

# Frontend production bundle
npm run build
```

Run individual module suites:
```powershell
npm run test:auth         # Authentication, bcrypt & JWT security
npm run test:profile      # Profile & sub-entity CRUD + IDOR protection
npm run test:strength     # Profile completeness deterministic calculator
npm run test:cv           # CV builder config & PDFKit export
npm run test:courses      # Course catalog, enrollment & payment idempotency
npm run test:ai           # AI career bot, CV critique, skill-gap & fallback mode
npm run test:jobs         # Job search, deterministic matching, bookmarks & apply
npm run test:company      # Employer vacancy CRUD & cross-company isolation
npm run test:admin        # Admin moderation, Owner governance & audit logs
npm run test:integration  # Live HTTP security, HMAC webhook, rate limits & headers
npm run test:frontend     # React SSR smoke + client JWT recovery tests
```

---

## Demo Seed Accounts

All seeded accounts share the development password **`password123`** (hashed with `bcryptjs` 10 rounds):

| Role | Email | Password | Persona |
|---|---|---|---|
| **Job Seeker / Student** | `student@careernexus.edu` | `password123` | Alex Morgan (CS Senior) |
| **Company / Recruiter** | `recruiter@techcorp.com` | `password123` | Sarah Jenkins (TechCorp Cloud Solutions) |
| **Platform Administrator** | `admin@careernexus.edu` | `password123` | Prof. David Vance (Faculty Admin) |
| **Platform Owner** | `owner@careernexus.edu` | `password123` | Elena Rostova (Executive Oversight) |

*Security Warning: Replace seeded credentials and disable sandbox demo tokens (`demo-jwt-*-token` in `backend/src/middleware/auth.middleware.ts`) before public production use.*

---

## Screenshots

Verified UI captures from the CareerNexus release workspace:

- **Paid Course Checkout Modal:** [`p6-payment-modal.png`](./p6-payment-modal.png)
- **Payment Transaction Ledger:** [`p6-payment-ledger.png`](./p6-payment-ledger.png)
- **AI Career Roadmap Generator:** [`p7-ai-career-roadmap.png`](./p7-ai-career-roadmap.png)
- **Job Search & Deterministic Match Scores:** [`p8-job-search.png`](./p8-job-search.png)
- **Job Details & Application Modal:** [`p8-job-details-modal.png`](./p8-job-details-modal.png)
- **Candidate Application Status Tracker:** [`p8-application-tracking.png`](./p8-application-tracking.png)

---

## Known Limitations

1. **In-Memory Fallback vs. Live Database:** When PostgreSQL is offline, changes are stored in process memory and reset on server restart. Configure PostgreSQL via `DATABASE_URL` for durable persistence.
2. **Sandbox Payment Gateway:** `DemoPaymentGateway` emulates payment settlement (`SUCCESS` / `FAILED` / `PENDING` / `CANCELLED`) without processing real credit cards. Live payment rails (Stripe/PayPal) require replacing `defaultPaymentGateway`.
3. **Demo Role Switcher Tokens:** `auth.middleware.ts` accepts `demo-jwt-*-token` convenience tokens for rapid capstone demonstration; disable these in commercial production deployments.
4. **Ephemeral PDF Generation:** PDFs are streamed in memory via PDFKit (`PDF_STORAGE_MODE="memory-stream"`) rather than saved to cloud object storage (S3/R2).
5. **In-Memory Security Registries:** Rate-limit buckets (`security.ts`) and logout JWT revocation (`revokedTokens`) are stored in memory per Node instance; multi-instance horizontal scaling should swap in Redis.

---

## Documentation Index

- [`docs/FINAL_SETUP_GUIDE.md`](./docs/FINAL_SETUP_GUIDE.md) — Step-by-step local & Windows PowerShell installation guide
- [`docs/DEPLOYMENT_GUIDE.md`](./docs/DEPLOYMENT_GUIDE.md) — Free-tier & production cloud architecture (Vercel + Render + Neon PostgreSQL)
- [`docs/FINAL_PROJECT_REPORT.md`](./docs/FINAL_PROJECT_REPORT.md) — Complete release report, API catalog, requirements coverage & test results
- [`docs/QA_TEST_REPORT.md`](./docs/QA_TEST_REPORT.md) — Phase 11 security audit, fixed defects (`DEF-01`–`DEF-08`), and verification log
- [`docs/REQUIREMENTS_TRACEABILITY.md`](./docs/REQUIREMENTS_TRACEABILITY.md) — Traceability matrix for `FR-01`–`FR-25` and `NFR-01`–`NFR-15`
- [`docs/DATABASE_DESIGN.md`](./docs/DATABASE_DESIGN.md) & [`docs/API_SPECIFICATION.md`](./docs/API_SPECIFICATION.md)

---

## Contributors

- **SE 331 Software Engineering Design Capstone Team** — Architecture, Full-Stack Implementation, Database Modeling, Security Hardening, QA & Release Engineering.

## License

Released under the [MIT License](./LICENSE).
