import { Router } from 'express';
import { applicationController } from '../controllers/application.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/my', applicationController.getMyApplications);
router.get('/:id', applicationController.getApplicationById);
router.patch('/:id/status', applicationController.updateStatus);

export default router;
