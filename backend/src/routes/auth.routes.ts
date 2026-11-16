import { Router, Request, Response } from 'express';
import { authController } from '../controllers/auth.controller';
import { authenticateToken, authorizeRoles } from '../middleware/auth.middleware';
import { authRateLimiter } from '../middleware/security';
import { sendSuccess } from '../utils/response';

const router = Router();

// Public Authentication Endpoints (rate-limited against brute force)
router.post('/register/job-seeker', authRateLimiter, authController.registerJobSeeker);
router.post('/register/company', authRateLimiter, authController.registerCompany);
router.post('/login', authRateLimiter, authController.login);
router.post('/logout', authController.logout);

// Protected Identity & Profile
router.get('/me', authenticateToken, authController.getMe);

// Verification test endpoints for automated testing of RBAC permissions
router.get(
  '/test/job-seeker-only',
  authenticateToken,
  authorizeRoles('JOB_SEEKER'),
  (req: Request, res: Response) => {
    return sendSuccess(res, { granted: true, role: req.user?.role }, 'Access granted to Job Seeker resource.');
  }
);

router.get(
  '/test/company-only',
  authenticateToken,
  authorizeRoles('COMPANY'),
  (req: Request, res: Response) => {
    return sendSuccess(res, { granted: true, role: req.user?.role }, 'Access granted to Company resource.');
  }
);

router.get(
  '/test/admin-only',
  authenticateToken,
  authorizeRoles('ADMIN', 'OWNER'),
  (req: Request, res: Response) => {
    return sendSuccess(res, { granted: true, role: req.user?.role }, 'Access granted to Administrator resource.');
  }
);

export default router;
