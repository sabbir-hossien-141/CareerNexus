import { prisma, isDatabaseConnected } from '../config/db';
import { AppError } from '../middleware/errorHandler';
import { profileService } from './profile.service';
import { cvService } from './cv.service';
import { jobMatchingService, MatchAnalysisResult } from './job_matching.service';
import { randomUUID } from 'crypto';

export interface JobEntity {
  id: string;
  companyId: string;
  companyName: string;
  companyLogo?: string;
  companyIndustry?: string;
  companyLocation?: string;
  companyVerified?: boolean;
  title: string;
  description: string;
  requirements?: string;
  responsibilities?: string;
  employmentType: string;
  location: string;
  salaryMin?: number;
  salaryMax?: number;
  currency: string;
  deadline: string;
  status: 'DRAFT' | 'PUBLISHED' | 'CLOSED';
  requiredSkills: Array<{
    name: string;
    minProficiency: string;
    isRequired: boolean;
  }>;
  createdAt: string;
  updatedAt: string;
  // Dynamic fields for authenticated student and company
  isBookmarked?: boolean;
  hasApplied?: boolean;
  applicationId?: string;
  applicationStatus?: string;
  matchScore?: number;
  matchAnalysis?: MatchAnalysisResult;
  category?: string;
  applicantsCount?: number;
}

export interface BookmarkEntity {
  id: string;
  jobId: string;
  jobSeekerId: string;
  createdAt: string;
}

export interface ApplicationStatusHistoryEntity {
  id: string;
  applicationId: string;
  previousStatus: string;
  newStatus: string;
  changedByUserId?: string;
  notes?: string;
  createdAt: string;
}

export interface ApplicationEntity {
  id: string;
  jobId: string;
  jobSeekerId: string;
  userId: string;
  status: 'SUBMITTED' | 'UNDER_REVIEW' | 'SHORTLISTED' | 'SELECTED' | 'REJECTED';
  coverLetter?: string;
  cvSnapshot?: any;
  matchScore?: number;
  matchAnalysis?: any;
  createdAt: string;
  updatedAt: string;
  job?: JobEntity;
  statusHistory?: ApplicationStatusHistoryEntity[];
  applicantName?: string;
  applicantEmail?: string;
  applicantRole?: string;
  applicantSkills?: any[];
  applicantEducation?: any[];
}

