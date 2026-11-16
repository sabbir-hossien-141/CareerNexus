# CareerNexus - Requirements Traceability Matrix (RTM)

**Version:** 2.0.0 (Phase 11 QA Verified)  
**Audit Date:** 2026-11-15  
**Coverage Scope:** 25 Functional Requirements (`FR-01` to `FR-25`) & 15 Non-Functional Requirements (`NFR-01` to `NFR-15`)

---

## 1. Functional Requirements Traceability (`FR-01` to `FR-25`)

| Req ID | Requirement Description | Implemented Module | API Endpoint | Frontend Page / Component | Test Case ID | Test Status |
|---|---|---|---|---|---|---|
| **FR-01** | User Registration (Job Seeker & Company) | `auth.service.ts`, `auth.validator.ts` | `POST /api/auth/register/job-seeker`, `POST /api/auth/register/company` | `RegisterPage.tsx` | `auth.test.ts` + `QA-AUTH-01` | **PASSED** |
| **FR-02** | User Login, JWT Lifecycle & Logout Revocation | `auth.service.ts`, `auth.middleware.ts`, `jwt.ts` | `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` | `LoginPage.tsx`, `AppContext.tsx` | `auth.test.ts` + `QA-AUTH-02`, `QA-AUTH-03` | **PASSED** |
| **FR-03** | Role-Based Access Control (`STUDENT`/`JOB_SEEKER`, `COMPANY`, `ADMIN`, `OWNER`) | `auth.middleware.ts`, `admin.service.ts`, `owner.service.ts` | `authorizeRoles`, `/api/auth/test/*`, `/api/company/*`, `/api/admin/*`, `/api/owner/*` | `Sidebar.tsx`, `Navbar.tsx`, `App.tsx` | `auth.test.ts`, `QA-AUTH-02`, `QA-COMP-01`, `QA-GOV-01` | **PASSED** |
| **FR-04** | Personal Profile Management | `profile.service.ts`, `profile.validator.ts` | `GET /api/profile`, `PUT /api/profile` | `SelfDevelopmentOverview.tsx` | `profile.test.ts` + `QA-PROF-01` | **PASSED** |
| **FR-05** | Education History CRUD | `profile.service.ts`, `profile.validator.ts` | `POST/PUT/DELETE /api/profile/education/:id` | `SelfDevelopmentOverview.tsx` | `profile.test.ts` | **PASSED** |
| **FR-06** | Skills & Proficiency Inventory CRUD | `profile.service.ts`, `profile.validator.ts` | `GET /api/profile/taxonomy`, `POST/PUT/DELETE /api/profile/skills/:id` | `SelfDevelopmentOverview.tsx` | `profile.test.ts` | **PASSED** |
| **FR-07** | Projects & Portfolio CRUD + Safe URL Validation | `profile.service.ts`, `profile.validator.ts`, `sanitize.ts` | `POST/PUT/DELETE /api/profile/projects/:id` | `SelfDevelopmentOverview.tsx` | `profile.test.ts` + `QA-PROF-02` | **PASSED** |
| **FR-08** | Certifications, Career Goals & Profile Strength Score | `profile.service.ts`, `profileStrength.ts` | `POST/PUT/DELETE /api/profile/certifications`, `POST/PUT/DELETE /api/profile/career-goals` | `SelfDevelopmentOverview.tsx`, `ProfileStrength.tsx` | `profile.test.ts`, `profileStrength.test.ts` | **PASSED** |
| **FR-09** | Dynamic CV Generation & Section Selection/Ordering | `cv.service.ts`, `cv.controller.ts` | `GET/POST/PUT /api/cv`, `PATCH /api/cv/config` | `CVBuilder.tsx` | `cv.test.ts` + `QA-CV-01` | **PASSED** |
| **FR-10** | Live CV Summary & Real-Time Preview | `cv.service.ts`, `CVBuilder.tsx` | `PUT /api/cv`, `PATCH /api/cv/config` | `CVBuilder.tsx` | `cv.test.ts` + `QA-CV-01` + Playwright E2E | **PASSED** |
| **FR-11** | CV Export to Readable PDF Binary | `cv.service.ts`, `pdfGenerator.ts` | `POST /api/cv/export-pdf`, `GET /api/cv/export-pdf` | `CVBuilder.tsx` | `cv.test.ts` + `QA-CV-02` | **PASSED** |
| **FR-12** | Course Catalog Search & Filtering | `course.service.ts`, `course.controller.ts` | `GET /api/courses`, `GET /api/courses/:id` | `CourseLearning.tsx`, `CourseDetailsModal.tsx` | `course_payment.test.ts` + `QA-PAY-01` | **PASSED** |
| **FR-13** | Free Course Enrollment & Progress Tracking | `course.service.ts` | `POST /api/courses/:id/enroll`, `GET /api/courses/my/enrollments`, `PATCH /api/courses/:id/progress` | `CourseLearning.tsx`, `CourseLessonPlayerModal.tsx` | `course_payment.test.ts` | **PASSED** |
| **FR-14** | Payment Checkout, Settlement Outcomes & Idempotency | `course.service.ts` (`paymentService`), `payment.gateway.ts` | `POST /api/payment/checkout`, `POST /api/payment/callback`, `GET /api/payment/history` | `CourseLearning.tsx`, `DemoPaymentModal.tsx` | `course_payment.test.ts` + `QA-PAY-02`, `QA-PAY-03` | **PASSED** |
| **FR-15** | Paid Course Access Control & Lesson Gating | `course.service.ts` (`getCourseLessons`), `course.routes.ts` | `GET /api/courses/:id/lessons` | `CourseLearning.tsx`, `CourseLessonPlayerModal.tsx` | `course_payment.test.ts` + `QA-PAY-01`, `QA-PAY-03` | **PASSED** |
| **FR-16** | AI Career Assistant Chat (Grounded & Advisory) | `ai.service.ts`, `ai.provider.ts`, `ai.validator.ts` | `POST /api/ai/chat`, `GET /api/ai/recommendations` | `AICareerBot.tsx` | `ai.test.ts` + `QA-AI-01` | **PASSED** |
| **FR-17** | AI CV Analysis (Non-Mutating Structured Critique) | `ai.service.ts`, `ai.prompts.ts` | `POST /api/ai/cv-analysis` | `AICareerBot.tsx` | `ai.test.ts` + `QA-AI-01` | **PASSED** |
| **FR-18** | AI Skill-Gap Analysis against Target Role | `ai.service.ts`, `ai.validator.ts` | `POST /api/ai/skill-gap` | `AICareerBot.tsx` | `ai.test.ts` + `QA-AI-01` | **PASSED** |
| **FR-19** | AI Dynamic Career Roadmap (Labeled AI Suggestions) | `ai.service.ts`, `ai.demo.ts` | `POST /api/ai/career-roadmap` | `AICareerBot.tsx` | `ai.test.ts` + `QA-AI-01` | **PASSED** |
| **FR-20** | Deterministic Explainable Job Matching | `job_matching.service.ts`, `job.service.ts` | `GET /api/jobs`, `GET /api/jobs/:id` | `JobSearch.tsx`, `JobSeekerOverview.tsx` | `job_application.test.ts` + `QA-JOB-01` | **PASSED** |
| **FR-21** | Job Search, Multi-Filter & Bookmarks | `job.service.ts`, `job.controller.ts` | `GET /api/jobs`, `POST/DELETE /api/jobs/:id/bookmark`, `GET /api/jobs/my/bookmarks` | `JobSearch.tsx`, `JobSeekerOverview.tsx` | `job_application.test.ts` + `QA-JOB-01` + Playwright E2E | **PASSED** |
| **FR-22** | Job Application Submission, Duplicate Block & History Tracking | `job.service.ts`, `application.controller.ts` | `POST /api/jobs/:id/apply`, `GET /api/applications/my`, `GET /api/applications/:id` | `JobApplyModal.tsx`, `JobSeekerOverview.tsx` | `job_application.test.ts` + `QA-JOB-01` | **PASSED** |
| **FR-23** | Company Profile & Job Vacancy Management | `company.service.ts`, `company.controller.ts` | `GET/PUT /api/company/profile`, `GET/POST/PUT/PATCH/DELETE /api/company/jobs/*` | `CompanyDashboard.tsx`, `CompanyProfile.tsx`, `CreateJob.tsx`, `ManageJobs.tsx` | `company.test.ts` + `QA-COMP-01` + Playwright E2E | **PASSED** |
| **FR-24** | Applicant Pipeline Review & Selection Decisions | `company.service.ts`, `application.controller.ts` | `GET /api/company/applications/*`, `PATCH /api/company/applications/:id/status`, `PATCH /api/applications/:id/status` | `ApplicantList.tsx`, `CompanyDashboard.tsx` | `company.test.ts` + `QA-COMP-01` | **PASSED** |
| **FR-25** | Admin Moderation, Owner Governance & Audit Logs | `admin.service.ts`, `owner.service.ts`, `audit.service.ts` | `/api/admin/*`, `/api/owner/*`, `GET /api/audit` | `AdminDashboard.tsx`, `UserManagement.tsx`, `CompanyManagement.tsx`, `JobManagement.tsx`, `CourseManagement.tsx`, `ContentManagement.tsx`, `AISettings.tsx`, `AuditLogs.tsx`, `OwnerDashboard.tsx`, `AdminAccountManagement.tsx`, `PlatformReports.tsx` | `admin_owner.test.ts` + `QA-GOV-01` + Playwright E2E | **PASSED** |

