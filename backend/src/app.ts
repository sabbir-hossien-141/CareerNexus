import express, { Express, Request, Response, NextFunction } from 'express';
import { corsMiddleware } from './middleware/cors';
import { requestLogger } from './middleware/requestLogger';
import { apiSecurityHeaders, apiRateLimiter } from './middleware/security';
import { errorHandler, AppError } from './middleware/errorHandler';
import healthRoutes from './routes/health.routes';
import authRoutes from './routes/auth.routes';
import profileRoutes from './routes/profile.routes';
import cvRoutes from './routes/cv.routes';
import courseRoutes from './routes/course.routes';
import paymentRoutes from './routes/payment.routes';
import aiRoutes from './routes/ai.routes';
import jobRoutes from './routes/job.routes';
import applicationRoutes from './routes/application.routes';
import companyRoutes from './routes/company.routes';
import adminRoutes from './routes/admin.routes';
import ownerRoutes from './routes/owner.routes';
import auditRoutes from './routes/audit.routes';
import { sendSuccess } from './utils/response';

const app: Express = express();

// Global Middlewares
app.use(corsMiddleware);
app.use('/api', apiSecurityHeaders);
app.use('/api', apiRateLimiter);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use('/api', requestLogger);

// API Base Information
app.get('/api', (req: Request, res: Response) => {
  return sendSuccess(res, {
    project: 'CareerNexus REST API',
    version: '1.0.0',
    documentation: '/docs',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      profile: '/api/profile',
      skillsTaxonomy: '/api/profile/taxonomy',
      cv: '/api/cv',
      jobs: '/api/jobs',
      applications: '/api/applications',
      company: '/api/company',
      courses: '/api/courses',
      ai: '/api/ai',
      payment: '/api/payment',
      admin: '/api/admin',
      owner: '/api/owner',
      audit: '/api/audit',
    },
  }, 'Welcome to CareerNexus API Engine');
});

// Mount Routes
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/cv', cvRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/company', companyRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/owner', ownerRoutes);
app.use('/api/audit', auditRoutes);

// Catch-all 404 for unmapped API routes
app.all('/api/*', (req: Request, res: Response, next: NextFunction) => {
  next(new AppError(`Endpoint not found: ${req.method} ${req.originalUrl}`, 404, 'NOT_FOUND'));
});

// Centralized Error Handling Middleware (must be after all routes)
app.use(errorHandler);

export { app };
export default app;
