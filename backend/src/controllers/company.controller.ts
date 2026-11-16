import { Request, Response, NextFunction } from 'express';
import { companyService } from '../services/company.service';
import { sendSuccess } from '../utils/response';
import { AppError } from '../middleware/errorHandler';

export const companyController = {
  /**
   * Helper to ensure user is authenticated with COMPANY role (or ADMIN)
   */
  getAuthorizedCompanyUserId(req: Request): string {
    const user = (req as any).user;
    if (!user || !user.userId) {
      throw new AppError('Authentication required to access company services', 401, 'UNAUTHORIZED');
    }
    const role = user.role?.toUpperCase();
    if (role !== 'COMPANY' && role !== 'ADMIN' && role !== 'OWNER') {
      throw new AppError('Access denied. Company recruiter credentials required.', 403, 'FORBIDDEN');
    }
    return user.userId;
  },

  /**
   * GET /api/company/profile
   */
  async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = companyController.getAuthorizedCompanyUserId(req);
      const profile = await companyService.getProfile(userId);
      return sendSuccess(res, { profile }, 'Company profile retrieved successfully');
    } catch (err) {
      next(err);
    }
  },

  /**
   * PUT /api/company/profile
   */
  async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = companyController.getAuthorizedCompanyUserId(req);
      const updated = await companyService.updateProfile(userId, req.body || {});
      return sendSuccess(res, { profile: updated }, 'Company profile updated successfully');
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/company/jobs
   */
  async listJobs(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = companyController.getAuthorizedCompanyUserId(req);
      const jobs = await companyService.getCompanyJobs(userId);
      return sendSuccess(res, { jobs, total: jobs.length }, 'Company jobs retrieved successfully');
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/company/jobs
   */
  async createJob(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = companyController.getAuthorizedCompanyUserId(req);
      const job = await companyService.createJob(userId, req.body || {});
      return sendSuccess(res, { job }, 'Job posting created successfully', 201);
    } catch (err) {
      next(err);
    }
  },

  /**
   * PUT /api/company/jobs/:id
   */
  async updateJob(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = companyController.getAuthorizedCompanyUserId(req);
      const { id } = req.params;
      const updated = await companyService.updateJob(userId, id, req.body || {});
      return sendSuccess(res, { job: updated }, 'Job posting updated successfully');
    } catch (err) {
      next(err);
    }
  },

  /**
   * PATCH /api/company/jobs/:id/status
   */
  async updateJobStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = companyController.getAuthorizedCompanyUserId(req);
      const { id } = req.params;
      const { status } = req.body || {};
      if (!status) {
        throw new AppError('Status is required', 400, 'VALIDATION_ERROR');
      }
      const updated = await companyService.updateJobStatus(userId, id, status);
      return sendSuccess(res, { job: updated }, `Job status updated to ${status}`);
    } catch (err) {
      next(err);
    }
  },

  /**
   * DELETE /api/company/jobs/:id
   */
  async deleteJob(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = companyController.getAuthorizedCompanyUserId(req);
      const { id } = req.params;
      await companyService.deleteJob(userId, id);
      return sendSuccess(res, { deleted: true }, 'Job posting removed successfully');
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/company/applications
   */
  async listApplications(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = companyController.getAuthorizedCompanyUserId(req);
      const { jobId, status } = req.query;
      const applications = await companyService.getCompanyApplications(userId, {
        jobId: jobId as string,
        status: status as string,
      });
      return sendSuccess(res, { applications, total: applications.length }, 'Company applicant pipeline retrieved');
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/company/applications/:id
   */
  async getApplicationById(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = companyController.getAuthorizedCompanyUserId(req);
      const { id } = req.params;
      const application = await companyService.getCompanyApplicationById(userId, id);
      return sendSuccess(res, { application }, 'Applicant details retrieved');
    } catch (err) {
      next(err);
    }
  },

  /**
   * PATCH /api/company/applications/:id/status
   */
  async updateApplicationStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = companyController.getAuthorizedCompanyUserId(req);
      const { id } = req.params;
      const { status, notes } = req.body || {};
      if (!status) {
        throw new AppError('New status is required', 400, 'VALIDATION_ERROR');
      }
      const updated = await companyService.updateApplicationStatus(userId, id, status, notes);
      return sendSuccess(res, { application: updated }, `Applicant status advanced to ${status}`);
    } catch (err) {
      next(err);
    }
  },
};