---

## 2. Non-Functional Requirements Traceability (`NFR-01` to `NFR-15`, aligned with `PROJECT_ANALYSIS.md`)

| Req ID | Requirement Description | Implemented Controls | API / Runtime Evidence | Verification Test Case | Test Status |
|---|---|---|---|---|---|
| **NFR-01** | Performance (<1.5s render, <300ms API under standard load) | Lightweight Express handlers, deterministic matching | Measured local HTTP response times (`0ms–25ms` in QA run); Chromium instant paint | `integration_security.test.ts` latency assertion | **PARTIAL** *(Local single-user latency <25ms verified; multi-user load/stress test not executed)* |
| **NFR-02** | Password Hashing & Credential Safety (bcrypt >= 10) | `bcryptjs` 10 salt rounds (`password.ts`), `sanitizeUser` strips `passwordHash` | `auth.service.ts`, `auth.test.ts` | `auth.test.ts` + `QA-AUTH-01` | **PASS** |
| **NFR-03** | Stateless JWT Auth Security, Expiry & Revocation | Signed JWT + expiry + `revokedTokens` registry on `/api/auth/logout` | `auth.middleware.ts`, `auth.controller.ts` | `auth.test.ts` + `QA-AUTH-03` | **PASS** |
| **NFR-04** | Role-Based Endpoint Auth & IDOR Prevention (+ Input/Rate Security) | `authorizeRoles`, ownership checks, `security.ts` rate limiter & OWASP headers, `sanitize.ts` | `/api/*` security headers, `429`, `403` IDOR checks | `QA-SEC-01..04`, `QA-COMP-01`, `QA-PAY-03` | **PASS** |
| **NFR-05** | Zero Raw Credit Card / CVV Persistence | Sandbox `DemoPaymentGateway` uses `transactionRef` tokens only | `payment.gateway.ts`, `course.service.ts` | `course_payment.test.ts` + `QA-PAY-02` | **PASS** |
| **NFR-06** | Responsive Cross-Viewport UI Layout (375px+ to desktop) | Tailwind responsive grids, mobile drawer sidebar, responsive Navbar & KPI cards | `Sidebar.tsx`, `Navbar.tsx`, `DashboardCard.tsx`, all views | Playwright `1440x900` & `390x844` (`scrollWidth: 390, overflowX: false`) | **PASS** |
| **NFR-07** | WCAG 2.1 AA Accessibility Compliance | Semantic landmarks (`header`, `main`, `nav`, `h1`-`h4`), keyboard focusable buttons, ARIA labels | All React components | Playwright role/ARIA accessibility checks | **PARTIAL** *(Keyboard/ARIA role tree verified via Playwright; formal axe-core/screen-reader WCAG 2.1 AA audit not run)* |
| **NFR-08** | Error Boundaries & Centralized API Error Handling | Root React `ErrorBoundary.tsx` + Express centralized `errorHandler.ts` + Axios interceptor | `src/components/ErrorBoundary.tsx`, `backend/src/middleware/errorHandler.ts` | `frontendIntegration.test.ts` + `integration_security.test.ts` | **PASS** |
| **NFR-09** | Strict Separation of Concerns (Presentation / Controllers / Services / Data) | Layered backend (`routes/` -> `controllers/` -> `services/` -> `validators/`) + React `pages/` & `services/` | Codebase architecture | Static TypeScript build (`tsc --noEmit`) | **PASS** |
| **NFR-10** | Comprehensive Audit Logging (Admin, Moderation & Financial Transactions) | `audit.service.ts` logs admin/moderation actions + `PAYMENT_INITIATED` & `PAYMENT_SETTLED` with secret redaction | `GET /api/admin/audit-logs`, `GET /api/audit`, `course.service.ts` | `admin_owner.test.ts` + `course_payment.test.ts` + `QA-GOV-01` | **PASS** |
| **NFR-11** | Modular RESTful API Architecture for Containerization & Scaling | Express `/api/*` router architecture + `/api/health` readiness endpoint + `ENV.PORT` configuration | `backend/src/app.ts`, `backend/src/routes/*`, `Dockerfile`/setup docs | `GET /api/health` verified (`200 OK`) | **PASS** |
| **NFR-12** | Relational DB Schema Constraints (FKs, Unique Indexes, Cascades) | Prisma schema (`UNIQUE(jobId, jobSeekerId)`, `UNIQUE(courseId, jobSeekerId)`, `@unique transactionRef`) + in-memory parity | `backend/prisma/schema.prisma`, `job.service.ts`, `course.service.ts` | `npm run db:validate` (`prisma validate`) + `job_application.test.ts` | **PARTIAL** *(Prisma DDL & in-memory uniqueness verified; live PostgreSQL daemon offline in sandbox container)* |
| **NFR-13** | Privacy & Strict Candidate Profile/CV Snapshot Access | Candidate profiles and CV snapshots accessible only to owning student or recruiter of applied job | `profile.service.ts`, `company.service.ts`, `application.controller.ts` | `profile.test.ts`, `company.test.ts`, `QA-COMP-01` | **PASS** |
| **NFR-14** | Cross-Platform Compatibility (Windows, Linux, macOS) | Pure TypeScript/Node.js + pure JS PDF generator; zero native binary OS dependencies | `package.json`, `backend/src/utils/pdfGenerator.ts` | Executed natively in Linux container (`npm test`, `npm run build`) | **PASS** |
| **NFR-15** | AI Advisory Transparency & Non-Mutation | Explicit `isAdvisory` labels, structured validator, zero automatic profile mutation, deterministic fallback | `ai.service.ts`, `ai.validator.ts`, `ai.demo.ts` | `ai.test.ts` + `QA-AI-01` | **PASS** |

---

## 3. Identified Gaps & Environment Observations

1. **Database Engine Mode (`NFR-12`):** In this container environment, PostgreSQL is not provisioned, so Prisma falls back cleanly to the application's synchronized in-memory stores. Before production deployment, `npx prisma db push && npm run db:seed` should be executed against a live PostgreSQL instance and re-verified with integration tests.
2. **Development Demo Auth Tokens (`NFR-03`):** `auth.middleware.ts` accepts static `demo-jwt-*-token` strings to support university capstone sandbox switching. Ensure `NODE_ENV=production` disables or removes static demo tokens prior to external hosting.
3. **Load & Accessibility Formal Tooling (`NFR-01`, `NFR-07`):** Single-user API latency (`<25ms`) and responsive rendering (`1440x900` & `390x844`) passed cleanly; high-concurrency load testing (e.g. k6/Artillery) and automated axe-core WCAG audits are recommended as pre-production sign-off steps.

