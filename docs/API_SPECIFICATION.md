# CareerNexus - RESTful API Specification

**Base URL:** `/api`  
**Authentication:** HTTP Authorization Header `Bearer <JWT_TOKEN>`  
**Response Format:** `application/json`  

---

## 1. System & Health Endpoints

### `GET /api/health`
- **Description:** Verifies service uptime, database connectivity, environment flags, and active services.
- **Access:** Public
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "status": "healthy",
    "timestamp": "2026-11-05T08:00:00.000Z",
    "version": "1.0.0",
    "services": {
      "database": "connected",
      "auth": "active",
      "ai": "ready",
      "payment": "ready"
    }
  }
  ```

---

## 2. Authentication & Authorization (`/api/auth`)

| Method | Endpoint | Description | Role / Auth |
|---|---|---|---|
| `POST` | `/api/auth/register/job-seeker` | Register a new Job Seeker (Student) account | Public |
| `POST` | `/api/auth/register/company` | Register a new Company employer recruiter account | Public |
| `POST` | `/api/auth/login` | Authenticate credentials and receive signed stateless JWT | Public |
| `GET` | `/api/auth/me` | Fetch currently authenticated user session & profile | Authenticated (`Bearer <token>`) |
| `POST` | `/api/auth/logout` | Invalidate client session state | Authenticated |
| `GET` | `/api/auth/test/protected` | Test endpoint validating active JWT token | Any Authenticated Role |
| `GET` | `/api/auth/test/company-only` | Test endpoint validating role enforcement | `COMPANY`, `ADMIN`, `OWNER` |
| `GET` | `/api/auth/test/admin-only` | Test endpoint validating admin privilege | `ADMIN`, `OWNER` |

---

## 3. Student Career Profile Management (`/api/profile`)

| Method | Endpoint | Description | Role / Auth |
|---|---|---|---|
| `GET` | `/api/profile/taxonomy` | Retrieve standardized skills taxonomy catalog | Public |
| `GET` | `/api/profile` | Retrieve full student profile, sub-records, and calculated completeness score | Authenticated Student |
| `PUT` | `/api/profile` | Update personal and academic profile fields (GPA, bio, headline, etc.) | Authenticated Student |
| `POST` | `/api/profile/education` | Add academic education history record | Authenticated Student |
| `PUT` | `/api/profile/education/:id` | Update owned education record | Authenticated Student |
| `DELETE` | `/api/profile/education/:id` | Remove owned education record | Authenticated Student |
| `POST` | `/api/profile/skills` | Add or update verified skill in student inventory | Authenticated Student |
| `PUT` | `/api/profile/skills/:id` | Update skill proficiency and years of experience | Authenticated Student |
| `DELETE` | `/api/profile/skills/:id` | Remove skill from profile inventory | Authenticated Student |
| `POST` | `/api/profile/projects` | Add engineering portfolio project with tech stack & links | Authenticated Student |
| `PUT` | `/api/profile/projects/:id` | Update portfolio project details | Authenticated Student |
| `DELETE` | `/api/profile/projects/:id` | Remove portfolio project | Authenticated Student |
| `POST` | `/api/profile/certifications`| Add accredited professional certification or license | Authenticated Student |
| `PUT` | `/api/profile/certifications/:id`| Update certification details and verification link | Authenticated Student |
| `DELETE` | `/api/profile/certifications/:id`| Remove certification | Authenticated Student |
| `POST` | `/api/profile/career-goals` | Add target career role, industry, and timeline | Authenticated Student |
| `PUT` | `/api/profile/career-goals/:id` | Update career trajectory and compensation targets | Authenticated Student |
| `DELETE` | `/api/profile/career-goals/:id` | Remove career goal | Authenticated Student |
---

## 4. CV Builder & Export (`/api/cv`) — FR-07 & FR-08

The CV Builder dynamically compiles curriculum vitae records from the authenticated Job Seeker's verified profile data (personal info, education, skills, projects, certifications, and career trajectory).

| Method | Endpoint | Description | Role / Auth |
|---|---|---|---|
| `GET` | `/api/cv` | Load active CV configuration and populated candidate profile data | Authenticated Student |
| `POST` | `/api/cv` | Save complete CV configuration (title, summary, sections order, selection, theme, options) | Authenticated Student |
| `PATCH` | `/api/cv/config` | Fast-save section order, selection visibility, and theme styling | Authenticated Student |
| `POST` | `/api/cv/export-pdf` | Stream binary downloadable PDF (`application/pdf`) with vector A4 typography | Authenticated Student |

### `POST /api/cv/export-pdf`
- **Request Body (Optional overrides):**
  ```json
  {
    "title": "Senior Software Engineer Resume",
    "summaryText": "Experienced full-stack developer...",
    "sectionOrder": ["summary", "education", "skills", "projects", "certifications"],
    "selectedSections": ["summary", "education", "skills", "projects", "certifications"],
    "theme": "modern",
    "includePhone": true,
    "includeGpa": true
  }
  ```
- **Response `200 OK`:** Binary stream with `Content-Type: application/pdf` and `Content-Disposition: attachment; filename="<Candidate_Name>_CareerNexus_CV.pdf"`

---

## 4. Job Search, Deterministic Matching & Application Management (`/api/jobs`, `/api/applications`) — FR-16 ~ FR-21

### Endpoints

| Method | Endpoint | Description | Role / Auth |
|---|---|---|---|
| `GET` | `/api/jobs` | Search & filter jobs (`search`, `category`, `type`, `location`, `minSalary`, `skill`). If authenticated, injects deterministic match calculation and `isBookmarked` flag. | Public / Authenticated |
| `GET` | `/api/jobs/:id` | Get detailed vacancy info with requirements, company profile, and candidate match breakdown. | Public / Authenticated |
| `POST` | `/api/jobs/:id/bookmark` | Bookmark a job vacancy for later review. Idempotent. | Authenticated Student |
| `DELETE` | `/api/jobs/:id/bookmark` | Remove a job vacancy from bookmarks. | Authenticated Student |
| `GET` | `/api/jobs/my/bookmarks` | Retrieve candidate's saved vacancies with match scores. | Authenticated Student |
| `POST` | `/api/jobs/:id/apply` | Submit application with verified profile snapshot, CV, and cover letter. Enforces unique `(jobId, jobSeekerId)` constraint (409 Conflict if duplicate). | Authenticated Student |
| `GET` | `/api/applications/my` | View all submitted applications with recruitment status and timeline counts. | Authenticated Student |
| `GET` | `/api/applications/:id` | Get application details including complete chronological status audit history. | Authenticated Student, Recruiter |
| `PATCH` | `/api/applications/:id/status` | Update candidate status (`SUBMITTED`, `UNDER_REVIEW`, `SHORTLISTED`, `SELECTED`, `REJECTED`) and append immutable status audit record. | Company, Recruiter, Admin |

### Deterministic Job Matching Specification (FR-18)
Matches are calculated using a deterministic, reproducible algorithm:
1. **Required Skills (60% weight):**
   - Candidate skills are matched against job requirements with case-insensitive token normalization.
   - Skill proficiency level matching: `BEGINNER` (0.5), `INTERMEDIATE` (0.8), `ADVANCED` (1.0).
   - If candidate proficiency meets or exceeds requirement: 100% score for that skill.
   - If candidate proficiency is lower: proportional score `candidateRank / requiredRank`.
2. **Role & Career Goal Alignment (20% weight):**
   - Token intersection between Job Title and Candidate Profile Headline / Primary Career Goal.
3. **Education / Academic Major (10% weight):**
   - Verified relevant degree/major (Computer Science, Software Engineering, etc.) earns full 10%.
4. **Geographic / Work Mode Match (10% weight):**
   - Remote positions or candidate city match earn full 10%.

### Application Submission Constraints & Error Codes (FR-20, FR-21)
- `400 Bad Request`: Job is not published, application deadline has passed, or cover letter is too short (< 30 characters).
- `401 Unauthorized`: Candidate must be authenticated.
- `409 Conflict` (`DUPLICATE_APPLICATION`): Candidate has already applied for this job vacancy.
- Status history entries are immutable: records `fromStatus`, `toStatus`, `changedBy`, `notes`, and ISO-8601 `createdAt`.

---

## 5. Learning & Course Catalog (`/api/courses`) — FR-10, FR-11, FR-12

| Method | Endpoint | Description | Role / Auth |
|---|---|---|---|
| `GET` | `/api/courses` | List all catalog courses with query parameters (`category`, `tier`: free/paid, `search`). Annotates `enrolled: boolean` and `progress: number` if authenticated. | Public / Optional Auth |
| `GET` | `/api/courses/:id` | Detailed course overview, instructor profile, tags, and full modular lesson syllabus. | Public / Optional Auth |
| `POST` | `/api/courses/:id/enroll` | Directly enroll in a free course (`price === 0`). Rejects paid courses with `402 Payment Required`. | Authenticated Student |
| `GET` | `/api/courses/my/enrollments` | List active course enrollments with real-time percentage progress and completion timestamps. | Authenticated Student |
| `PATCH` | `/api/courses/:id/progress` | Update module/lesson completion percentage (`progress`: 0–100). Validates enrollment ownership. | Authenticated Student |

### `POST /api/courses/:id/enroll`
- **Response `200 OK` (Free Course):**
  ```json
  {
    "success": true,
    "message": "Enrolled successfully in free program",
    "data": {
      "enrollment": {
        "id": "enr_1",
        "userId": "usr_student_01",
        "courseId": "crs_1",
        "status": "ENROLLED",
        "progress": 0,
        "enrolledAt": "2026-11-06T16:00:00.000Z"
      }
    }
  }
  ```
- **Response `402 Payment Required` (Paid Course):**
  ```json
  {
    "success": false,
    "message": "Payment required to enroll in this course. Please complete checkout.",
    "price": 49.99,
    "currency": "USD"
  }
  ```

---

## 6. Payment Gateway Abstraction & Sandbox (`/api/payment`) — FR-12, FR-24

Implements the `IPaymentGateway` interface pattern. Default active provider is `DemoPaymentGateway` (`NexusPay Sandbox Rail`). Zero raw card numbers or credit card credentials are stored.

| Method | Endpoint | Description | Role / Auth |
|---|---|---|---|
| `POST` | `/api/payment/checkout` | Initialize payment session for a paid course. Generates unique transaction reference `DEMO_TXN_<timestamp>_<rand>` in `PENDING` status. | Authenticated Student |
| `POST` | `/api/payment/callback` | Webhook/gateway callback handler with idempotency protection. Validates status (`SUCCESS`, `FAILED`, `PENDING`, `CANCELLED`) and unlocks course enrollment upon verified `SUCCESS`. | Student / Gateway Webhook |
| `GET` | `/api/payment/history` | Audit trail of student transactions with amount, gateway reference, provider, and settlement status. | Authenticated Student |

### `POST /api/payment/checkout`
- **Request Body:**
  ```json
  {
    "courseId": "crs_2"
  }
  ```
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "data": {
      "transactionRef": "DEMO_TXN_1793981677350_AW2GWZ",
      "courseId": "crs_2",
      "courseTitle": "Production System Design & Scalable Microservices",
      "amount": 49.99,
      "currency": "USD",
      "status": "PENDING",
      "provider": "NexusPay Demo Sandbox"
    }
  }
  ```

