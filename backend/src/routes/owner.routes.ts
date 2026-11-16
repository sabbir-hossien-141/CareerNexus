import { Router } from 'express';
import { ownerController } from '../controllers/owner.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

// Platform Overview & Reports
router.get('/overview', ownerController.getPlatformOverview);
router.get('/reports/users', ownerController.getUserReport);
router.get('/reports/companies', ownerController.getCompanyReport);
router.get('/reports/jobs', ownerController.getJobReport);
router.get('/reports/courses', ownerController.getCourseReport);
router.get('/reports/payments', ownerController.getPaymentReport);

// Admin Account Governance
router.get('/admins', ownerController.listAdmins);
router.post('/admins', ownerController.createAdmin);
router.put('/admins/:id/permissions', ownerController.updateAdminPermissions);
router.patch('/admins/:id/status', ownerController.suspendAdmin);
router.delete('/admins/:id', ownerController.deleteAdmin);

export default router;
