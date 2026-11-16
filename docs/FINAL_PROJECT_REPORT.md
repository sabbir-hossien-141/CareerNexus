# CareerNexus — Final Project & Release Engineering Report

**Project:** CareerNexus AI Career Development, Learning & Recruitment Platform  
**Course / Track:** SE 331 Software Engineering Design Capstone  
**Release Phase:** Phase 12 — Complete Project Run, QA Sign-Off & Deployment Readiness  
**Report Date:** 2026-11-15  

---

## 1. Executive Summary

CareerNexus is a complete full-stack web platform connecting university students/job seekers, recruiting companies, platform administrators, executive owners, and payment settlement workflows. Following 12 phased engineering iterations—including Phase 11 security hardening (`DEF-01`–`DEF-08`), client-side expired JWT session auto-recovery, and Final Engineering Audit fixes (service response unwrapping, `PAYMENT_INITIATED`/`PAYMENT_SETTLED` financial audit logging, live Auth sign-in/sign-out navigation, root React `ErrorBoundary`, audit filter normalization, and `390px` mobile header responsiveness)—the codebase compiles cleanly, passes **132 / 132 automated unit, security, and HTTP integration tests across 19 suites**, and renders cleanly in headless Chromium (`1440x900` & `390x844`) with **zero console or network errors**.

---

## 2. System Architecture & Implemented Modules

| Module | Backend Implementation | Frontend Implementation | Core Capabilities |
|---|---|---|---|
| **Authentication & RBAC** | `auth.controller.ts`, `auth.service.ts`, `auth.middleware.ts`, `jwt.ts`, `password.ts` | `LoginPage.tsx`, `RegisterPage.tsx`, `AppContext.tsx`, `Navbar.tsx`, `api.ts` | Registration, bcrypt (10 rounds), JWT lifecycle, logout token revocation (`401 TOKEN_REVOKED`), 5-role RBAC, client auto-recovery on expired JWTs |
| **Student Profile & Completeness** | `profile.controller.ts`, `profile.service.ts`, `profile.validator.ts`, `profileStrength.ts` | `SelfDevelopmentOverview.tsx`, `ProfileStrength.tsx`, `StudentDashboard.tsx` | Personal profile, Education, Skills taxonomy, Projects, Certifications, Career Goals CRUD, deterministic 100-point strength scoring |
| **CV Builder & PDF Export** | `cv.controller.ts`, `cv.service.ts`, `pdfGenerator.ts` | `CVBuilder.tsx` | Section selection/reordering, theme styling, live preview, binary `%PDF-` A4 stream generation |
| **Learning & Sandbox Payment** | `course.controller.ts`, `course.service.ts`, `payment.gateway.ts` | `CourseLearning.tsx`, `CourseDetailsModal.tsx`, `CourseLessonPlayerModal.tsx`, `DemoPaymentModal.tsx` | Search/filters, free enrollment, progress tracking, paid lesson gating (`403`), HMAC/owner-protected payment callbacks, idempotent settlements, financial audit logging |
| **AI Career Services** | `ai.controller.ts`, `services/ai/*` (`ai.config.ts`, `ai.data.ts`, `ai.prompts.ts`, `ai.validator.ts`, `ai.deterministic.ts`, `ai.storage.ts`) | `AICareerBot.tsx` | Advisory Career Chat, non-mutating CV Critique, Target Role Skill-Gap, Roadmap Milestones with Gemini SDK & deterministic demo fallback |
| **Job Search & Matching** | `job.controller.ts`, `job.service.ts`, `job_matching.service.ts`, `application.controller.ts` | `JobSearch.tsx`, `JobSeekerOverview.tsx`, `JobApplyModal.tsx` | Multi-filter search, reproducible match scoring, duplicate-safe bookmarks, deadline checks, `409 Conflict` duplicate apply block, status history |
| **Company Dashboard** | `company.controller.ts`, `company.service.ts` | `CompanyDashboard.tsx`, `CompanyProfile.tsx`, `CreateJob.tsx`, `ManageJobs.tsx`, `ApplicantList.tsx` | Corporate profile, job vacancy CRUD/publish/close/delete, candidate snapshot review, hiring status updates, strict cross-company `403` isolation |
| **Admin & Owner Governance** | `admin.controller.ts`, `admin.service.ts`, `owner.controller.ts`, `owner.service.ts`, `audit.service.ts` | `AdminDashboard.tsx`, `UserManagement.tsx`, `CompanyManagement.tsx`, `JobManagement.tsx`, `CourseManagement.tsx`, `ContentManagement.tsx`, `AISettings.tsx`, `AuditLogs.tsx`, `OwnerDashboard.tsx`, `AdminAccountManagement.tsx`, `PlatformReports.tsx` | Moderation, scoped Admin permissions, Owner reports & Admin lifecycle management, sanitized security & financial audit logs |
| **Security & Middleware** | `security.ts`, `sanitize.ts`, `cors.ts`, `errorHandler.ts`, `requestLogger.ts` | `ErrorBoundary.tsx`, React auto-escaping, API interceptor sanitization | `429` rate limiters, OWASP response headers, XSS/script stripping, `http(s)` URL validation, React ErrorBoundary & RFC-aligned centralized error JSON |

