import { Router, Request, Response, NextFunction } from 'express';
import { auditService } from '../services/audit.service';
import { authenticate } from '../middleware/auth.middleware';
import { sendSuccess } from '../utils/response';
import { AppError } from '../middleware/errorHandler';

const router = Router();

router.use(authenticate);

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    if (!user || (user.role !== 'ADMIN' && user.role !== 'OWNER')) {
      throw new AppError('Administrative credentials required to view audit logs', 403, 'FORBIDDEN');
    }

    const { actorId, action, targetType, limit } = req.query;
    const logs = await auditService.getLogs({
      actorId: actorId as string,
      action: action as string,
      targetType: targetType as string,
      limit: limit ? Number(limit) : undefined,
    });

    return sendSuccess(res, { logs, total: logs.length }, 'Audit logs retrieved');
  } catch (err) {
    next(err);
  }
});

export default router;
