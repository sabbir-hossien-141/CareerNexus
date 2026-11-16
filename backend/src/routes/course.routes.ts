import { Router } from 'express';
import { courseController } from '../controllers/course.controller';
import { authenticate, optionalAuth } from '../middleware/auth.middleware';

const router = Router();

// Public course browsing with optional authentication
router.get('/', optionalAuth, courseController.getCourses);
router.get('/my/enrollments', authenticate, courseController.getMyEnrollments);
router.get('/:id', optionalAuth, courseController.getCourseById);
router.get('/:id/lessons', authenticate, courseController.getCourseLessons);

// Authenticated student actions
router.post('/:id/enroll', authenticate, courseController.enrollFreeCourse);
router.patch('/:id/progress', authenticate, courseController.updateProgress);

export default router;