---

## 3. Requirements Coverage Summary

- **Functional Requirements (`FR-01` – `FR-25`):** **25 / 25 PASSED** (verified across `auth`, `profile`, `cv`, `course_payment`, `ai`, `job_application`, `company`, `admin_owner`, `integration_security`, and `frontendIntegration` suites).
- **Non-Functional Requirements (`NFR-01` – `NFR-15`, aligned to `docs/PROJECT_ANALYSIS.md`):**
  - **12 / 15 PASSED** (`NFR-02`, `NFR-03`, `NFR-04`, `NFR-05`, `NFR-06`, `NFR-08`, `NFR-09`, `NFR-10`, `NFR-11`, `NFR-13`, `NFR-14`, `NFR-15`).
  - **3 / 15 PARTIAL** (due to container/tooling boundaries rather than missing code):
    - `NFR-01` Performance: Local HTTP latency verified `<25ms` in tests; multi-user load/stress testing not executed.
    - `NFR-07` Accessibility: Semantic landmarks and Playwright role accessibility verified; formal axe-core WCAG 2.1 AA automated audit not executed.
    - `NFR-12` Data Integrity: 21-table Prisma schema (`backend/prisma/schema.prisma`) relational constraints validated via `prisma validate` + in-memory uniqueness parity verified; live PostgreSQL daemon offline in container sandbox.

Full matrix available in [`docs/REQUIREMENTS_TRACEABILITY.md`](./REQUIREMENTS_TRACEABILITY.md).

---

## 4. Database Schema & Configuration Summary

- **Prisma Schema:** 21 normalized models + 8 PostgreSQL enums (`backend/prisma/schema.prisma`), including unique composite constraints `@@unique([jobSeekerId, skillId])`, `@@unique([jobId, jobSeekerId])` on `Application` & `Bookmark`, `@@unique([courseId, jobSeekerId])` on `Enrollment`, and `@unique` on `Payment.transactionRef`.
- **Environment Templates:** Provided cleanly with secret placeholders in `.env.example`, `frontend/.env.example`, and `backend/.env.example`.
- **Offline Resilience:** `backend/src/config/db.ts` executes a fast TCP socket pre-flight check so local demos and tests run smoothly even without a local PostgreSQL service.

---

## 5. REST API Endpoint Inventory (`/api`)