// In-Memory fallback stores for development resilience
export const inMemoryJobs: JobEntity[] = [
  {
    id: 'job_01',
    companyId: 'comp_01',
    companyName: 'TechCorp Cloud Solutions',
    companyLogo: 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=120&auto=format&fit=crop&q=80',
    companyIndustry: 'Enterprise Cloud & AI',
    companyLocation: 'Seattle, WA',
    companyVerified: true,
    title: 'Associate Full-Stack Software Engineer',
    description: 'We are seeking an ambitious Junior or Associate Full-Stack Engineer to join our core cloud platform squad. You will build user-facing enterprise management portals with React and develop scalable microservices with Node.js and PostgreSQL.',
    requirements: 'Solid understanding of React, TypeScript, Express/Node.js, and SQL database design. Eagerness to collaborate in agile sprints and write automated tests.',
    responsibilities: 'Build reusable UI component systems, implement performant RESTful APIs, participate in pull request code reviews, and monitor deployment health.',
    employmentType: 'FULL_TIME',
    location: 'Seattle, WA (Hybrid / 2 Days Remote)',
    salaryMin: 92000,
    salaryMax: 115000,
    currency: 'USD',
    deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'PUBLISHED',
    requiredSkills: [
      { name: 'React', minProficiency: 'INTERMEDIATE', isRequired: true },
      { name: 'TypeScript', minProficiency: 'INTERMEDIATE', isRequired: true },
      { name: 'Node.js', minProficiency: 'INTERMEDIATE', isRequired: true },
      { name: 'PostgreSQL', minProficiency: 'INTERMEDIATE', isRequired: true },
      { name: 'Docker', minProficiency: 'BEGINNER', isRequired: false },
    ],
    createdAt: new Date('2026-10-20').toISOString(),
    updatedAt: new Date('2026-10-20').toISOString(),
  },
  {
    id: 'job_02',
    companyId: 'comp_02',
    companyName: 'Fintech Vanguard',
    companyLogo: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=120&auto=format&fit=crop&q=80',
    companyIndustry: 'Financial Technologies & Banking',
    companyLocation: 'Remote (US & Canada)',
    companyVerified: true,
    title: 'Frontend Developer - Design Systems',
    description: 'Join our dedicated Design System engineering team creating enterprise financial UI components with strict WCAG AA accessibility standards, responsive tokens, and zero performance lag.',
    requirements: 'Expert knowledge of modern React 19, TypeScript, Tailwind CSS, semantic HTML, and automated component testing with Jest and Playwright.',
    responsibilities: 'Maintain our shared multi-brand design tokens, build accessible web components, and guide product teams on design system adoption.',
    employmentType: 'FULL_TIME',
    location: 'Remote (US & Canada)',
    salaryMin: 88000,
    salaryMax: 105000,
    currency: 'USD',
    deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'PUBLISHED',
    requiredSkills: [
      { name: 'React', minProficiency: 'ADVANCED', isRequired: true },
      { name: 'TypeScript', minProficiency: 'INTERMEDIATE', isRequired: true },
      { name: 'Tailwind CSS', minProficiency: 'ADVANCED', isRequired: true },
      { name: 'Accessibility (WCAG)', minProficiency: 'INTERMEDIATE', isRequired: true },
      { name: 'REST APIs', minProficiency: 'INTERMEDIATE', isRequired: false },
    ],
    createdAt: new Date('2026-10-25').toISOString(),
    updatedAt: new Date('2026-10-25').toISOString(),
  },
  {
    id: 'job_03',
    companyId: 'comp_03',
    companyName: 'Synthetix Cognitive Labs',
    companyLogo: 'https://images.unsplash.com/photo-1572021335469-31706a17aaef?w=120&auto=format&fit=crop&q=80',
    companyIndustry: 'Artificial Intelligence & Generative Solutions',
    companyLocation: 'San Francisco, CA',
    companyVerified: true,
    title: 'AI Product Specialist & Web Developer',
    description: 'Synthetix is bridging generative foundation models with intuitive developer tools. We are looking for a developer passionate about LLM engineering, structured output schemas, and dynamic client experiences.',
    requirements: 'Proficiency in TypeScript, Gemini API or LLM SDK integration, Node.js backend orchestration, and reactive frontend state management.',
    responsibilities: 'Develop generative assistant interfaces, architect resilient fallback systems for API calls, and build interactive documentation apps.',
    employmentType: 'FULL_TIME',
    location: 'San Francisco, CA (Hybrid)',
    salaryMin: 98000,
    salaryMax: 125000,
    currency: 'USD',
    deadline: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'PUBLISHED',
    requiredSkills: [
      { name: 'TypeScript', minProficiency: 'INTERMEDIATE', isRequired: true },
      { name: 'Gemini AI API', minProficiency: 'INTERMEDIATE', isRequired: true },
      { name: 'React', minProficiency: 'INTERMEDIATE', isRequired: true },
      { name: 'Node.js', minProficiency: 'INTERMEDIATE', isRequired: true },
      { name: 'PostgreSQL', minProficiency: 'BEGINNER', isRequired: false },
    ],
    createdAt: new Date('2026-10-28').toISOString(),
    updatedAt: new Date('2026-10-28').toISOString(),
  },
  {
    id: 'job_04',
    companyId: 'comp_01',
    companyName: 'TechCorp Cloud Solutions',
    companyLogo: 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=120&auto=format&fit=crop&q=80',
    companyIndustry: 'Enterprise Cloud & AI',
    companyLocation: 'Seattle, WA',
    companyVerified: true,
    title: 'Cloud DevOps Intern (Summer 2026)',
    description: 'Gain real-world engineering experience with Kubernetes, CI/CD GitHub Actions pipelines, multi-region cloud deployment, and infrastructure monitoring.',
    requirements: 'Enrolled in a Computer Science or related degree program. Basic familiarity with Linux, Docker, and shell scripting.',
    responsibilities: 'Automate build pipelines, assist in Docker containerization of microservices, and configure alerting metrics.',
    employmentType: 'INTERNSHIP',
    location: 'Seattle, WA / Remote',
    salaryMin: 45000,
    salaryMax: 55000,
    currency: 'USD',
    deadline: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'PUBLISHED',
    requiredSkills: [
      { name: 'Docker', minProficiency: 'BEGINNER', isRequired: true },
      { name: 'Git & GitHub', minProficiency: 'INTERMEDIATE', isRequired: true },
      { name: 'Node.js', minProficiency: 'BEGINNER', isRequired: false },
    ],
    createdAt: new Date('2026-11-01').toISOString(),
    updatedAt: new Date('2026-11-01').toISOString(),
  },
  {
    id: 'job_closed_01',
    companyId: 'comp_02',
    companyName: 'Fintech Vanguard',
    title: 'Senior Cryptographic Architect (Closed Vacancy)',
    description: 'Archived position for historical validation.',
    employmentType: 'FULL_TIME',
    location: 'Remote',
    currency: 'USD',
    deadline: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), // Expired
    status: 'CLOSED',
    requiredSkills: [{ name: 'Security', minProficiency: 'EXPERT', isRequired: true }],
    createdAt: new Date('2026-08-01').toISOString(),
    updatedAt: new Date('2026-09-01').toISOString(),
  },
];

