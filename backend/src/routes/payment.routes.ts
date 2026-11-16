import { Router } from 'express';
import { paymentController } from '../controllers/course.controller';
import { authenticate, optionalAuth } from '../middleware/auth.middleware';

const router = Router();

// Student payment initiation
router.post('/checkout', authenticate, paymentController.initiateCheckout);

// Payment callback / settlement simulation (requires either authenticated session or valid gateway webhook signature)
router.post('/callback', optionalAuth, paymentController.processCallback);

// Transaction history
router.get('/history', authenticate, paymentController.getPaymentHistory);

export default router;
