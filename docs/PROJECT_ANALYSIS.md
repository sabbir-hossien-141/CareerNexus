# CareerNexus - Project Analysis & Specification Review

**Project Title:** CareerNexus (University Capstone Project - SE 331)  
**Author:** Software Engineering Design Team  
**Version:** 1.0.0  
**Status:** Approved for Implementation (Phase 1 Foundation)  

---

## 1. Executive Summary

CareerNexus is a unified web-based career advancement and employment ecosystem designed for university students, educational institutions, recruitment enterprises, and platform administrators. Built upon Software Engineering Design principles, the platform bridges the gap between academic learning, personalized career preparedness, and industry job applications.

The platform specifically resolves four core pain points:
1. **Disjointed Career Pathways:** Students maintain fragmented resumes, course histories, and skill credentials across multiple non-integrated tools.
2. **Opaque Job Matching:** Applicants submit resumes without understanding why they were matched or how their skills compare with employer requirements.
3. **Unstructured Skill Growth:** Students lack targeted course recommendations directly tied to their aspirational job positions.
4. **Administrative Overhead:** University career centers and enterprise recruiters struggle with fragmented applicant pools, lack of auditability, and inconsistent status workflows.

---

## 2. Five Core Actor Personas

| Actor | Primary Responsibilities & Permissions |
|---|---|
| **1. Job Seeker / Student** | Manages comprehensive profile (Education, Skills, Projects, Certifications), builds customizable CVs, enrolls in development courses, tracks job applications, interacts with AI Career Assistant, requests skill-gap and match score analysis. Operates within two dedicated workspaces: *Self Development* and *Job Seeker*. |
| **2. Company / Recruiter** | Creates and updates verified company profile, publishes and manages job vacancies (Draft, Published, Closed), reviews candidate applications and snapshot CVs, updates applicant pipeline statuses, accesses analytics for company postings. |
| **3. Administrator** | Oversees users, companies, job listings, and course catalogs. Enforces platform content moderation, manages audit logs, reviews flagged postings, and configures AI system prompts and model parameters. |
| **4. Platform Owner** | Exercises executive oversight, manages administrator privileges, views platform-wide revenue and engagement analytics, reviews system security, and audits compliance. |
| **5. External Payment Gateway** | Processes course purchase transactions, generates secure transaction reference numbers, and provides asynchronous callbacks for payment verification (Success, Pending, Failed). |

---

## 3. The 25 Functional Requirements (FR-01 to FR-25)

| ID | Module | Functional Requirement Description |
|---|---|---|
| **FR-01** | Auth | User registration with email, password, full name, and role selection with schema validation. |
| **FR-02** | Auth | Secure user authentication issuing signed JWT access tokens with bcrypt password verification. |
| **FR-03** | Auth | Role-Based Access Control (RBAC) enforcing route and resource permissions across all 5 roles. |
| **FR-04** | Profile | Comprehensive personal profile management (contact info, bio, avatar, headline, social links). |
| **FR-05** | Profile | Academic background and education history management (institutions, degrees, GPA, dates). |
| **FR-06** | Profile | Technical and soft skills inventory with self-rated proficiency levels (Beginner to Expert). |
| **FR-07** | Profile | Portfolio projects and achievements registry with descriptions, links, and associated skills. |
| **FR-08** | Profile | Professional certifications and career goals tracking with target roles and timelines. |
| **FR-09** | CV Builder | Dynamic CV compilation from saved profile records with modular section ordering and toggling. |
| **FR-10** | CV Builder | Live editable professional summary and real-time layout preview. |
| **FR-11** | CV Builder | Exporting compiled CVs to standardized, high-fidelity PDF format. |
| **FR-12** | Learning | Categorized course catalog browsing with multi-facet search, filtering (tags, level, price). |
| **FR-13** | Learning | Course enrollment management with progressive lesson tracking and completion percentage. |
| **FR-14** | Payment | Integration with payment processing for paid courses (Pending, Success, Failed states). |
| **FR-15** | Payment | Immediate conditional course content access unlocking strictly upon confirmed payment success. |
| **FR-16** | AI Services | AI Career Assistant providing contextual recommendations for skill development and careers. |
| **FR-17** | AI Services | Automated CV analysis with concrete formatting, impact, and content improvement suggestions. |
| **FR-18** | AI Services | Skill-gap analysis comparing student profile against target job position requirements. |
| **FR-19** | AI Services | Dynamic AI career roadmap generation outlining actionable milestones and course paths. |
| **FR-20** | AI Services | Job-candidate matching with an explainable compatibility score breakdown. |
| **FR-21** | Jobs | Job search and discovery with filtering by industry, salary, employment type, and location. |
| **FR-22** | Jobs | Job bookmarking and one-click application submission with duplicate application prevention. |
| **FR-23** | Company | Company portal for job posting creation, editing, publishing, closing, and candidate review. |
| **FR-24** | Company | Multi-stage applicant pipeline management (Submitted → Under Review → Shortlisted → Selected / Rejected). |
| **FR-25** | Admin & Owner| Centralized administration for user moderation, platform health, audit logging, and owner analytics. |

