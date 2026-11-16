import { Request, Response, NextFunction } from 'express';
import { adminService } from '../services/admin.service';
import { sendSuccess } from '../utils/response';
import { AppError } from '../middleware/errorHandler';

export const adminController = {
  getAdminUserId(req: Request): string {
    const user = (req as any).user;
    if (!user || !user.userId) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }
    const role = user.role?.toUpperCase();
    if (role !== 'ADMIN' && role !== 'OWNER') {
      throw new AppError('Access denied. Administrator privileges required.', 403, 'FORBIDDEN');
    }
    return user.userId;
  },

  // Users
  async getUsers(req: Request, res: Response, next: NextFunction) {
    try {
      const adminId = adminController.getAdminUserId(req);
      const { search, role, status } = req.query;
      const users = await adminService.getUsers(adminId, {
        search: search as string,
        role: role as string,
        status: status as string,
      });
      return sendSuccess(res, { users, total: users.length }, 'Users retrieved');
    } catch (err) {
      next(err);
    }
  },

  async updateUserStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const adminId = adminController.getAdminUserId(req);
      const { id } = req.params;
      const { status, reason } = req.body || {};
      if (!status) {
        throw new AppError('Status is required', 400, 'VALIDATION_ERROR');
      }
      const updated = await adminService.updateUserStatus(adminId, id, status, reason);
      return sendSuccess(res, { user: updated }, `User status updated to ${status}`);
    } catch (err) {
      next(err);
    }
  },

  async updateUserRole(req: Request, res: Response, next: NextFunction) {
    try {
      const adminId = adminController.getAdminUserId(req);
      const { id } = req.params;
      const { role, reason } = req.body || {};
      if (!role) {
        throw new AppError('Role is required', 400, 'VALIDATION_ERROR');
      }
      const updated = await adminService.updateUserRole(adminId, id, role, reason);
      return sendSuccess(res, { user: updated }, `User role updated to ${role}`);
    } catch (err) {
      next(err);
    }
  },

  // Companies
  async getCompanies(req: Request, res: Response, next: NextFunction) {
    try {
      const adminId = adminController.getAdminUserId(req);
      const { search, verified } = req.query;
      const companies = await adminService.getCompanies(adminId, {
        search: search as string,
        verified: verified !== undefined ? verified === 'true' : undefined,
      });
      return sendSuccess(res, { companies, total: companies.length }, 'Companies retrieved');
    } catch (err) {
      next(err);
    }
  },

  async verifyCompany(req: Request, res: Response, next: NextFunction) {
    try {
      const adminId = adminController.getAdminUserId(req);
      const { id } = req.params;
      const { verified, notes } = req.body || {};
      if (verified === undefined) {
        throw new AppError('Verified boolean is required', 400, 'VALIDATION_ERROR');
      }
      const updated = await adminService.verifyCompany(adminId, id, Boolean(verified), notes);
      return sendSuccess(res, { company: updated }, `Company verification set to ${verified}`);
    } catch (err) {
      next(err);
    }
  },

  // Jobs
  async getAllJobs(req: Request, res: Response, next: NextFunction) {
    try {
      const adminId = adminController.getAdminUserId(req);
      const { search, status } = req.query;
      const jobs = await adminService.getAllJobs(adminId, {
        search: search as string,
        status: status as string,
      });
      return sendSuccess(res, { jobs, total: jobs.length }, 'Platform jobs retrieved');
    } catch (err) {
      next(err);
    }
  },

  async updateJobStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const adminId = adminController.getAdminUserId(req);
      const { id } = req.params;
      const { status, reason } = req.body || {};
      if (!status) {
        throw new AppError('Status is required', 400, 'VALIDATION_ERROR');
      }
      const updated = await adminService.updateJobStatus(adminId, id, status, reason);
      return sendSuccess(res, { job: updated }, `Job status updated to ${status}`);
    } catch (err) {
      next(err);
    }
  },

  async deleteJob(req: Request, res: Response, next: NextFunction) {
    try {
      const adminId = adminController.getAdminUserId(req);
      const { id } = req.params;
      const { reason } = req.body || {};
      await adminService.deleteJob(adminId, id, reason);
      return sendSuccess(res, { deleted: true }, 'Job removed by administrator');
    } catch (err) {
      next(err);
    }
  },

  // Courses
  async getCourses(req: Request, res: Response, next: NextFunction) {
    try {
      const adminId = adminController.getAdminUserId(req);
      const { search } = req.query;
      const courses = await adminService.getCourses(adminId, { search: search as string });
      return sendSuccess(res, { courses, total: courses.length }, 'Courses retrieved');
    } catch (err) {
      next(err);
    }
  },

  async createCourse(req: Request, res: Response, next: NextFunction) {
    try {
      const adminId = adminController.getAdminUserId(req);
      const course = await adminService.createCourse(adminId, req.body || {});
      return sendSuccess(res, { course }, 'Course created', 201);
    } catch (err) {
      next(err);
    }
  },

  async updateCourse(req: Request, res: Response, next: NextFunction) {
    try {
      const adminId = adminController.getAdminUserId(req);
      const { id } = req.params;
      const course = await adminService.updateCourse(adminId, id, req.body || {});
      return sendSuccess(res, { course }, 'Course updated');
    } catch (err) {
      next(err);
    }
  },

  // Content
  async getContentSettings(req: Request, res: Response, next: NextFunction) {
    try {
      const adminId = adminController.getAdminUserId(req);
      const settings = await adminService.getContentSettings(adminId);
      return sendSuccess(res, { settings }, 'Content settings retrieved');
    } catch (err) {
      next(err);
    }
  },

  async updateContentSettings(req: Request, res: Response, next: NextFunction) {
    try {
      const adminId = adminController.getAdminUserId(req);
      const settings = await adminService.updateContentSettings(adminId, req.body || {});
      return sendSuccess(res, { settings }, 'Content settings updated');
    } catch (err) {
      next(err);
    }
  },

  // AI
  async getAIConfig(req: Request, res: Response, next: NextFunction) {
    try {
      const adminId = adminController.getAdminUserId(req);
      const config = await adminService.getAIConfig(adminId);
      return sendSuccess(res, { config }, 'AI configuration retrieved');
    } catch (err) {
      next(err);
    }
  },

  async updateAIConfig(req: Request, res: Response, next: NextFunction) {
    try {
      const adminId = adminController.getAdminUserId(req);
      const config = await adminService.updateAIConfig(adminId, req.body || {});
      return sendSuccess(res, { config }, 'AI configuration updated');
    } catch (err) {
      next(err);
    }
  },

  // Audit Logs
  async getAuditLogs(req: Request, res: Response, next: NextFunction) {
    try {
      const adminId = adminController.getAdminUserId(req);
      const { action, targetType, limit } = req.query;
      const logs = await adminService.getAuditLogs(adminId, {
        action: action as string,
        targetType: targetType as string,
        limit: limit ? Number(limit) : undefined,
      });
      return sendSuccess(res, { logs, total: logs.length }, 'Audit logs retrieved');
    } catch (err) {
      next(err);
    }
  },
};
