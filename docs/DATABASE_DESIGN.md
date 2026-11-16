# CareerNexus - Database Design & Data Modeling Specification

**Target DBMS:** PostgreSQL (v14+) / Prisma ORM  
**Version:** 1.0.0  

---

## 1. Entity Relationship Overview

The database design adheres to Third Normal Form (3NF) while ensuring optimized read performance for job searches and real-time dashboard analytics.

```
                    ┌─────────────────┐
                    │      User       │
                    │ (id, email, ...)│
                    └────────┬────────┘
                             │ 1:1
              ┌──────────────┴──────────────┐
              │                             │
              ▼                             ▼
   ┌────────────────────┐        ┌────────────────────┐
   │   StudentProfile   │        │   CompanyProfile   │
   │ (user_id, gpa, ...)│        │ (user_id, name, ..)│
   └──────────┬─────────┘        └──────────┬─────────┘
              │                             │
    ┌─────────┼──────────┐                  │ 1:N
    │ 1:N     │ 1:N      │ 1:N              ▼
    ▼         ▼          ▼       ┌────────────────────┐
┌────────┐ ┌────────┐ ┌────────┐ │        Job         │
│Educat. │ │ Skills │ │Projects│ │ (company_id, title)│
└────────┘ └────────┘ └────────┘ └──────────┬─────────┘
                                            │
                                            │ 1:N
                                            ▼
   ┌────────────────────┐        ┌────────────────────┐
   │       Course       │        │   JobApplication   │
   │ (id, price, tags)  │        │ (student_id, job_id│
   └──────────┬─────────┘        │  status, cv_data)  │
              │                  └────────────────────┘
              │ 1:N
              ▼
   ┌────────────────────┐        ┌────────────────────┐
   │    Enrollment      │        │      Payment       │
   │ (student, course,  │◄───────┤ (student, course,  │
   │  status, progress) │        │  amount, ref_no)   │
   └────────────────────┘        └────────────────────┘
```

---

## 2. Relational Schema Definitions (21 Models)

The system defines 21 normalized models mapped in PostgreSQL via Prisma:

1. **`User` (`users`):** Root authentication record with UUID primary key, unique email, bcrypt `passwordHash`, `Role` (`JOB_SEEKER`, `COMPANY`, `ADMIN`, `OWNER`, `GATEWAY`), and account lifecycle `status`.
2. **`JobSeekerProfile` (`job_seeker_profiles`):** 1:1 extension of User storing university, major, graduation year, GPA, target role, phone, and headline.
3. **`Company` (`companies`):** 1:1 extension of User storing company name, industry, size, website, verified status, and logo.
4. **`Education` (`educations`):** 1:N with JobSeekerProfile tracking institution, degree, field of study, start/end dates, GPA, and academic achievements.
5. **`Skill` (`skills`):** Global standardized taxonomy of technical, soft, language, and tool competencies with unique name constraint.
6. **`JobSeekerSkill` (`job_seeker_skills`):** Join model linking JobSeekerProfile to Skill with `Proficiency` (`BEGINNER`, `INTERMEDIATE`, `ADVANCED`, `EXPERT`) and years of experience. Unique constraint on `[jobSeekerId, skillId]`.
7. **`Project` (`projects`):** 1:N with JobSeekerProfile tracking title, description, tech stack, live demo URL, repository URL, and dates.
8. **`Certification` (`certifications`):** 1:N with JobSeekerProfile tracking credential name, issuing organization, issue date, expiration, and verification URL.
9. **`CareerGoal` (`career_goals`):** 1:N with JobSeekerProfile tracking target role, target industry, planned timeline, and milestones.
10. **`CV` (`cvs`):** Dynamic CV configuration and snapshot storage with customizable template, selected education, projects, skills, and summary.
11. **`Job` (`jobs`):** Job listings published by Company with employment type, salary range, location, requirements, responsibilities, and deadline.
12. **`JobSkill` (`job_skills`):** Join model linking Job to required Skill taxonomy with required proficiency and mandatory flag. Unique constraint on `[jobId, skillId]`.
13. **`Application` (`applications`):** Job application submission linking Job and JobSeekerProfile. Includes immutable `cvSnapshot` (JSON), cover letter, match score, and status. Unique constraint on `[jobId, jobSeekerId]`.
14. **`ApplicationStatusHistory` (`application_status_history`):** Complete audit trail of application state changes with timestamp, updated by actor, and reviewer feedback.
15. **`Bookmark` (`bookmarks`):** Saved jobs for Job Seekers. Unique constraint on `[jobSeekerId, jobId]`.
16. **`Course` (`courses`):** Learning catalog items with category, level, instructor, duration, price, syllabus, and publish flag.
17. **`Enrollment` (`enrollments`):** Course progress tracking with progress percentage (0-100), status, completed lessons, and certificate issuance date. Unique constraint on `[jobSeekerId, courseId]`.
18. **`Payment` (`payments`):** Transaction records for paid course enrollments with unique `transactionRef`, gateway provider, amount, currency, and payment status.
19. **`AIRecommendation` (`ai_recommendations`):** Cache and audit log of AI-generated career insights, skill gap analyses, job matching scores, and course recommendations.
20. **`Admin` (`admins`):** 1:1 extension of User for university administrators and platform owners with department and privileged permissions.
21. **`AuditLog` (`audit_logs`):** Immutable security event log recording actor ID, action name, target entity, IP address, and metadata payload.

---

## 3. Business Rule Integrity & Constraints

- **BR-01 (Single Application Constraint):** `Application` enforces `@@unique([jobId, jobSeekerId])` ensuring a student cannot apply twice to the same job opening.
- **BR-02 (Single Enrollment Constraint):** `Enrollment` enforces `@@unique([jobSeekerId, courseId])` preventing duplicate enrollments.
- **BR-03 (Cascade Referential Integrity):** Profile tables, skills, projects, educations, and goals cascade delete if the parent User account is expunged.
- **BR-04 (Restricted Financial Integrity):** Payments enforce `onDelete: Restrict` on Course and JobSeekerProfile relations to maintain immutable financial records for accounting and audit compliance.
- **BR-05 (Indexed Query Optimization):** B-Tree indexes placed on `User.email`, `Job.status`, `Job.companyId`, `Application.status`, `Course.category`, and `AuditLog.actorId`.
