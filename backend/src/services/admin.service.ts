import { prisma, isDatabaseConnected } from '../config/db';
import { memoryUsers } from './auth.service';
import { inMemoryCompanies } from './company.service';
import { inMemoryJobs, JobEntity } from './job.service';
import { inMemoryCourses, InMemoryCourse } from './course.service';
import { auditService } from './audit.service';
import { AppError } from '../middleware/errorHandler';
import { randomUUID } from 'crypto';

export interface AdminAccount {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  department: string;
  role: 'ADMIN';
  status: 'ACTIVE' | 'SUSPENDED';
  permissions: string[];
  grantedByUserId: string;
  createdAt: string;
  updatedAt: string;
}

// Global In-Memory Admins Store
export const inMemoryAdmins: AdminAccount[] = [
  {
    id: 'adm_01',
    userId: 'usr_admin_01',
    fullName: 'Prof. David Vance',
    email: 'admin@careernexus.edu',
    department: 'Faculty of Computer Science & Academic Liaison',
    role: 'ADMIN',
    status: 'ACTIVE',
    permissions: ['ALL_PERMISSIONS'],
    grantedByUserId: 'usr_owner_01',
    createdAt: new Date('2026-08-01').toISOString(),
    updatedAt: new Date('2026-08-01').toISOString(),
  },
  {
    id: 'adm_02',
    userId: 'usr_admin_02',
    fullName: 'Dr. Marcus Brody',
    email: 'moderator@careernexus.edu',
    department: 'Academic Career Services & Student Affairs',
    role: 'ADMIN',
    status: 'ACTIVE',
    permissions: ['canManageUsers', 'canManageCompanies', 'canManageJobs', 'canViewAuditLogs'],
    grantedByUserId: 'usr_owner_01',
    createdAt: new Date('2026-09-01').toISOString(),
    updatedAt: new Date('2026-09-01').toISOString(),
  },
];

export interface AIConfigSettings {
  modelName: string;
  temperature: number;
  maxOutputTokens: number;
  isDemoMode: boolean;
  systemPromptDirectives: string;
  recommendationCacheTtlMinutes: number;
  updatedAt: string;
  updatedBy: string;
}

export let inMemoryAIConfig: AIConfigSettings = {
  modelName: 'gemini-3.8-flash',
  temperature: 0.3,
  maxOutputTokens: 2048,
  isDemoMode: false,
  systemPromptDirectives: 'Advisory university career counselor persona. Focus on actionable growth without guarantees of employment.',
  recommendationCacheTtlMinutes: 120,
  updatedAt: new Date('2026-10-01').toISOString(),
  updatedBy: 'usr_admin_01',
};

export interface ContentSettings {
  bannerAnnouncement: string;
  bannerEnabled: boolean;
  bannerType: 'INFO' | 'WARNING' | 'ALERT';
  maintenanceMode: boolean;
  careerFairDate: string;
  termsVersion: string;
  updatedAt: string;
}

export let inMemoryContentSettings: ContentSettings = {
  bannerAnnouncement: 'University Fall Career & Internship Fair commences on November 30. Polish your CV snapshots!',
  bannerEnabled: true,
  bannerType: 'INFO',
  maintenanceMode: false,
  careerFairDate: '2026-11-30',
  termsVersion: '2.4',
  updatedAt: new Date('2026-10-01').toISOString(),
};

