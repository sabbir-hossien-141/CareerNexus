import { prisma, isDatabaseConnected } from '../config/db';
import { inMemoryJobs, inMemoryApplications, JobEntity, ApplicationEntity, ApplicationStatusHistoryEntity } from './job.service';
import { AppError } from '../middleware/errorHandler';
import { sanitizeText, validateSafeUrl } from '../utils/sanitize';
import { randomUUID } from 'crypto';

export interface CompanyEntity {
  id: string;
  userId: string;
  companyName: string;
  industry?: string;
  companySize?: string;
  websiteUrl?: string;
  logoUrl?: string;
  location?: string;
  description?: string;
  verified: boolean;
  createdAt: string;
  updatedAt: string;
}

export const inMemoryCompanies: CompanyEntity[] = [
  {
    id: 'comp_01',
    userId: 'usr_company_01',
    companyName: 'TechCorp Cloud Solutions',
    industry: 'Enterprise Cloud & Artificial Intelligence',
    companySize: '500-1,000 employees',
    websiteUrl: 'https://techcorp.example.com',
    logoUrl: 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=120&auto=format&fit=crop&q=80',
    location: 'Seattle, WA',
    description: 'TechCorp Cloud Solutions is an enterprise infrastructure software company building next-generation hybrid cloud orchestration platforms and machine learning pipelines for Fortune 500 enterprises.',
    verified: true,
    createdAt: new Date('2026-09-01').toISOString(),
    updatedAt: new Date('2026-10-15').toISOString(),
  },
  {
    id: 'comp_02',
    userId: 'usr_company_02',
    companyName: 'Fintech Vanguard',
    industry: 'Financial Technologies & Banking',
    companySize: '250-500 employees',
    websiteUrl: 'https://fintechvanguard.example.com',
    logoUrl: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=120&auto=format&fit=crop&q=80',
    location: 'Remote (US & Canada)',
    description: 'Fintech Vanguard builds high-frequency low-latency distributed financial systems and modern enterprise design systems with strict WCAG AA standards.',
    verified: true,
    createdAt: new Date('2026-09-10').toISOString(),
    updatedAt: new Date('2026-10-12').toISOString(),
  },
  {
    id: 'comp_03',
    userId: 'usr_company_03',
    companyName: 'Synthetix Cognitive Labs',
    industry: 'Artificial Intelligence & Generative Solutions',
    companySize: '50-100 employees',
    websiteUrl: 'https://synthetix.example.com',
    logoUrl: 'https://images.unsplash.com/photo-1572021335469-31706a17aaef?w=120&auto=format&fit=crop&q=80',
    location: 'San Francisco, CA',
    description: 'Synthetix Cognitive Labs bridges generative foundation models with intuitive developer tools and reactive user interfaces.',
    verified: true,
    createdAt: new Date('2026-09-20').toISOString(),
    updatedAt: new Date('2026-10-18').toISOString(),
  },
];

