import { Request, Response, NextFunction } from 'express';
import { ownerService } from '../services/owner.service';
import { sendSuccess } from '../utils/response';
import { AppError } from '../middleware/errorHandler';

export const ownerController = {
  getOwnerUserId(req: Request): string {
    const user = (req as any).user;
    if (!user || !user.userId) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }
    const role = user.role?.toUpperCase();
    if (role !== 'OWNER') {
      throw new AppError('Access denied. Platform Owner credentials required.', 403, 'FORBIDDEN_OWNER');
    }
    return user.userId;
  },

  async getPlatformOverview(req: Request, res: Response, next: NextFunction) {
    try {
      const ownerId = ownerController.getOwnerUserId(req);
      const overview = await ownerService.getPlatformOverview(ownerId);
      return sendSuccess(res, { overview }, 'Platform overview retrieved');
    } catch (err) {
      next(err);
    }
  },

  async getUserReport(req: Request, res: Response, next: NextFunction) {
    try {
      const ownerId = ownerController.getOwnerUserId(req);
      const report = await ownerService.getUserReport(ownerId);
      return sendSuccess(res, { report }, 'User report generated');
    } catch (err) {
      next(err);
    }
  },

  async getCompanyReport(req: Request, res: Response, next: NextFunction) {
    try {
      const ownerId = ownerController.getOwnerUserId(req);
      const report = await ownerService.getCompanyReport(ownerId);
      return sendSuccess(res, { report }, 'Company report generated');
    } catch (err) {
      next(err);
    }
  },

  async getJobReport(req: Request, res: Response, next: NextFunction) {
    try {
      const ownerId = ownerController.getOwnerUserId(req);
      const report = await ownerService.getJobReport(ownerId);
      return sendSuccess(res, { report }, 'Job report generated');
    } catch (err) {
      next(err);
    }
  },

  async getCourseReport(req: Request, res: Response, next: NextFunction) {
    try {
      const ownerId = ownerController.getOwnerUserId(req);
      const report = await ownerService.getCourseReport(ownerId);
      return sendSuccess(res, { report }, 'Course report generated');
    } catch (err) {
      next(err);
    }
  },

  async getPaymentReport(req: Request, res: Response, next: NextFunction) {
    try {
      const ownerId = ownerController.getOwnerUserId(req);
      const report = await ownerService.getPaymentReport(ownerId);
      return sendSuccess(res, { report }, 'Payment and revenue report generated');
    } catch (err) {
      next(err);
    }
  },

  // Admin Account Governance
  async listAdmins(req: Request, res: Response, next: NextFunction) {
    try {
      const ownerId = ownerController.getOwnerUserId(req);
      const admins = await ownerService.listAdminAccounts(ownerId);
      return sendSuccess(res, { admins, total: admins.length }, 'Administrators retrieved');
    } catch (err) {
      next(err);
    }
  },

  async createAdmin(req: Request, res: Response, next: NextFunction) {
    try {
      const ownerId = ownerController.getOwnerUserId(req);
      const newAdmin = await ownerService.createAdminAccount(ownerId, req.body || {});
      return sendSuccess(res, { admin: newAdmin }, 'Administrator account created', 201);
    } catch (err) {
      next(err);
    }
  },

  async updateAdminPermissions(req: Request, res: Response, next: NextFunction) {
    try {
      const ownerId = ownerController.getOwnerUserId(req);
      const { id } = req.params;
      const { permissions } = req.body || {};
      if (!Array.isArray(permissions)) {
        throw new AppError('Permissions array is required', 400, 'VALIDATION_ERROR');
      }
      const updated = await ownerService.updateAdminPermissions(ownerId, id, permissions);
      return sendSuccess(res, { admin: updated }, 'Administrator permissions updated');
    } catch (err) {
      next(err);
    }
  },

  async suspendAdmin(req: Request, res: Response, next: NextFunction) {
    try {
      const ownerId = ownerController.getOwnerUserId(req);
      const { id } = req.params;
      const { suspend, reason } = req.body || {};
      const updated = await ownerService.suspendAdminAccount(
        ownerId,
        id,
        Boolean(suspend),
        reason
      );
      return sendSuccess(res, { admin: updated }, `Administrator status set to ${updated.status}`);
    } catch (err) {
      next(err);
    }
  },

  async deleteAdmin(req: Request, res: Response, next: NextFunction) {
    try {
      const ownerId = ownerController.getOwnerUserId(req);
      const { id } = req.params;
      const { reason } = req.body || {};
      await ownerService.deleteAdminAccount(ownerId, id, reason);
      return sendSuccess(res, { deleted: true }, 'Administrator account revoked');
    } catch (err) {
      next(err);
    }
  },
};
