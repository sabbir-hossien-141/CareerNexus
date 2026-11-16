import { Request, Response, NextFunction } from 'express';
import { jobService } from '../services/job.service';
import { sendSuccess } from '../utils/response';
import { AppError } from '../middleware/errorHandler';

export const jobController = {
  /**
   * GET /api/jobs
   * Public or authenticated search with matching
   */
  async listJobs(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const {
        keyword,
        skill,
        employmentType,
        location,
        salaryMin,
        salaryMax,
        status,
        deadline,
        availableOnly,
      } = req.query;

      const jobs = await jobService.listJobs(
        {
          keyword: keyword as string,
          skill: skill as string,
          employmentType: employmentType as string,
          location: location as string,
          salaryMin: salaryMin ? Number(salaryMin) : undefined,
          salaryMax: salaryMax ? Number(salaryMax) : undefined,
          status: status as string,
          deadline: deadline as string,
          availableOnly: availableOnly === 'true' || availableOnly === '1',
        },
        userId
      );

      return sendSuccess(res, { jobs, total: jobs.length }, 'Job listings retrieved successfully');
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/jobs/:id
   * Get single job with match assessment
   */
  async getJobById(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const { id } = req.params;
      const job = await jobService.getJobById(id, userId);
      return sendSuccess(res, { job }, 'Job details retrieved');
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/jobs/:id/bookmark
   * Add bookmark for student
   */
  async addBookmark(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      if (!userId) {
        throw new AppError('Authentication required to bookmark jobs', 401, 'UNAUTHORIZED');
      }
      const { id } = req.params;
      const bookmark = await jobService.addBookmark(userId, id);
      return sendSuccess(res, { bookmark }, 'Job bookmarked successfully');
    } catch (err) {
      next(err);
    }
  },

  /**
   * DELETE /api/jobs/:id/bookmark
   * Remove bookmark for student
   */
  async removeBookmark(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      if (!userId) {
        throw new AppError('Authentication required to remove bookmark', 401, 'UNAUTHORIZED');
      }
      const { id } = req.params;
      await jobService.removeBookmark(userId, id);
      return sendSuccess(res, { bookmarked: false }, 'Bookmark removed successfully');
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/jobs/my/bookmarks
   * List all bookmarked jobs for student
   */
  async getMyBookmarks(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      if (!userId) {
        throw new AppError('Authentication required to view bookmarks', 401, 'UNAUTHORIZED');
      }
      const bookmarks = await jobService.getUserBookmarks(userId);
      return sendSuccess(res, { bookmarks, total: bookmarks.length }, 'Bookmarked jobs retrieved');
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/jobs/:id/apply
   * Submit job application with CV snapshot and profile match
   */
  async applyToJob(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      if (!userId) {
        throw new AppError('Authentication required to submit job application', 401, 'UNAUTHORIZED');
      }
      const { id } = req.params;
      const { coverLetter, cvSnapshot } = req.body || {};

      const application = await jobService.submitApplication(userId, id, {
        coverLetter,
        cvSnapshot,
      });

      return sendSuccess(
        res,
        { application },
        'Application submitted successfully. Your profile snapshot has been forwarded to the employer.',
        201
      );
    } catch (err) {
      next(err);
    }
  },
};