export const adminService = {
  /**
   * Enforce granular administrative permission
   */
  async checkPermission(adminUserId: string, requiredPermission: string) {
    if (adminUserId === 'usr_owner_01') return true; // Platform owner has root access

    const admin = inMemoryAdmins.find((a) => a.userId === adminUserId || a.id === adminUserId);
    if (!admin) {
      throw new AppError('Administrative credentials not found', 403, 'FORBIDDEN');
    }
    if (admin.status === 'SUSPENDED') {
      throw new AppError('Administrative account is currently suspended', 403, 'ACCOUNT_SUSPENDED');
    }

    if (admin.permissions.includes('ALL_PERMISSIONS')) {
      return true;
    }

    if (!admin.permissions.includes(requiredPermission)) {
      throw new AppError(
        `Access denied. Required administrative permission '${requiredPermission}' is missing.`,
        403,
        'FORBIDDEN_PERMISSION'
      );
    }
    return true;
  },

  // --------------------------------------------------------------------------
  // 1. User Management (FR-25)
  // --------------------------------------------------------------------------
  async getUsers(adminUserId: string, filters: { search?: string; role?: string; status?: string } = {}) {
    await this.checkPermission(adminUserId, 'canManageUsers');

    const usersList: any[] = [];
    for (const u of memoryUsers.values()) {
      usersList.push({
        id: u.id,
        email: u.email,
        fullName: u.fullName,
        role: u.role,
        status: u.status,
        createdAt: u.createdAt,
      });
    }

    let result = usersList;
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (u) => u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
      );
    }
    if (filters.role && filters.role !== 'ALL') {
      result = result.filter((u) => u.role === filters.role);
    }
    if (filters.status && filters.status !== 'ALL') {
      result = result.filter((u) => u.status === filters.status);
    }

    return result;
  },

  async updateUserStatus(
    adminUserId: string,
    targetUserId: string,
    status: 'ACTIVE' | 'SUSPENDED',
    reason?: string
  ) {
    await this.checkPermission(adminUserId, 'canManageUsers');

    let targetUser: any = null;
    for (const u of memoryUsers.values()) {
      if (u.id === targetUserId) {
        targetUser = u;
        break;
      }
    }

    if (!targetUser) {
      throw new AppError('User not found', 404, 'NOT_FOUND');
    }

    const previousStatus = targetUser.status;
    targetUser.status = status;

    // Record in Audit Log
    await auditService.log({
      actorId: adminUserId,
      actorRole: 'ADMIN',
      action: status === 'SUSPENDED' ? 'USER_SUSPEND' : 'USER_ACTIVATE',
      targetType: 'User',
      targetId: targetUserId,
      details: {
        targetEmail: targetUser.email,
        previousStatus,
        newStatus: status,
        reason: reason || 'Administrative moderation action',
      },
    });

    return {
      id: targetUser.id,
      email: targetUser.email,
      fullName: targetUser.fullName,
      role: targetUser.role,
      status: targetUser.status,
    };
  },

  async updateUserRole(adminUserId: string, targetUserId: string, newRole: string, reason?: string) {
    await this.checkPermission(adminUserId, 'canManageUsers');

    let targetUser: any = null;
    for (const u of memoryUsers.values()) {
      if (u.id === targetUserId) {
        targetUser = u;
        break;
      }
    }

    if (!targetUser) {
      throw new AppError('User not found', 404, 'NOT_FOUND');
    }

    const previousRole = targetUser.role;
    targetUser.role = newRole;

    await auditService.log({
      actorId: adminUserId,
      actorRole: 'ADMIN',
      action: 'USER_ROLE_CHANGE',
      targetType: 'User',
      targetId: targetUserId,
      details: {
        previousRole,
        newRole,
        reason: reason || 'Administrative role adjustment',
      },
    });

    return targetUser;
  },

  // --------------------------------------------------------------------------
  // 2. Company Management (FR-25)
  // --------------------------------------------------------------------------
  async getCompanies(adminUserId: string, filters: { search?: string; verified?: boolean } = {}) {
    await this.checkPermission(adminUserId, 'canManageCompanies');

    let result = [...inMemoryCompanies];
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (c) =>
          c.companyName.toLowerCase().includes(q) ||
          (c.industry && c.industry.toLowerCase().includes(q))
      );
    }
    if (filters.verified !== undefined) {
      result = result.filter((c) => c.verified === filters.verified);
    }

    return result;
  },

  async verifyCompany(adminUserId: string, companyId: string, verified: boolean, notes?: string) {
    await this.checkPermission(adminUserId, 'canManageCompanies');

    const company = inMemoryCompanies.find((c) => c.id === companyId);
    if (!company) {
      throw new AppError('Company not found', 404, 'NOT_FOUND');
    }

    const previousVerified = company.verified;
    company.verified = verified;
    company.updatedAt = new Date().toISOString();

    await auditService.log({
      actorId: adminUserId,
      actorRole: 'ADMIN',
      action: verified ? 'COMPANY_VERIFY' : 'COMPANY_UNVERIFY',
      targetType: 'Company',
      targetId: companyId,
      details: {
        companyName: company.companyName,
        previousVerified,
        newVerified: verified,
        notes: notes || 'Employer verification audit',
      },
    });

    return company;
  },

  // --------------------------------------------------------------------------
  // 3. Job Management (FR-25)
  // --------------------------------------------------------------------------
  async getAllJobs(adminUserId: string, filters: { search?: string; status?: string } = {}) {
    await this.checkPermission(adminUserId, 'canManageJobs');

    let result = [...inMemoryJobs];
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.companyName.toLowerCase().includes(q) ||
          j.location.toLowerCase().includes(q)
      );
    }
    if (filters.status && filters.status !== 'ALL') {
      result = result.filter((j) => j.status === filters.status);
    }

    return result;
  },

  async updateJobStatus(
    adminUserId: string,
    jobId: string,
    status: 'PUBLISHED' | 'CLOSED' | 'DRAFT',
    reason?: string
  ) {
    await this.checkPermission(adminUserId, 'canManageJobs');

    const job = inMemoryJobs.find((j) => j.id === jobId);
    if (!job) {
      throw new AppError('Job not found', 404, 'NOT_FOUND');
    }

    const previousStatus = job.status;
    job.status = status;
    job.updatedAt = new Date().toISOString();

    await auditService.log({
      actorId: adminUserId,
      actorRole: 'ADMIN',
      action: 'JOB_STATUS_CHANGE',
      targetType: 'Job',
      targetId: jobId,
      details: {
        title: job.title,
        companyName: job.companyName,
        previousStatus,
        newStatus: status,
        reason: reason || 'Administrative compliance moderation',
      },
    });

    return job;
  },

  async deleteJob(adminUserId: string, jobId: string, reason?: string) {
    await this.checkPermission(adminUserId, 'canManageJobs');

    const index = inMemoryJobs.findIndex((j) => j.id === jobId);
    if (index === -1) {
      throw new AppError('Job not found', 404, 'NOT_FOUND');
    }

    const removed = inMemoryJobs.splice(index, 1)[0];

    await auditService.log({
      actorId: adminUserId,
      actorRole: 'ADMIN',
      action: 'JOB_FORCE_DELETE',
      targetType: 'Job',
      targetId: jobId,
      details: {
        title: removed.title,
        companyName: removed.companyName,
        reason: reason || 'Violation of job listing guidelines',
      },
    });

    return true;
  },

  // --------------------------------------------------------------------------
  // 4. Course Management (FR-25)
  // --------------------------------------------------------------------------
  async getCourses(adminUserId: string, filters: { search?: string } = {}) {
    await this.checkPermission(adminUserId, 'canManageCourses');

    let result = [...inMemoryCourses];
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.instructor.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q)
      );
    }
    return result;
  },

  async createCourse(adminUserId: string, data: Partial<InMemoryCourse>) {
    await this.checkPermission(adminUserId, 'canManageCourses');

    if (!data.title || !data.category) {
      throw new AppError('Course title and category are required', 400, 'VALIDATION_ERROR');
    }

    const newCourse: InMemoryCourse = {
      id: `crs_${Date.now()}`,
      title: data.title,
      category: data.category,
      level: (data.level as any) || 'BEGINNER',
      instructor: data.instructor || 'Faculty Staff',
      description: data.description || 'Comprehensive curriculum',
      durationHours: data.durationHours || 10,
      price: data.price || 0,
      isFree: data.price === 0,
      lessonsCount: data.lessonsCount || 8,
      rating: 4.8,
      studentsCount: 0,
      tags: data.tags || ['Computer Science'],
    };

    inMemoryCourses.push(newCourse);

    await auditService.log({
      actorId: adminUserId,
      actorRole: 'ADMIN',
      action: 'COURSE_CREATE',
      targetType: 'Course',
      targetId: newCourse.id,
      details: { title: newCourse.title, instructor: newCourse.instructor },
    });

    return newCourse;
  },

  async updateCourse(adminUserId: string, courseId: string, data: Partial<InMemoryCourse>) {
    await this.checkPermission(adminUserId, 'canManageCourses');

    const course = inMemoryCourses.find((c) => c.id === courseId);
    if (!course) {
      throw new AppError('Course not found', 404, 'NOT_FOUND');
    }

    Object.assign(course, data);

    await auditService.log({
      actorId: adminUserId,
      actorRole: 'ADMIN',
      action: 'COURSE_UPDATE',
      targetType: 'Course',
      targetId: courseId,
      details: { title: course.title },
    });

    return course;
  },

  // --------------------------------------------------------------------------
  // 5. Content Management (FR-25)
  // --------------------------------------------------------------------------
  async getContentSettings(adminUserId: string) {
    await this.checkPermission(adminUserId, 'canManageContent');
    return inMemoryContentSettings;
  },

  async updateContentSettings(adminUserId: string, data: Partial<ContentSettings>) {
    await this.checkPermission(adminUserId, 'canManageContent');

    inMemoryContentSettings = {
      ...inMemoryContentSettings,
      ...data,
      updatedAt: new Date().toISOString(),
    };

    await auditService.log({
      actorId: adminUserId,
      actorRole: 'ADMIN',
      action: 'CONTENT_SETTINGS_UPDATE',
      targetType: 'ContentSettings',
      details: data,
    });

    return inMemoryContentSettings;
  },

  // --------------------------------------------------------------------------
  // 6. AI Configuration (FR-25)
  // --------------------------------------------------------------------------
  async getAIConfig(adminUserId: string) {
    await this.checkPermission(adminUserId, 'canManageAI');
    return inMemoryAIConfig;
  },

  async updateAIConfig(adminUserId: string, data: Partial<AIConfigSettings>) {
    await this.checkPermission(adminUserId, 'canManageAI');

    inMemoryAIConfig = {
      ...inMemoryAIConfig,
      ...data,
      updatedAt: new Date().toISOString(),
      updatedBy: adminUserId,
    };

    await auditService.log({
      actorId: adminUserId,
      actorRole: 'ADMIN',
      action: 'AI_CONFIG_UPDATE',
      targetType: 'AIConfig',
      details: {
        modelName: inMemoryAIConfig.modelName,
        temperature: inMemoryAIConfig.temperature,
        isDemoMode: inMemoryAIConfig.isDemoMode,
      },
    });

    return inMemoryAIConfig;
  },

  // --------------------------------------------------------------------------
  // 7. Audit Logs View (FR-25)
  // --------------------------------------------------------------------------
  async getAuditLogs(adminUserId: string, filters: { action?: string; targetType?: string; limit?: number } = {}) {
    await this.checkPermission(adminUserId, 'canViewAuditLogs');
    return auditService.getLogs(filters);
  },
};
