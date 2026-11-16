import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service';
import { validateRegistration, validateLogin } from '../validators/auth.validator';
import { sendSuccess, sendError } from '../utils/response';
import { revokeToken } from '../middleware/auth.middleware';

export const authController = {
  /**
   * POST /api/auth/register/job-seeker
   */
  async registerJobSeeker(req: Request, res: Response, next: NextFunction) {
    try {
      const validation = validateRegistration({ ...req.body, role: 'JOB_SEEKER' });
      if (!validation.isValid) {
        return sendError(res, 'Validation failed for registration.', 400, 'VALIDATION_ERROR', validation.errors);
      }

      const result = await authService.registerJobSeeker(req.body);
      return sendSuccess(res, result, 'Job Seeker registered successfully.', 201);
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/auth/register/company
   */
  async registerCompany(req: Request, res: Response, next: NextFunction) {
    try {
      const validation = validateRegistration({ ...req.body, role: 'COMPANY' });
      if (!validation.isValid) {
        return sendError(res, 'Validation failed for company registration.', 400, 'VALIDATION_ERROR', validation.errors);
      }

      const result = await authService.registerCompany(req.body);
      return sendSuccess(res, result, 'Company registered successfully.', 201);
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/auth/login
   */
  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const validation = validateLogin(req.body);
      if (!validation.isValid) {
        return sendError(res, 'Email and password are required.', 400, 'VALIDATION_ERROR', validation.errors);
      }

      const result = await authService.login(req.body);
      return sendSuccess(res, result, 'User authenticated successfully.');
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/auth/me (Protected route)
   */
  async getMe(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Authentication required.', 401, 'AUTH_REQUIRED');
      }

      const user = await authService.getCurrentUser(req.user.userId);
      return sendSuccess(res, { user }, 'User session profile retrieved.');
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/auth/logout
   */
  async logout(req: Request, res: Response) {
    const authHeader = req.headers['authorization'];
    if (authHeader) {
      const parts = authHeader.split(' ');
      if (parts.length === 2 && parts[0].toLowerCase() === 'bearer') {
        const token = parts[1];
        // Revoke issued JWTs (keep static dev demo tokens active only if explicitly testing JWTs)
        if (!token.startsWith('demo-')) {
          revokeToken(token);
        }
      }
    }
    return sendSuccess(res, { sessionRevoked: true }, 'Logged out successfully. Token invalidated.');
  },
};
