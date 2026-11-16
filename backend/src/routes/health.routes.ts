import { Router, Request, Response } from 'express';
import { testDbConnection, getDbStatus } from '../config/db';
import { sendSuccess } from '../utils/response';

const router = Router();
const startTime = Date.now();

router.get('/', async (req: Request, res: Response) => {
  const dbHealth = await testDbConnection();
  const dbInfo = getDbStatus();

  const healthData = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor((Date.now() - startTime) / 1000),
    environment: process.env.NODE_ENV || 'development',
    version: '1.0.0',
    platform: 'CareerNexus Core Services',
    database: {
      status: dbHealth.connected ? 'connected' : 'offline_fallback',
      engine: dbInfo.engine,
      message: dbHealth.message,
      connectionUrl: dbInfo.connectionUrl,
    },
    services: {
      authentication: 'ready (JWT + bcrypt)',
      roleAccessControl: 'active (5 Roles: Student, Company, Admin, Owner, Gateway)',
      aiAssistant: Boolean(process.env.GEMINI_API_KEY) ? 'gemini-active' : 'simulation-mode',
      paymentGateway: 'nexuspay-sandbox-ready',
      cvEngine: 'ready (PDF export pipeline)',
    },
    system: {
      nodeVersion: process.version,
      memoryUsageMB: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
    },
  };

  return sendSuccess(res, healthData, 'CareerNexus system health check');
});

export default router;