### `POST /api/payment/callback`
- **Request Body:**
  ```json
  {
    "transactionRef": "DEMO_TXN_1793981677350_AW2GWZ",
    "status": "SUCCESS",
    "courseId": "crs_2"
  }
  ```
- **Response `200 OK` (SUCCESS):**
  ```json
  {
    "success": true,
    "message": "Payment verified and course unlocked successfully",
    "data": {
      "payment": {
        "transactionRef": "DEMO_TXN_1793981677350_AW2GWZ",
        "status": "SUCCESS",
        "amount": 49.99
      },
      "enrollment": {
        "courseId": "crs_2",
        "status": "ENROLLED"
      }
    }
  }
  ```
- **Response `200 OK` (DECLINED/FAILED):**
  ```json
  {
    "success": false,
    "message": "Payment declined or failed. Course remains locked.",
    "status": "FAILED"
  }
  ```
- **Idempotency Guarantee:** Duplicate callbacks with the same `transactionRef` return the existing settled transaction without duplicating enrollment records or throwing race condition errors.

---

## 7. AI Career Services & Advisor (`/api/ai`) — FR-12 ~ FR-15

Modular multi-tier architecture separating provider configuration (`@google/genai` with `gemini-3.8-flash`), prompt construction, profile data isolation, response validation/sanitization, recommendation persistence, and deterministic offline fallback.

