import { Router } from 'express';
import { profileController } from '../controllers/profile.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router: Router = Router();

// Public skills taxonomy lookup
router.get('/taxonomy', profileController.getSkillsTaxonomy);

// All profile endpoints below require active authentication
router.use(authenticateToken);

// Personal Profile CRUD
router.get('/', profileController.getProfile);
router.put('/', profileController.updateProfile);

// Education CRUD
router.post('/education', profileController.addEducation);
router.put('/education/:id', profileController.updateEducation);
router.delete('/education/:id', profileController.deleteEducation);

// Skills CRUD
router.post('/skills', profileController.addSkill);
router.put('/skills/:id', profileController.updateSkill);
router.delete('/skills/:id', profileController.deleteSkill);

// Projects CRUD
router.post('/projects', profileController.addProject);
router.put('/projects/:id', profileController.updateProject);
router.delete('/projects/:id', profileController.deleteProject);

// Certifications CRUD
router.post('/certifications', profileController.addCertification);
router.put('/certifications/:id', profileController.updateCertification);
router.delete('/certifications/:id', profileController.deleteCertification);

// Career Goals CRUD
router.post('/career-goals', profileController.addCareerGoal);
router.put('/career-goals/:id', profileController.updateCareerGoal);
router.delete('/career-goals/:id', profileController.deleteCareerGoal);

export default router;
