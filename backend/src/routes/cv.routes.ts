import { Router } from 'express';
import { cvController } from '../controllers/cv.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router: Router = Router();

// All CV endpoints require active authentication
router.use(authenticateToken);

router.get('/', cvController.getCV);
router.post('/', cvController.saveCV);
router.put('/', cvController.saveCV);
router.patch('/config', cvController.updateConfig);
router.post('/export-pdf', cvController.exportPDF);
router.get('/export-pdf', cvController.exportPDF);

export default router;
