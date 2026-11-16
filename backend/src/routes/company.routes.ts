import { Router } from 'express';
import { companyController } from '../controllers/company.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Enforce authentication on all company dashboard endpoints
router.use(authenticate);

// Company Profile endpoints (FR-22)
router.get('/profile', companyController.getProfile);
router.put('/profile', companyController.updateProfile);

// Job Management endpoints (FR-22)
router.get('/jobs', companyController.listJobs);
router.post('/jobs', companyController.createJob);
router.put('/jobs/:id', companyController.updateJob);
router.patch('/jobs/:id/status', companyController.updateJobStatus);
router.delete('/jobs/:id', companyController.deleteJob);

// Applicant Review & Management endpoints (FR-23)
router.get('/applications', companyController.listApplications);
router.get('/applications/:id', companyController.getApplicationById);
router.patch('/applications/:id/status', companyController.updateApplicationStatus);

export default router;