### Endpoints

| Method | Endpoint | Description | Role / Auth |
|---|---|---|---|
| `POST` | `/api/ai/chat` | AI Career Advisor assistant answering questions grounded strictly in authorized profile records. Accepts `{ message, history }`. | Authenticated Student |
| `POST` | `/api/ai/cv-analysis` | Full CV audit analyzing profile completeness, clarity, technical skills, quantifiable project outcomes, and ATS keywords. Returns `{ overallScore, summaryCritique, strengths, weaknesses, keywordSuggestions, sectionImprovements }`. | Authenticated Student |
| `POST` | `/api/ai/skill-gap` | Benchmarks candidate against target role requirements (`targetRole`). Returns `{ targetRole, matchPercentage, matchedSkills, missingSkills, learningSteps, summary }`. | Authenticated Student |
| `POST` | `/api/ai/career-roadmap` | Generates ordered learning milestones (`targetRole`, `timelineMonths`). Returns `{ targetRole, horizonMonths, milestones: [{ milestoneNumber, skill, learningObjective, suggestedResource, priority, estimatedDuration, estimatedDurationLabel: "AI Suggestion" }], strategicAdvice }`. | Authenticated Student |
| `GET` | `/api/ai/recommendations` | Retrieves saved recommendation history for candidate (`type` query filter: `CHAT_ADVICE`, `CV_CRITIQUE`, `SKILL_GAP`, `ROADMAP`). | Authenticated Student |

