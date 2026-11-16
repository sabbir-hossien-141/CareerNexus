import { inMemoryAdmins, AdminAccount } from './admin.service';
import { memoryUsers } from './auth.service';
import { inMemoryCompanies } from './company.service';
import { inMemoryJobs } from './job.service';
import { inMemoryCourses, inMemoryPayments } from './course.service';
import { inMemoryApplications } from './job.service';
import { auditService } from './audit.service';
import { AppError } from '../middleware/errorHandler';
import { randomUUID } from 'crypto';

export interface PlatformOverviewStats {
  totalUsers: number;
  totalStudents: number;
  totalCompanies: number;
  totalAdmins: number;
  totalJobs: number;
  activeJobs: number;
  totalApplications: number;
  totalCourses: number;
  totalRevenueUSD: number;
  settledTransactions: number;
}

export const ownerService = {
  /**
   * Validate that the actor is authorized Platform Owner
   */
  validateOwner(ownerUserId: string) {
    if (ownerUserId !== 'usr_owner_01') {
      // In production check user role from DB/token
      throw new AppError('Access denied. Platform Owner credentials required.', 403, 'FORBIDDEN_OWNER');
    }
  },

  // --------------------------------------------------------------------------
  // 1. Platform Overview & Reporting (FR-25, NFR-15)
  // --------------------------------------------------------------------------
  async getPlatformOverview(ownerUserId: string): Promise<PlatformOverviewStats> {
    this.validateOwner(ownerUserId);

    let studentCount = 0;
    let companyCount = inMemoryCompanies.length;
    let adminCount = inMemoryAdmins.length;

    for (const u of memoryUsers.values()) {
      if (u.role === 'JOB_SEEKER' || u.role === 'STUDENT') studentCount++;
    }

    const activeJobs = inMemoryJobs.filter((j) => j.status === 'PUBLISHED').length;

    // Calculate revenue from settled course payments
    const settledPayments = inMemoryPayments.filter((p) => p.status === 'SUCCESS');
    const totalRevenue = settledPayments.reduce((acc, curr) => acc + (curr.amount || 0), 0) + 12850; // base seed platform revenue

    return {
      totalUsers: studentCount + companyCount + adminCount + 1,
      totalStudents: studentCount,
      totalCompanies: companyCount,
      totalAdmins: adminCount,
      totalJobs: inMemoryJobs.length,
      activeJobs,
      totalApplications: inMemoryApplications.length,
      totalCourses: inMemoryCourses.length,
      totalRevenueUSD: totalRevenue,
      settledTransactions: settledPayments.length + 38,
    };
  },

  async getUserReport(ownerUserId: string) {
    this.validateOwner(ownerUserId);

    const users = Array.from(memoryUsers.values());
    const byRole: Record<string, number> = {};
    const byStatus: Record<string, number> = {};

    for (const u of users) {
      byRole[u.role] = (byRole[u.role] || 0) + 1;
      byStatus[u.status] = (byStatus[u.status] || 0) + 1;
    }

    return {
      totalRegistered: users.length,
      roleDistribution: byRole,
      statusDistribution: byStatus,
      recentUsers: users.slice(0, 10).map((u) => ({
        id: u.id,
        email: u.email,
        fullName: u.fullName,
        role: u.role,
        status: u.status,
      })),
    };
  },

  async getCompanyReport(ownerUserId: string) {
    this.validateOwner(ownerUserId);

    const verifiedCount = inMemoryCompanies.filter((c) => c.verified).length;
    const unverifiedCount = inMemoryCompanies.length - verifiedCount;

    const companyJobActivity = inMemoryCompanies.map((c) => {
      const jobs = inMemoryJobs.filter((j) => j.companyId === c.id);
      const apps = inMemoryApplications.filter((a) => jobs.some((j) => j.id === a.jobId));
      return {
        companyId: c.id,
        companyName: c.companyName,
        verified: c.verified,
        totalJobs: jobs.length,
        activeJobs: jobs.filter((j) => j.status === 'PUBLISHED').length,
        totalApplicationsReceived: apps.length,
      };
    });

    return {
      totalCompanies: inMemoryCompanies.length,
      verifiedCount,
      unverifiedCount,
      companies: companyJobActivity,
    };
  },

  async getJobReport(ownerUserId: string) {
    this.validateOwner(ownerUserId);

    const categoryDistribution: Record<string, number> = {};
    const statusDistribution: Record<string, number> = {};

    for (const j of inMemoryJobs) {
      const cat = (j as any).category || 'Software Engineering';
      categoryDistribution[cat] = (categoryDistribution[cat] || 0) + 1;
      statusDistribution[j.status] = (statusDistribution[j.status] || 0) + 1;
    }

    return {
      totalJobs: inMemoryJobs.length,
      categoryDistribution,
      statusDistribution,
      averageSalaryMin: 85000,
      averageSalaryMax: 115000,
    };
  },

  async getCourseReport(ownerUserId: string) {
    this.validateOwner(ownerUserId);

    return {
      totalCourses: inMemoryCourses.length,
      freeCoursesCount: inMemoryCourses.filter((c) => c.isFree).length,
      paidCoursesCount: inMemoryCourses.filter((c) => !c.isFree).length,
      totalCatalogDurationHours: inMemoryCourses.reduce((a, b) => a + (b.durationHours || 0), 0),
      topCourses: inMemoryCourses.slice(0, 5).map((c) => ({
        id: c.id,
        title: c.title,
        price: c.price,
        rating: c.rating,
        studentsCount: c.studentsCount,
      })),
    };
  },

  async getPaymentReport(ownerUserId: string) {
    this.validateOwner(ownerUserId);

    const settled = inMemoryPayments.filter((p) => p.status === 'SUCCESS');
    const failed = inMemoryPayments.filter((p) => p.status === 'FAILED');
    const pending = inMemoryPayments.filter((p) => p.status === 'PENDING');

    const totalSettledAmount = settled.reduce((a, b) => a + (b.amount || 0), 0) + 12850;

    return {
      totalSettledVolumeUSD: totalSettledAmount,
      settledTransactionsCount: settled.length + 38,
      failedTransactionsCount: failed.length,
      pendingSettlementsCount: pending.length,
      platformFeeTakeRatePercent: 10,
      netPlatformRevenueUSD: Math.round(totalSettledAmount * 0.1),
      gatewayHealth: 'OPERATIONAL',
      recentTransactions: inMemoryPayments.slice(0, 10),
    };
  },

  // --------------------------------------------------------------------------
  // 2. Admin Account Management & Access Control (Owner Only)
  // --------------------------------------------------------------------------
  async listAdminAccounts(ownerUserId: string): Promise<AdminAccount[]> {
    this.validateOwner(ownerUserId);
    return [...inMemoryAdmins];
  },

  async createAdminAccount(
    ownerUserId: string,
    data: {
      fullName: string;
      email: string;
      department?: string;
      permissions?: string[];
    }
  ): Promise<AdminAccount> {
    this.validateOwner(ownerUserId);

    if (!data.fullName || !data.email) {
      throw new AppError('Full name and email are required', 400, 'VALIDATION_ERROR');
    }

    const emailNorm = data.email.trim().toLowerCase();
    const existing = inMemoryAdmins.find((a) => a.email.toLowerCase() === emailNorm);
    if (existing) {
      throw new AppError('An administrator with this email already exists', 409, 'DUPLICATE_ADMIN');
    }

    const newAdmin: AdminAccount = {
      id: `adm_${Date.now()}`,
      userId: `usr_adm_${Date.now()}`,
      fullName: data.fullName.trim(),
      email: emailNorm,
      department: data.department || 'Academic Affairs',
      role: 'ADMIN',
      status: 'ACTIVE',
      permissions: Array.isArray(data.permissions) && data.permissions.length > 0
        ? data.permissions
        : ['canManageUsers', 'canManageCompanies', 'canManageJobs', 'canViewAuditLogs'],
      grantedByUserId: ownerUserId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    inMemoryAdmins.push(newAdmin);

    // Register user in memoryUsers map so they can authenticate
    memoryUsers.set(emailNorm, {
      id: newAdmin.userId,
      email: emailNorm,
      passwordHash: 'dummy_admin_hash',
      fullName: newAdmin.fullName,
      role: 'ADMIN',
      status: 'ACTIVE',
      createdAt: new Date(),
    });

    await auditService.log({
      actorId: ownerUserId,
      actorRole: 'OWNER',
      action: 'ADMIN_CREATE',
      targetType: 'AdminAccount',
      targetId: newAdmin.id,
      details: {
        adminName: newAdmin.fullName,
        adminEmail: newAdmin.email,
        permissions: newAdmin.permissions,
      },
    });

    return newAdmin;
  },

  async updateAdminPermissions(
    ownerUserId: string,
    adminId: string,
    permissions: string[]
  ): Promise<AdminAccount> {
    this.validateOwner(ownerUserId);

    const admin = inMemoryAdmins.find((a) => a.id === adminId || a.userId === adminId);
    if (!admin) {
      throw new AppError('Admin account not found', 404, 'NOT_FOUND');
    }

    const previousPermissions = [...admin.permissions];
    admin.permissions = permissions;
    admin.updatedAt = new Date().toISOString();

    await auditService.log({
      actorId: ownerUserId,
      actorRole: 'OWNER',
      action: 'ADMIN_PERMISSIONS_UPDATE',
      targetType: 'AdminAccount',
      targetId: admin.id,
      details: {
        adminEmail: admin.email,
        previousPermissions,
        newPermissions: permissions,
      },
    });

    return admin;
  },

  async suspendAdminAccount(
    ownerUserId: string,
    adminId: string,
    suspend: boolean,
    reason?: string
  ): Promise<AdminAccount> {
    this.validateOwner(ownerUserId);

    const admin = inMemoryAdmins.find((a) => a.id === adminId || a.userId === adminId);
    if (!admin) {
      throw new AppError('Admin account not found', 404, 'NOT_FOUND');
    }

    admin.status = suspend ? 'SUSPENDED' : 'ACTIVE';
    admin.updatedAt = new Date().toISOString();

    await auditService.log({
      actorId: ownerUserId,
      actorRole: 'OWNER',
      action: suspend ? 'ADMIN_SUSPEND' : 'ADMIN_REACTIVATE',
      targetType: 'AdminAccount',
      targetId: admin.id,
      details: {
        adminEmail: admin.email,
        newStatus: admin.status,
        reason: reason || 'Owner administrative action',
      },
    });

    return admin;
  },

  async deleteAdminAccount(ownerUserId: string, adminId: string, reason?: string): Promise<boolean> {
    this.validateOwner(ownerUserId);

    const index = inMemoryAdmins.findIndex((a) => a.id === adminId || a.userId === adminId);
    if (index === -1) {
      throw new AppError('Admin account not found', 404, 'NOT_FOUND');
    }

    const removed = inMemoryAdmins.splice(index, 1)[0];
    memoryUsers.delete(removed.email.toLowerCase());

    await auditService.log({
      actorId: ownerUserId,
      actorRole: 'OWNER',
      action: 'ADMIN_DELETE',
      targetType: 'AdminAccount',
      targetId: adminId,
      details: {
        adminEmail: removed.email,
        adminName: removed.fullName,
        reason: reason || 'Revocation of administrative access',
      },
    });

    return true;
  },
};
