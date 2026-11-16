import { Router } from 'express';
import { aiController } from '../controllers/ai.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// All AI endpoints require authentication
router.use(authenticate);

router.post('/chat', aiController.chat);
router.post('/cv-analysis', aiController.cvAnalysis);
router.post('/skill-gap', aiController.skillGap);
router.post('/career-roadmap', aiController.careerRoadmap);
router.get('/recommendations', aiController.getRecommendations);

export default router;