### AI Governance & Safety Rules
1. **Advisory Stance:** All AI outputs are advisory. Models explicitly disclaim employment or salary guarantees.
2. **Profile Immutability:** AI services NEVER mutate user profile records automatically. Suggestions require candidate action.
3. **Data Privacy & Isolation:** Prompts only inject sanitized, authorized profile records belonging to the requesting user (`usr_student_01`). Cross-profile leakage is strictly blocked.
4. **Resilient Sandbox Fallback:** If `GEMINI_API_KEY` is not configured or external API calls time out (>4000ms), requests gracefully fall back to the deterministic capstone recommendation engine with `isDemo: true` and clear engine disclosure (`engine: "Deterministic Capstone Engine (Offline Safe)"`).
5. **Schema Validation:** All JSON outputs are normalized and sanitized via validators before sending to the client or persisting to storage.


---

## 7.5. Company Dashboard, Job Management & Recruiter Pipeline (`/api/company`) — FR-22 & FR-23

Provides company recruiters and employer partners with comprehensive self-service profile management, job posting workflows, and candidate pipeline evaluation. Enforces strict server-side authorization: companies can only access, edit, or delete their own vacancies, and can only review candidates who have submitted applications to their own jobs.

### Endpoints

| Method | Endpoint | Description | Role / Auth |
|---|---|---|---|
| `GET` | `/api/company/profile` | Retrieve organization profile, industry, size, and employer verification status | Authenticated Recruiter (`COMPANY`) |
| `PUT` | `/api/company/profile` | Update company information (`companyName`, `industry`, `companySize`, `location`, `websiteUrl`, `description`) | Authenticated Recruiter (`COMPANY`) |
| `GET` | `/api/company/jobs` | List all job postings owned by the authenticated company | Authenticated Recruiter (`COMPANY`) |
| `POST` | `/api/company/jobs` | Create new job vacancy with all required fields (title, description, responsibilities, required skills, compensation, category, location, deadline, employment type, status) | Authenticated Recruiter (`COMPANY`) |
| `PUT` | `/api/company/jobs/:id` | Update existing job vacancy owned by the company (blocks cross-company edits with 403) | Authenticated Recruiter (`COMPANY`) |
| `PATCH` | `/api/company/jobs/:id/status` | Publish, close, or draft job vacancy (`status: PUBLISHED \| CLOSED \| DRAFT`) | Authenticated Recruiter (`COMPANY`) |
| `DELETE` | `/api/company/jobs/:id` | Permanently remove job vacancy owned by the company | Authenticated Recruiter (`COMPANY`) |
| `GET` | `/api/company/applications` | List candidate applications submitted strictly to this company's jobs (filters: `jobId`, `status`) | Authenticated Recruiter (`COMPANY`) |
| `GET` | `/api/company/applications/:id` | Retrieve full candidate dossier including immutable CV snapshot, verified skills, academic background, and match score | Authenticated Recruiter (`COMPANY`) |
| `PATCH` | `/api/company/applications/:id/status` | Advance candidate hiring stage (`SUBMITTED`, `UNDER_REVIEW`, `SHORTLISTED`, `SELECTED`, `REJECTED`) and record recruiter decision notes in `ApplicationStatusHistory` | Authenticated Recruiter (`COMPANY`) |

### Cross-Company Security & Authorization Architecture
1. **Server-Side Isolation:** Recruiter identity is resolved exclusively via authenticated JWT token claims (`req.user.userId`). Service queries automatically map `userId -> company.id`.
2. **Resource Ownership Verification:** Every job mutation and deletion checks `job.companyId === company.id`. If a recruiter attempts to access another organization's job, a `403 Forbidden` (`FORBIDDEN`) error is immediately thrown.
3. **Applicant Scoping:** A company cannot query or view applicants for jobs owned by other organizations. Even when querying `/api/company/applications?jobId=...`, the system verifies that the specified `jobId` belongs to the requesting company.
4. **Role Enforcement:** Student and unauthorized users attempting to invoke any `/api/company/*` endpoint receive a `403 Forbidden` error.

---

## 8. Administration & Platform Audit (`/api/admin`, `/api/audit`)

| Method | Endpoint | Description | Role / Auth |
|---|---|---|---|
| `GET` | `/api/admin/users` | List platform users with role filters and status | Admin, Owner |
| `PATCH` | `/api/admin/users/:id/status` | Suspend or activate user account | Admin, Owner |
| `GET` | `/api/admin/metrics` | System statistics (total users, jobs, courses, apps) | Admin, Owner |
| `GET` | `/api/audit/logs` | Query system audit trails with actor, action, timestamp | Admin, Owner |
| `POST` | `/api/admin/admins` | Grant or revoke admin privileges | Owner Only |