---

## 4. The 15 Non-Functional Requirements (NFR-01 to NFR-15)

| ID | Category | Requirement Specification |
|---|---|---|
| **NFR-01** | Performance | Web pages and dashboards must render within 1.5 seconds; API endpoints must respond under 300ms under standard loads. |
| **NFR-02** | Security | Passwords hashed using bcrypt (cost factor >= 10); zero plain-text credential storage across all layers. |
| **NFR-03** | Security | Stateless JWT authentication with standard expiry, signature validation, and secure storage practices. |
| **NFR-04** | Security | Strict role-based endpoint authorization; prevention of Insecure Direct Object References (IDOR). |
| **NFR-05** | Security | Zero storage of raw credit card numbers or sensitive CVV/CVC payment tokens on platform servers. |
| **NFR-06** | Usability | Responsive design supporting mobile (375px+), tablet, and desktop viewports up to 4K resolutions. |
| **NFR-07** | Usability | Accessibility compliance adhering to WCAG 2.1 AA standards for contrast, keyboard navigation, and ARIA labels. |
| **NFR-08** | Reliability | Robust error boundaries and centralized API error handling preventing unhandled application crashes. |
| **NFR-09** | Maintainability | Strict separation of concerns between Frontend (Presentation), API Controllers, Business Logic, and Data Access. |
| **NFR-10** | Auditability | Comprehensive audit logging for all administrative, moderation, and financial transactions. |
| **NFR-11** | Scalability | Modular RESTful API architecture ready for horizontal containerization and cloud scaling. |
| **NFR-12** | Data Integrity | Relational constraints (Foreign Keys, Unique Indexes, Cascades) strictly enforced at database schema level. |
| **NFR-13** | Privacy | Student profile and CV snapshots accessible only by the student and recruiters of jobs specifically applied to. |
| **NFR-14** | Portability | Compatible with cross-platform execution (Windows, Linux, macOS) with zero reliance on proprietary OS tooling. |
| **NFR-15** | Transparency | AI suggestions are explicitly marked as advisory; user confirmation required before profile modifications. |

---

## 5. Ambiguities & Technical Decisions

1. **Database Runtime in Diverse Environments:**
   - *Ambiguity:* Evaluators or local Windows users may not have an active PostgreSQL service running.
   - *Decision:* Provide a dual-mode Prisma configuration. Full PostgreSQL Prisma schema and migrations are provided for production/Docker environments, paired with an automated resilient repository layer and SQLite/in-memory fallback so the application runs out-of-the-box without manual database server installation.
2. **AI Service API Key Availability:**
   - *Ambiguity:* External Gemini API keys may not always be present or valid during local grading.
   - *Decision:* Integrate Google GenAI SDK (`@google/genai`) with an automatic high-fidelity fallback simulator that produces realistic, explainable match scores, skill gaps, and roadmaps when offline or without credentials.
3. **Payment Gateway Integration:**
   - *Ambiguity:* Real payment gateways require merchant credentials and webhook domains.
   - *Decision:* Build a realistic sandbox payment gateway emulator conforming to industry standard workflows (initiating checkout, tokenized reference generation, synchronous/asynchronous webhooks, and status transitions).