- **Health:** `GET /api`, `GET /api/health`
- **Auth:** `POST /api/auth/register/job-seeker`, `POST /api/auth/register/company`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, role-test probes (`/api/auth/test/*`)
- **Profile:** `GET/PUT /api/profile`, `GET /api/profile/taxonomy`, CRUD endpoints for `/education`, `/skills`, `/projects`, `/certifications`, `/career-goals`
- **CV Builder:** `GET/POST/PUT /api/cv`, `PATCH /api/cv/config`, `GET/POST /api/cv/export-pdf`
- **Courses & Payments:** `GET /api/courses`, `GET /api/courses/:id`, `GET /api/courses/:id/lessons`, `GET /api/courses/my/enrollments`, `POST /api/courses/:id/enroll`, `PATCH /api/courses/:id/progress`, `POST /api/payment/checkout`, `POST /api/payment/callback`, `GET /api/payment/history`
- **AI Assistant:** `POST /api/ai/chat`, `POST /api/ai/cv-analysis`, `POST /api/ai/skill-gap`, `POST /api/ai/career-roadmap`, `GET /api/ai/recommendations`
- **Jobs & Applications:** `GET /api/jobs`, `GET /api/jobs/:id`, `GET /api/jobs/my/bookmarks`, `POST/DELETE /api/jobs/:id/bookmark`, `POST /api/jobs/:id/apply`, `GET /api/applications/my`, `GET /api/applications/:id`, `PATCH /api/applications/:id/status`
- **Company:** `GET/PUT /api/company/profile`, `GET/POST /api/company/jobs`, `PUT /api/company/jobs/:id`, `PATCH /api/company/jobs/:id/status`, `DELETE /api/company/jobs/:id`, `GET /api/company/applications`, `GET /api/company/applications/:id`, `PATCH /api/company/applications/:id/status`
- **Admin, Owner & Audit:** `/api/admin/*` (users, companies, jobs, courses, content, ai-config, audit-logs), `/api/owner/*` (overview, reports/*, admins/*), `GET /api/audit`

---

## 6. Build, Test & Live Verification Results

| Verification Check | Command | Outcome | Notes |
|---|---|---|---|
| **TypeScript Static Check** | `npm run lint` (`tsc --noEmit`) | **PASS (0 errors)** | Clean across frontend & backend |
| **Vite Production Build** | `npm run build` | **PASS** | `dist/` built cleanly; zero warnings |
| **Prisma Schema Validation** | `npm run db:validate` *(with `DATABASE_URL`)* | **PASS** | Valid PostgreSQL schema (`6.19.3`) |
| **Automated Test Suite** | `npm test` | **PASS (132 / 132)** | 19 suites passing (auth, profile, strength, CV, courses/payments + financial audit logs, AI, jobs, company, admin/owner, HTTP security, frontend SSR + JWT recovery + service unwrapping + ErrorBoundary) |
| **Live Browser E2E Check** | `playwright-cli` (`1440x900` & `390x844`) | **PASS (0 errors)** | Verified expired-JWT recovery, Sign Out/Login/Register navigation, CV Builder, Admin Audit Trail filter, Company/Owner portals, `390x844` zero horizontal overflow, 0 console errors/warnings |
| **Secret Hygiene Audit** | `.gitignore` + repo scan | **PASS** | Zero `.env` files or real credentials committed |

---

## 7. Known Limitations

1. PostgreSQL is not installed inside the preview container, so live `db:migrate` / `db:seed` execution against a running PostgreSQL server must be run on the target workstation or Neon/Cloud SQL instance (see `docs/FINAL_SETUP_GUIDE.md`).
2. `DemoPaymentGateway` operates strictly in sandbox simulation mode (no real PCI card collection).
3. Static `demo-jwt-*-token` strings exist in `auth.middleware.ts` for capstone evaluation convenience and must be disabled prior to commercial production hosting.
4. Rate-limiting and revoked-token stores are single-process in-memory maps; multi-replica production deployments should back both with Redis.
5. `dist/assets/index-*.js` is ~1.11 MB minified (~253 KB gzipped) due to bundling all 4 role dashboards eagerly so SSR render tests remain synchronous; route-level `React.lazy()` code-splitting can be added if further bundle reduction is desired.