export const inMemoryBookmarks: BookmarkEntity[] = [
  {
    id: 'bmk_01',
    jobId: 'job_03',
    jobSeekerId: 'usr_student_01',
    createdAt: new Date('2026-11-02').toISOString(),
  },
];

export const inMemoryApplications: ApplicationEntity[] = [
  {
    id: 'app_01',
    jobId: 'job_01',
    jobSeekerId: 'usr_student_01',
    userId: 'usr_student_01',
    status: 'SHORTLISTED',
    coverLetter: 'Dear TechCorp Cloud Solutions team,\n\nI am thrilled to apply for the Associate Full-Stack Software Engineer position. As a senior CS student proficient in React, TypeScript, and PostgreSQL with a 3.88 GPA, I am eager to contribute to your enterprise platform squad.',
    matchScore: 94,
    createdAt: new Date('2026-10-30').toISOString(),
    updatedAt: new Date('2026-11-03').toISOString(),
    statusHistory: [
      {
        id: 'hist_01',
        applicationId: 'app_01',
        previousStatus: 'SUBMITTED',
        newStatus: 'SUBMITTED',
        changedByUserId: 'usr_student_01',
        notes: 'Initial application submitted with verified CV snapshot',
        createdAt: new Date('2026-10-30').toISOString(),
      },
      {
        id: 'hist_02',
        applicationId: 'app_01',
        previousStatus: 'SUBMITTED',
        newStatus: 'UNDER_REVIEW',
        changedByUserId: 'recruiter_01',
        notes: 'Resume screened by talent acquisition team',
        createdAt: new Date('2026-11-01').toISOString(),
      },
      {
        id: 'hist_03',
        applicationId: 'app_01',
        previousStatus: 'UNDER_REVIEW',
        newStatus: 'SHORTLISTED',
        changedByUserId: 'recruiter_01',
        notes: 'Shortlisted for technical live coding interview',
        createdAt: new Date('2026-11-03').toISOString(),
      },
    ],
  },
  {
    id: 'app_02',
    jobId: 'job_02',
    jobSeekerId: 'usr_student_01',
    userId: 'usr_student_01',
    status: 'UNDER_REVIEW',
    coverLetter: 'Dear Fintech Vanguard hiring squad,\n\nI am writing to apply for the Frontend Developer - Design Systems position. My portfolio projects demonstrate deep expertise in accessible design systems with React and Tailwind CSS.',
    matchScore: 89,
    createdAt: new Date('2026-11-02').toISOString(),
    updatedAt: new Date('2026-11-04').toISOString(),
    statusHistory: [
      {
        id: 'hist_04',
        applicationId: 'app_02',
        previousStatus: 'SUBMITTED',
        newStatus: 'SUBMITTED',
        changedByUserId: 'usr_student_01',
        notes: 'Application received via CareerNexus',
        createdAt: new Date('2026-11-02').toISOString(),
      },
      {
        id: 'hist_05',
        applicationId: 'app_02',
        previousStatus: 'SUBMITTED',
        newStatus: 'UNDER_REVIEW',
        changedByUserId: 'recruiter_02',
        notes: 'Portfolio review in progress by Staff Design Engineer',
        createdAt: new Date('2026-11-04').toISOString(),
      },
    ],
  },
];

export const inMemoryStatusHistory: ApplicationStatusHistoryEntity[] = [
  ...inMemoryApplications.flatMap((a) => a.statusHistory || []),
];

