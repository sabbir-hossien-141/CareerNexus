import { Request, Response, NextFunction } from 'express';
import { createHmac, timingSafeEqual } from 'crypto';
import { courseService, paymentService } from '../services/course.service';
import { sendSuccess } from '../utils/response';
import { AppError } from '../middleware/errorHandler';
import { PaymentGatewayOutcome } from '../services/payment.gateway';
import { ENV } from '../config/env';

export const courseController = {
  /**
   * GET /api/courses
   * List course catalog with optional search, category, level, and price filters
   */
  async getCourses(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const { search, category, level, priceType } = req.query;

      const courses = await courseService.listCourses(userId, {
        search: search ? String(search) : undefined,
        category: category ? String(category) : undefined,
        level: level ? String(level) : undefined,
        priceType: priceType as any,
      });

      return sendSuccess(res, courses, 'Course catalog retrieved successfully.');
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/courses/:id
   * Get single course details
   */
  async getCourseById(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const { id } = req.params;

      const course = await courseService.getCourseById(id, userId);
      return sendSuccess(res, course, 'Course details retrieved successfully.');
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/courses/:id/lessons
   * Gated course lessons endpoint (FR-15): Paid courses require active enrollment / verified payment
   */
  async getCourseLessons(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      if (!userId) {
        throw new AppError('Authentication required to access course lessons.', 401, 'UNAUTHORIZED');
      }

      const { id } = req.params;
      const lessonsData = await courseService.getCourseLessons(id, userId);
      return sendSuccess(res, lessonsData, 'Course lessons retrieved successfully.');
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/courses/:id/enroll
   * Enroll directly in a free course (requires authenticated student)
   */
  async enrollFreeCourse(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const { id } = req.params;

      if (!userId) {
        throw new AppError('Authentication required to enroll.', 401, 'UNAUTHORIZED');
      }

      const result = await courseService.enrollFreeCourse(userId, id);
      return sendSuccess(res, result, result.message);
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/courses/my/enrollments
   * Get authenticated user's enrolled courses with progress
   */
  async getMyEnrollments(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      if (!userId) {
        throw new AppError('Authentication required to view enrollments.', 401, 'UNAUTHORIZED');
      }

      const enrollments = await courseService.getUserEnrollments(userId);
      return sendSuccess(res, enrollments, 'User enrollments retrieved successfully.');
    } catch (err) {
      next(err);
    }
  },

  /**
   * PATCH /api/courses/:id/progress
   * Update student course progress or mark lesson completed
   */
  async updateProgress(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const { id } = req.params;
      const { progress, completedLessonId } = req.body;

      if (!userId) {
        throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');
      }

      if (progress === undefined || isNaN(Number(progress))) {
        throw new AppError('Progress must be a valid numeric percentage between 0 and 100.', 400, 'INVALID_PROGRESS');
      }

      const result = await courseService.updateProgress(userId, id, Number(progress), completedLessonId);
      return sendSuccess(res, result, 'Course progress updated successfully.');
    } catch (err) {
      next(err);
    }
  },
};

export const paymentController = {
  /**
   * POST /api/payment/checkout
   * Initiate checkout session for a paid course
   */
  async initiateCheckout(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const { courseId } = req.body;

      if (!userId) {
        throw new AppError('Authentication required to initiate checkout.', 401, 'UNAUTHORIZED');
      }

      if (!courseId) {
        throw new AppError('Missing required courseId in checkout request.', 400, 'MISSING_COURSE_ID');
      }

      const checkoutData = await paymentService.initiateCoursePayment(userId, courseId);
      return sendSuccess(res, checkoutData, 'Demo payment session created.');
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/payment/callback
   * Process demo payment settlement or webhook simulation (SUCCESS / FAILED / PENDING / CANCELLED)
   * Requires authenticated user owning the payment OR valid HMAC-SHA256 x-gateway-signature header.
   */
  async processCallback(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      const { transactionRef, outcome } = req.body;

      if (!transactionRef) {
        throw new AppError('Transaction reference is required.', 400, 'MISSING_TXN_REF');
      }

      const validOutcomes: PaymentGatewayOutcome[] = ['SUCCESS', 'FAILED', 'PENDING', 'CANCELLED'];
      if (!outcome || !validOutcomes.includes(outcome as PaymentGatewayOutcome)) {
        throw new AppError(
          `Invalid outcome "${outcome}". Supported outcomes: ${validOutcomes.join(', ')}`,
          400,
          'INVALID_OUTCOME'
        );
      }

      // Enforce authentication or gateway webhook HMAC signature
      if (!userId) {
        const providedSig = String(req.headers['x-gateway-signature'] || '');
        const expectedSig = createHmac('sha256', ENV.PAYMENT_SECRET_KEY)
          .update(`${transactionRef}:${outcome}`)
          .digest('hex');

        const sigValid =
          providedSig.length === expectedSig.length &&
          timingSafeEqual(Buffer.from(providedSig), Buffer.from(expectedSig));

        if (!sigValid) {
          throw new AppError(
            'Payment callback requires an authenticated session or valid gateway signature.',
            401,
            'UNAUTHORIZED_CALLBACK'
          );
        }
      }

      const result = await paymentService.processPaymentCallback(transactionRef, outcome as PaymentGatewayOutcome, userId);
      return sendSuccess(res, result, result.message);
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/payment/history
   * Retrieve student payment history
   */
  async getPaymentHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      if (!userId) {
        throw new AppError('Authentication required to view payment history.', 401, 'UNAUTHORIZED');
      }

      const history = await paymentService.getPaymentHistory(userId);
      return sendSuccess(res, history, 'Payment history retrieved successfully.');
    } catch (err) {
      next(err);
    }
  },
};
