import { Request, Response, NextFunction } from 'express';
import { jobService } from '../services/job.service';
import { companyService } from '../services/company.service';
import { sendSuccess } from '../utils/response';
import { AppError } from '../middleware/errorHandler';

export const applicationController = {
  /**
   * GET /api/applications/my
   * Candidate lists their submitted applications with live status and history
   */
  async getMyApplications(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      if (!userId) {
        throw new AppError('Authentication required to view applications', 401, 'UNAUTHORIZED');
      }

      const applications = await jobService.getUserApplications(userId);
      return sendSuccess(
        res,
        { applications, total: applications.length },
        'Applications retrieved successfully'
      );
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/applications/:id
   * Application details with full status history
   */
  async getApplicationById(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      if (!userId) {
        throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
      }

      const { id } = req.params;
      const apps = await jobService.getUserApplications(userId);
      const app = apps.find((a) => a.id === id);

      if (!app) {
        throw new AppError('Application not found or unauthorized to view', 404, 'NOT_FOUND');
      }

      return sendSuccess(res, { application: app }, 'Application details retrieved');
    } catch (err) {
      next(err);
    }
  },

  /**
   * PATCH /api/applications/:id/status
   * Recruiter or Admin updates application status (with strict cross-company authorization for COMPANY role)
   */
  async updateStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const actorUserId = (req as any).user?.userId || (req as any).user?.id;
      const actorRole = String((req as any).user?.role || '').toUpperCase();

      if (!actorUserId) {
        throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
      }

      // Restrict status changes to COMPANY, ADMIN, or OWNER per FR-21 & FR-24
      const allowedRoles = ['COMPANY', 'ADMIN', 'OWNER'];
      if (!allowedRoles.includes(actorRole)) {
        throw new AppError('Only authorized company recruiters or administrators can update application status', 403, 'FORBIDDEN');
      }

      const { id } = req.params;
      const { status, notes } = req.body;

      if (!status) {
        throw new AppError('New status is required', 400, 'VALIDATION_ERROR');
      }

      // Enforce strict job ownership for COMPANY recruiters to prevent cross-company IDOR
      const updated =
        actorRole === 'COMPANY'
          ? await companyService.updateApplicationStatus(actorUserId, id, status, notes)
          : await jobService.updateApplicationStatus(id, status, actorUserId, notes);

      return sendSuccess(
        res,
        { application: updated },
        `Application status updated to ${status} with audit trail history`
      );
    } catch (err) {
      next(err);
    }
  },
};
