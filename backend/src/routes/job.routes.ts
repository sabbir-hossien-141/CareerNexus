import { Router } from 'express';
import { jobController } from '../controllers/job.controller';
import { authenticate, optionalAuth } from '../middleware/auth.middleware';

const router = Router();

// Public / optional auth
router.get('/', optionalAuth, jobController.listJobs);
router.get('/my/bookmarks', authenticate, jobController.getMyBookmarks);
router.get('/:id', optionalAuth, jobController.getJobById);

// Authenticated Student actions
router.post('/:id/bookmark', authenticate, jobController.addBookmark);
router.delete('/:id/bookmark', authenticate, jobController.removeBookmark);
router.post('/:id/apply', authenticate, jobController.applyToJob);

export default router;