export const jobService = {
  /**
   * 1. Search and list published jobs with filters & candidate matching
   */
  async listJobs(
    filters: {
      keyword?: string;
      skill?: string;
      skills?: string[];
      employmentType?: string;
      location?: string;
      salaryMin?: number;
      salaryMax?: number;
      status?: string;
      deadline?: string | Date;
      availableOnly?: boolean;
    } = {},
    userId?: string
  ): Promise<JobEntity[]> {
    let candidateProfile: any = null;
    if (userId) {
      try {
        candidateProfile = await profileService.getProfile(userId);
      } catch (err) {
        // Continue un-annotated if profile retrieval fails
      }
    }

    // Filter memory jobs (or DB jobs)
    const requiredStatus = filters.status || 'PUBLISHED';
    let filtered = inMemoryJobs.filter((job) => {
      if (requiredStatus !== 'ALL' && job.status !== requiredStatus) {
        return false;
      }

      // Keyword text search across title, description, company, requirements
      if (filters.keyword && filters.keyword.trim()) {
        const q = filters.keyword.toLowerCase().trim();
        const matches =
          job.title.toLowerCase().includes(q) ||
          job.companyName.toLowerCase().includes(q) ||
          job.description.toLowerCase().includes(q) ||
          (job.requirements && job.requirements.toLowerCase().includes(q)) ||
          job.requiredSkills.some((s) => s.name.toLowerCase().includes(q));
        if (!matches) return false;
      }

      // Skill filter
      const filterSkills = filters.skills || (filters.skill ? [filters.skill] : []);
      if (filterSkills.length > 0) {
        const hasSkill = filterSkills.some((fSkill) =>
          job.requiredSkills.some((js) => js.name.toLowerCase() === fSkill.toLowerCase())
        );
        if (!hasSkill) return false;
      }

      // Employment Type filter
      if (filters.employmentType && filters.employmentType !== 'ALL') {
        if (job.employmentType !== filters.employmentType) return false;
      }

      // Location filter
      if (filters.location && filters.location !== 'ALL') {
        const locFilter = filters.location.toLowerCase();
        if (locFilter === 'remote') {
          if (!job.location.toLowerCase().includes('remote')) return false;
        } else {
          if (!job.location.toLowerCase().includes(locFilter)) return false;
        }
      }

      // Salary filter
      if (filters.salaryMin !== undefined && filters.salaryMin > 0) {
        if (job.salaryMax && job.salaryMax < filters.salaryMin) return false;
      }
      if (filters.salaryMax !== undefined && filters.salaryMax > 0) {
        if (job.salaryMin && job.salaryMin > filters.salaryMax) return false;
      }

      // Deadline filter (only jobs with deadline on or after target)
      if (filters.deadline) {
        const targetDeadline = new Date(filters.deadline).getTime();
        const jobDeadline = new Date(job.deadline).getTime();
        if (jobDeadline < targetDeadline) return false;
      }

      // Available only filter (published and not expired)
      if (filters.availableOnly) {
        const jobDeadline = new Date(job.deadline).getTime();
        if (jobDeadline <= Date.now() || job.status !== 'PUBLISHED') return false;
      }

      return true;
    });

    // Annotate jobs with student state (match score, bookmarked, applied)
    return filtered.map((job) => {
      const isBookmarked = userId
        ? inMemoryBookmarks.some((b) => b.jobId === job.id && b.jobSeekerId === userId)
        : false;

      const userApp = userId
        ? inMemoryApplications.find((a) => a.jobId === job.id && (a.userId === userId || a.jobSeekerId === userId))
        : null;

      let matchAnalysis: MatchAnalysisResult | undefined = undefined;
      let matchScore: number | undefined = undefined;

      if (candidateProfile) {
        matchAnalysis = jobMatchingService.calculateMatch(
          {
            userId: userId || '',
            fullName: candidateProfile.fullName || candidateProfile.user?.fullName || '',
            targetRole: candidateProfile.targetRole,
            headline: candidateProfile.headline,
            location: candidateProfile.location,
            preferredLocation: candidateProfile.preferredLocation,
            education: candidateProfile.education,
            skills: candidateProfile.skills || [],
          },
          job
        );
        matchScore = matchAnalysis.matchScore;
      }

      return {
        ...job,
        isBookmarked,
        hasApplied: Boolean(userApp),
        applicationId: userApp?.id,
        applicationStatus: userApp?.status,
        matchScore,
        matchAnalysis,
      };
    });
  },

  /**
   * 2. Get Single Job by ID with Candidate Match Analysis
   */
  async getJobById(jobId: string, userId?: string): Promise<JobEntity> {
    const job = inMemoryJobs.find((j) => j.id === jobId);
    if (!job) {
      throw new AppError(`Job listing not found with ID: ${jobId}`, 404, 'NOT_FOUND');
    }

    let candidateProfile: any = null;
    if (userId) {
      try {
        candidateProfile = await profileService.getProfile(userId);
      } catch (err) {}
    }

    const isBookmarked = userId
      ? inMemoryBookmarks.some((b) => b.jobId === job.id && b.jobSeekerId === userId)
      : false;

    const userApp = userId
      ? inMemoryApplications.find((a) => a.jobId === job.id && (a.userId === userId || a.jobSeekerId === userId))
      : null;

    let matchAnalysis: MatchAnalysisResult | undefined = undefined;
    if (candidateProfile) {
      matchAnalysis = jobMatchingService.calculateMatch(
        {
          userId: userId!,
          fullName: candidateProfile.fullName || candidateProfile.user?.fullName || '',
          targetRole: candidateProfile.targetRole,
          headline: candidateProfile.headline,
          location: candidateProfile.location,
          preferredLocation: candidateProfile.preferredLocation,
          education: candidateProfile.education,
          skills: candidateProfile.skills || [],
        },
        job
      );
    }

    return {
      ...job,
      isBookmarked,
      hasApplied: Boolean(userApp),
      applicationId: userApp?.id,
      applicationStatus: userApp?.status,
      matchScore: matchAnalysis?.matchScore,
      matchAnalysis,
    };
  },

  /**
   * 3. Bookmarks Management (FR-19)
   */
  async addBookmark(userId: string, jobId: string): Promise<BookmarkEntity> {
    const job = inMemoryJobs.find((j) => j.id === jobId);
    if (!job) {
      throw new AppError('Cannot bookmark non-existent job listing', 404, 'NOT_FOUND');
    }

    // Check duplicate
    const existing = inMemoryBookmarks.find(
      (b) => b.jobId === jobId && b.jobSeekerId === userId
    );
    if (existing) {
      return existing; // Idempotent return
    }

    const newBookmark: BookmarkEntity = {
      id: `bmk_${randomUUID().slice(0, 8)}`,
      jobId,
      jobSeekerId: userId,
      createdAt: new Date().toISOString(),
    };

    inMemoryBookmarks.push(newBookmark);
    return newBookmark;
  },

  async removeBookmark(userId: string, jobId: string): Promise<boolean> {
    const index = inMemoryBookmarks.findIndex(
      (b) => b.jobId === jobId && b.jobSeekerId === userId
    );
    if (index >= 0) {
      inMemoryBookmarks.splice(index, 1);
      return true;
    }
    return false;
  },

  async getUserBookmarks(userId: string): Promise<JobEntity[]> {
    const userBmks = inMemoryBookmarks.filter((b) => b.jobSeekerId === userId);
    const jobIds = new Set(userBmks.map((b) => b.jobId));
    const all = await this.listJobs({ status: 'ALL' }, userId);
    return all.filter((j) => jobIds.has(j.id));
  },

  /**
   * 4. Application Submission (FR-20)
   */
  async submitApplication(
    userId: string,
    jobId: string,
    data: { coverLetter?: string; cvSnapshot?: any }
  ): Promise<ApplicationEntity> {
    const job = inMemoryJobs.find((j) => j.id === jobId);
    if (!job) {
      throw new AppError('Job listing not found', 404, 'NOT_FOUND');
    }

    // Rule: Job must be published
    if (job.status !== 'PUBLISHED') {
      throw new AppError('Applications are only accepted for PUBLISHED job vacancies', 400, 'JOB_NOT_PUBLISHED');
    }

    // Rule: Deadline must not have passed
    const deadlineDate = new Date(job.deadline);
    if (deadlineDate.getTime() < Date.now()) {
      throw new AppError('The application deadline for this job posting has expired', 400, 'DEADLINE_PASSED');
    }

    // Rule: Unique application check (@@unique([jobId, jobSeekerId]))
    const existingApp = inMemoryApplications.find(
      (a) => a.jobId === jobId && (a.userId === userId || a.jobSeekerId === userId)
    );
    if (existingApp) {
      throw new AppError('You have already submitted an application for this position', 409, 'DUPLICATE_APPLICATION');
    }

    // Retrieve candidate profile and CV snapshot
    const profile = await profileService.getProfile(userId);
    let cvConfig: any = null;
    try {
      const cvResult = await cvService.getCV(userId);
      cvConfig = cvResult?.cv;
    } catch (e) {}

    // Calculate match score snapshot
    const matchAnalysis = jobMatchingService.calculateMatch(
      {
        userId,
        fullName: profile.fullName || (profile as any).user?.fullName || 'Candidate',
        targetRole: profile.targetRole,
        headline: profile.headline,
        location: profile.location,
        preferredLocation: (profile as any).preferredLocation,
        education: profile.education,
        skills: profile.skills || [],
      },
      job
    );

    const applicationId = `app_${randomUUID().slice(0, 8)}`;
    const nowIso = new Date().toISOString();

    const initialHistory: ApplicationStatusHistoryEntity = {
      id: `hist_${randomUUID().slice(0, 8)}`,
      applicationId,
      previousStatus: 'SUBMITTED',
      newStatus: 'SUBMITTED',
      changedByUserId: userId,
      notes: 'Application submitted by candidate via CareerNexus portal',
      createdAt: nowIso,
    };

    const newApplication: ApplicationEntity = {
      id: applicationId,
      jobId,
      jobSeekerId: userId,
      userId,
      status: 'SUBMITTED',
      coverLetter: data.coverLetter?.trim() || 'Cover letter submitted with CareerNexus CV profile snapshot.',
      cvSnapshot: data.cvSnapshot || {
        candidateName: profile.fullName || 'Candidate',
        headline: profile.headline,
        summary: cvConfig?.summaryText || profile.summaryText,
        completenessScore: profile.profileStrength?.score || 100,
        skills: (profile.skills || []).map((s: any) => s.name),
        education: profile.education,
        projects: profile.projects,
        certifications: profile.certifications,
      },
      matchScore: matchAnalysis.matchScore,
      matchAnalysis,
      createdAt: nowIso,
      updatedAt: nowIso,
      job,
      statusHistory: [initialHistory],
    };

    inMemoryApplications.unshift(newApplication);
    inMemoryStatusHistory.push(initialHistory);

    return newApplication;
  },

  /**
   * 5. Application Tracking: Candidate list all applications (FR-21)
   */
  async getUserApplications(userId: string): Promise<ApplicationEntity[]> {
    const apps = inMemoryApplications.filter(
      (a) => a.userId === userId || a.jobSeekerId === userId
    );

    // Hydrate job details and status history
    return apps.map((app) => {
      const job = inMemoryJobs.find((j) => j.id === app.jobId);
      const history = inMemoryStatusHistory.filter((h) => h.applicationId === app.id);
      return {
        ...app,
        job,
        statusHistory: history.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
      };
    });
  },

  /**
   * 6. Application Status Transitions (FR-21)
   */
  async updateApplicationStatus(
    applicationId: string,
    newStatus: string,
    actorUserId: string,
    notes?: string
  ): Promise<ApplicationEntity> {
    const validStatuses = ['SUBMITTED', 'UNDER_REVIEW', 'SHORTLISTED', 'SELECTED', 'REJECTED'];
    if (!validStatuses.includes(newStatus)) {
      throw new AppError(`Invalid application status: ${newStatus}. Must be one of ${validStatuses.join(', ')}`, 400, 'INVALID_STATUS');
    }

    const app = inMemoryApplications.find((a) => a.id === applicationId);
    if (!app) {
      throw new AppError(`Application not found with ID: ${applicationId}`, 404, 'NOT_FOUND');
    }

    const previousStatus = app.status;
    const nowIso = new Date().toISOString();

    app.status = newStatus as any;
    app.updatedAt = nowIso;

    const historyRecord: ApplicationStatusHistoryEntity = {
      id: `hist_${randomUUID().slice(0, 8)}`,
      applicationId: app.id,
      previousStatus: previousStatus as any,
      newStatus: newStatus as any,
      changedByUserId: actorUserId,
      notes: notes || `Application status updated from ${previousStatus} to ${newStatus}`,
      createdAt: nowIso,
    };

    inMemoryStatusHistory.push(historyRecord);
    if (!app.statusHistory) app.statusHistory = [];
    app.statusHistory.push(historyRecord);

    return app;
  },
};
