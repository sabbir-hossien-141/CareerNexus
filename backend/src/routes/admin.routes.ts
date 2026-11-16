import { Router } from 'express';
import { adminController } from '../controllers/admin.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

// User Management
router.get('/users', adminController.getUsers);
router.patch('/users/:id/status', adminController.updateUserStatus);
router.patch('/users/:id/role', adminController.updateUserRole);

// Company Management
router.get('/companies', adminController.getCompanies);
router.patch('/companies/:id/verify', adminController.verifyCompany);

// Job Management
router.get('/jobs', adminController.getAllJobs);
router.patch('/jobs/:id/status', adminController.updateJobStatus);
router.delete('/jobs/:id', adminController.deleteJob);

// Course Management
router.get('/courses', adminController.getCourses);
router.post('/courses', adminController.createCourse);
router.put('/courses/:id', adminController.updateCourse);

// Content Management
router.get('/content', adminController.getContentSettings);
router.put('/content', adminController.updateContentSettings);

// AI Configuration
router.get('/ai-config', adminController.getAIConfig);
router.put('/ai-config', adminController.updateAIConfig);

// Audit Logs
router.get('/audit-logs', adminController.getAuditLogs);

export default router;