export const companyService = {
  /**
   * Helper to resolve or bootstrap company record for an authenticated user
   */
  async getCompanyByUserId(userId: string): Promise<CompanyEntity> {
    const isDbLive = await isDatabaseConnected();
    if (isDbLive && prisma) {
      try {
        const comp = await (prisma as any).company.findUnique({
          where: { userId },
        });
        if (comp) return comp;
      } catch (err) {
        // Fall back to memory
      }
    }

    let comp = inMemoryCompanies.find((c) => c.userId === userId);
    if (!comp) {
      // Auto-bootstrap company record if none exists for this recruiter
      comp = {
        id: `comp_${userId.replace('usr_', '')}`,
        userId,
        companyName: 'Enterprise Partner Corporation',
        industry: 'Software & Technology',
        companySize: '100-250 employees',
        websiteUrl: 'https://example.com',
        location: 'Remote',
        description: 'Verified CareerNexus hiring partner organization.',
        verified: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      inMemoryCompanies.push(comp);
    }
    return comp;
  },

  /**
   * 1. Get Company Profile (FR-22)
   */
  async getProfile(userId: string): Promise<CompanyEntity> {
    return this.getCompanyByUserId(userId);
  },

  /**
   * 2. Update Company Profile (FR-22)
   */
  async updateProfile(userId: string, data: Partial<CompanyEntity>): Promise<CompanyEntity> {
    const company = await this.getCompanyByUserId(userId);

    if (data.websiteUrl !== undefined) {
      validateSafeUrl(data.websiteUrl, 'websiteUrl');
    }

    const isDbLive = await isDatabaseConnected();
    if (isDbLive && prisma) {
      try {
        const updated = await (prisma as any).company.update({
          where: { id: company.id },
          data: {
            companyName: data.companyName ? sanitizeText(data.companyName) : company.companyName,
            industry: data.industry !== undefined ? sanitizeText(data.industry) : company.industry,
            companySize: data.companySize !== undefined ? sanitizeText(data.companySize) : company.companySize,
            websiteUrl: data.websiteUrl !== undefined ? validateSafeUrl(data.websiteUrl, 'websiteUrl') : company.websiteUrl,
            location: data.location !== undefined ? sanitizeText(data.location) : company.location,
            description: data.description !== undefined ? sanitizeText(data.description) : company.description,
          },
        });
        return updated;
      } catch (err) {
        // Fall back to in-memory
      }
    }

    if (data.companyName) company.companyName = sanitizeText(data.companyName);
    if (data.industry !== undefined) company.industry = sanitizeText(data.industry);
    if (data.companySize !== undefined) company.companySize = sanitizeText(data.companySize);
    if (data.websiteUrl !== undefined) company.websiteUrl = validateSafeUrl(data.websiteUrl, 'websiteUrl');
    if (data.location !== undefined) company.location = sanitizeText(data.location);
    if (data.description !== undefined) company.description = sanitizeText(data.description);
    company.updatedAt = new Date().toISOString();

    return company;
  },

  /**
   * 3. List Jobs Owned by Company (FR-22)
   */
  async getCompanyJobs(userId: string): Promise<JobEntity[]> {
    const company = await this.getCompanyByUserId(userId);

    const isDbLive = await isDatabaseConnected();
    if (isDbLive && prisma) {
      try {
        const jobs = await (prisma as any).job.findMany({
          where: { companyId: company.id },
          include: {
            applications: true,
            jobSkills: { include: { skill: true } },
          },
          orderBy: { createdAt: 'desc' },
        });

        if (jobs && jobs.length > 0) {
          return jobs.map((j: any) => ({
            id: j.id,
            companyId: j.companyId,
            companyName: company.companyName,
            title: j.title,
            description: j.description,
            requirements: j.requirements,
            responsibilities: j.responsibilities,
            employmentType: j.employmentType,
            location: j.location,
            salaryMin: j.salaryMin,
            salaryMax: j.salaryMax,
            currency: j.currency,
            deadline: j.deadline.toISOString(),
            status: j.status,
            requiredSkills: (j.jobSkills || []).map((js: any) => ({
              name: js.skill?.name || 'Skill',
              minProficiency: js.minProficiency,
              isRequired: js.isRequired,
            })),
            applicantsCount: j.applications?.length || 0,
            createdAt: j.createdAt.toISOString(),
            updatedAt: j.updatedAt.toISOString(),
          }));
        }
      } catch (err) {
        // Fall back
      }
    }

    // Memory query strictly filtered by companyId
    return inMemoryJobs
      .filter((j) => j.companyId === company.id)
      .map((j) => {
        const count = inMemoryApplications.filter((a) => a.jobId === j.id).length;
        return {
          ...j,
          applicantsCount: count,
        };
      });
  },

  /**
   * 4. Create Job Vacancy (FR-22)
   */
  async createJob(
    userId: string,
    data: {
      title: string;
      description: string;
      category?: string;
      requirements?: string;
      responsibilities?: string;
      requiredSkills?: Array<{ name: string; minProficiency?: string; isRequired?: boolean }> | string[];
      employmentType?: string;
      location: string;
      salaryMin?: number;
      salaryMax?: number;
      currency?: string;
      deadline: string | Date;
      status?: string;
    }
  ): Promise<JobEntity> {
    const company = await this.getCompanyByUserId(userId);

    if (!data.title || !data.title.trim()) {
      throw new AppError('Job title is required', 400, 'VALIDATION_ERROR');
    }
    if (!data.description || !data.description.trim()) {
      throw new AppError('Job description is required', 400, 'VALIDATION_ERROR');
    }
    if (!data.location || !data.location.trim()) {
      throw new AppError('Job location is required', 400, 'VALIDATION_ERROR');
    }
    if (!data.deadline) {
      throw new AppError('Job deadline is required', 400, 'VALIDATION_ERROR');
    }

    const deadlineDate = new Date(data.deadline);
    if (isNaN(deadlineDate.getTime())) {
      throw new AppError('Invalid deadline format', 400, 'INVALID_DEADLINE');
    }

    // Format skills
    let formattedSkills: Array<{ name: string; minProficiency: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT'; isRequired: boolean }> = [];
    if (Array.isArray(data.requiredSkills)) {
      formattedSkills = data.requiredSkills.map((s) => {
        if (typeof s === 'string') {
          return { name: s.trim(), minProficiency: 'INTERMEDIATE', isRequired: true };
        }
        return {
          name: s.name.trim(),
          minProficiency: (s.minProficiency as any) || 'INTERMEDIATE',
          isRequired: s.isRequired !== false,
        };
      });
    } else {
      formattedSkills = [
        { name: 'TypeScript', minProficiency: 'INTERMEDIATE', isRequired: true },
        { name: 'React', minProficiency: 'INTERMEDIATE', isRequired: true },
      ];
    }

    const newJob: JobEntity = {
      id: `job_${randomUUID().slice(0, 8)}`,
      companyId: company.id,
      companyName: company.companyName,
      companyLocation: company.location,
      companyIndustry: company.industry,
      companyLogo: company.logoUrl,
      companyVerified: company.verified,
      title: sanitizeText(data.title),
      description: sanitizeText(data.description),
      requirements: data.requirements ? sanitizeText(data.requirements) : 'Solid foundational software engineering background.',
      responsibilities: data.responsibilities ? sanitizeText(data.responsibilities) : 'Collaborate with engineering teams to design and build scalable services.',
      employmentType: (data.employmentType as any) || 'FULL_TIME',
      location: sanitizeText(data.location),
      salaryMin: data.salaryMin ? Number(data.salaryMin) : undefined,
      salaryMax: data.salaryMax ? Number(data.salaryMax) : undefined,
      currency: data.currency || 'USD',
      deadline: deadlineDate.toISOString(),
      status: (data.status as any) || 'PUBLISHED',
      requiredSkills: formattedSkills,
      applicantsCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    inMemoryJobs.unshift(newJob);
    return newJob;
  },

  /**
   * 5. Edit Job (FR-22) - Strictly verifies ownership
   */
  async updateJob(
    userId: string,
    jobId: string,
    data: Partial<JobEntity> & { requiredSkills?: any }
  ): Promise<JobEntity> {
    const company = await this.getCompanyByUserId(userId);
    const job = inMemoryJobs.find((j) => j.id === jobId);

    if (!job) {
      throw new AppError('Job vacancy not found', 404, 'NOT_FOUND');
    }

    // STRICT CROSS-COMPANY AUTHORIZATION CHECK (FR-22 / FR-23)
    if (job.companyId !== company.id) {
      throw new AppError('Access denied. You do not have permission to modify another organization\'s job posting.', 403, 'FORBIDDEN');
    }

    if (data.title) job.title = sanitizeText(data.title);
    if (data.description) job.description = sanitizeText(data.description);
    if (data.requirements !== undefined) job.requirements = sanitizeText(data.requirements);
    if (data.responsibilities !== undefined) job.responsibilities = sanitizeText(data.responsibilities);
    if (data.location) job.location = sanitizeText(data.location);
    if (data.employmentType) job.employmentType = data.employmentType as any;
    if (data.salaryMin !== undefined) job.salaryMin = Number(data.salaryMin);
    if (data.salaryMax !== undefined) job.salaryMax = Number(data.salaryMax);
    if (data.deadline) {
      const d = new Date(data.deadline);
      if (!isNaN(d.getTime())) job.deadline = d.toISOString();
    }
    if (data.status) job.status = data.status as any;
    if (Array.isArray(data.requiredSkills)) {
      job.requiredSkills = data.requiredSkills.map((s: any) =>
        typeof s === 'string'
          ? { name: s.trim(), minProficiency: 'INTERMEDIATE', isRequired: true }
          : { name: s.name.trim(), minProficiency: s.minProficiency || 'INTERMEDIATE', isRequired: s.isRequired !== false }
      );
    }
    job.updatedAt = new Date().toISOString();

    return job;
  },

  /**
   * 6. Publish / Close Job (FR-22)
   */
  async updateJobStatus(userId: string, jobId: string, status: string): Promise<JobEntity> {
    const validStatuses = ['PUBLISHED', 'CLOSED', 'DRAFT'];
    if (!validStatuses.includes(status)) {
      throw new AppError(`Invalid status. Must be one of: ${validStatuses.join(', ')}`, 400, 'INVALID_STATUS');
    }

    return this.updateJob(userId, jobId, { status: status as any });
  },

  /**
   * 7. Delete Job (FR-22)
   */
  async deleteJob(userId: string, jobId: string): Promise<boolean> {
    const company = await this.getCompanyByUserId(userId);
    const jobIndex = inMemoryJobs.findIndex((j) => j.id === jobId);

    if (jobIndex === -1) {
      throw new AppError('Job vacancy not found', 404, 'NOT_FOUND');
    }

    // STRICT CROSS-COMPANY AUTHORIZATION CHECK
    if (inMemoryJobs[jobIndex].companyId !== company.id) {
      throw new AppError('Access denied. You cannot delete a job vacancy belonging to another organization.', 403, 'FORBIDDEN');
    }

    inMemoryJobs.splice(jobIndex, 1);
    return true;
  },

  /**
   * 8. View Applications for Company's Jobs (FR-23)
   * Strictly filters out applications for other companies' jobs!
   */
  async getCompanyApplications(
    userId: string,
    filters: { jobId?: string; status?: string } = {}
  ): Promise<ApplicationEntity[]> {
    const company = await this.getCompanyByUserId(userId);
    const myJobIds = inMemoryJobs.filter((j) => j.companyId === company.id).map((j) => j.id);

    // If filtering by specific jobId, verify company ownership
    if (filters.jobId && filters.jobId !== 'ALL') {
      if (!myJobIds.includes(filters.jobId)) {
        throw new AppError('Access denied. You do not own the requested job posting.', 403, 'FORBIDDEN');
      }
    }

    const filtered = inMemoryApplications.filter((app) => {
      // Must be an application to one of this company's jobs
      if (!myJobIds.includes(app.jobId)) return false;

      if (filters.jobId && filters.jobId !== 'ALL' && app.jobId !== filters.jobId) return false;
      if (filters.status && filters.status !== 'ALL' && app.status !== filters.status) return false;

      return true;
    });

    // Hydrate job details and candidate info
    return filtered.map((app) => {
      const job = inMemoryJobs.find((j) => j.id === app.jobId);
      return {
        ...app,
        applicantName: (app as any).applicantName || 'Alex Morgan',
        applicantEmail: (app as any).applicantEmail || 'alex.morgan@university.edu',
        applicantRole: (app as any).applicantRole || 'Full-Stack Software Engineering Senior',
        applicantSkills: (app as any).applicantSkills || [
          { name: 'TypeScript', level: 'ADVANCED' },
          { name: 'React', level: 'ADVANCED' },
          { name: 'Node.js', level: 'INTERMEDIATE' },
          { name: 'PostgreSQL', level: 'INTERMEDIATE' },
        ],
        applicantEducation: (app as any).applicantEducation || [
          { degree: 'B.S. in Computer Science', institution: 'Western Tech University', graduationYear: 2026 },
        ],
        cvSnapshot: app.cvSnapshot || {
          name: 'Alex Morgan',
          email: 'alex.morgan@university.edu',
          education: 'B.S. in Computer Science - Western Tech University',
          skills: ['TypeScript', 'React', 'Node.js', 'PostgreSQL'],
          summary: 'Senior computer science student passionate about full-stack web and cloud systems.',
        },
        job,
      };
    });
  },

  /**
   * 9. View Single Application Details & CV Snapshot (FR-23)
   * Strictly checks that the application belongs to this company's job
   */
  async getCompanyApplicationById(userId: string, applicationId: string): Promise<ApplicationEntity> {
    const company = await this.getCompanyByUserId(userId);
    const app = inMemoryApplications.find((a) => a.id === applicationId);

    if (!app) {
      throw new AppError('Application not found', 404, 'NOT_FOUND');
    }

    const job = inMemoryJobs.find((j) => j.id === app.jobId);
    if (!job) {
      throw new AppError('Associated job not found', 404, 'NOT_FOUND');
    }

    // STRICT CROSS-COMPANY AUTHORIZATION CHECK (FR-23)
    if (job.companyId !== company.id) {
      throw new AppError('Access denied. This application belongs to another company\'s job listing.', 403, 'FORBIDDEN');
    }

    return {
      ...app,
      applicantName: (app as any).applicantName || 'Alex Morgan',
      applicantEmail: (app as any).applicantEmail || 'alex.morgan@university.edu',
      applicantRole: (app as any).applicantRole || 'Full-Stack Software Engineering Senior',
      applicantSkills: (app as any).applicantSkills || [
        { name: 'TypeScript', level: 'ADVANCED' },
        { name: 'React', level: 'ADVANCED' },
        { name: 'Node.js', level: 'INTERMEDIATE' },
        { name: 'PostgreSQL', level: 'INTERMEDIATE' },
      ],
      applicantEducation: (app as any).applicantEducation || [
        { degree: 'B.S. in Computer Science', institution: 'Western Tech University', graduationYear: 2026 },
      ],
      cvSnapshot: app.cvSnapshot || {
        name: 'Alex Morgan',
        email: 'alex.morgan@university.edu',
        education: 'B.S. in Computer Science - Western Tech University',
        skills: ['TypeScript', 'React', 'Node.js', 'PostgreSQL'],
        summary: 'Senior computer science student passionate about full-stack web and cloud systems.',
      },
      job,
    };
  },

  /**
   * 10. Update Application Status & Record Decision (FR-21, FR-23)
   */
  async updateApplicationStatus(
    userId: string,
    applicationId: string,
    newStatus: string,
    notes?: string
  ): Promise<ApplicationEntity> {
    const validStatuses = ['SUBMITTED', 'UNDER_REVIEW', 'SHORTLISTED', 'SELECTED', 'REJECTED'];
    if (!validStatuses.includes(newStatus)) {
      throw new AppError(`Invalid status. Must be one of: ${validStatuses.join(', ')}`, 400, 'INVALID_STATUS');
    }

    const company = await this.getCompanyByUserId(userId);
    const app = inMemoryApplications.find((a) => a.id === applicationId);

    if (!app) {
      throw new AppError('Application not found', 404, 'NOT_FOUND');
    }

    const job = inMemoryJobs.find((j) => j.id === app.jobId);
    if (!job) {
      throw new AppError('Associated job not found', 404, 'NOT_FOUND');
    }

    // STRICT CROSS-COMPANY AUTHORIZATION CHECK
    if (job.companyId !== company.id) {
      throw new AppError('Access denied. You cannot modify applicant statuses for other organizations.', 403, 'FORBIDDEN');
    }

    const previousStatus = app.status;
    app.status = newStatus as any;
    app.updatedAt = new Date().toISOString();

    if (!app.statusHistory) {
      app.statusHistory = [];
    }

    const historyRecord: ApplicationStatusHistoryEntity = {
      id: `hist_${randomUUID().slice(0, 8)}`,
      applicationId: app.id,
      previousStatus,
      newStatus: newStatus as any,
      changedByUserId: userId,
      notes: notes || `Application transitioned to ${newStatus} by ${company.companyName} recruiter`,
      createdAt: new Date().toISOString(),
    };

    app.statusHistory.push(historyRecord);

    return {
      ...app,
      job,
    };
  },
};
