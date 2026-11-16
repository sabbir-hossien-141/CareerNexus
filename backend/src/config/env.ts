import path from 'path';
import dotenv from 'dotenv';

// Load root .env first, then backend/.env if present (without overriding explicit shell env vars)
dotenv.config();
dotenv.config({ path: path.resolve(process.cwd(), 'backend/.env') });

export const ENV = {
  PORT: process.env.BACKEND_PORT || (process.env.NODE_ENV === 'production' ? process.env.PORT : undefined) || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  DATABASE_URL: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/careernexus?schema=public',
  JWT_SECRET: process.env.JWT_SECRET || 'careernexus_super_secure_jwt_secret_dev_2026',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3000,http://localhost:5173',
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
  GEMINI_MODEL: process.env.GEMINI_MODEL || 'gemini-3.8-flash',
  PAYMENT_GATEWAY_URL: process.env.PAYMENT_GATEWAY_URL || 'https://sandbox.nexuspay.io/api',
  PAYMENT_SECRET_KEY: process.env.PAYMENT_SECRET_KEY || 'nx_sec_test_992182749',
  PAYMENT_CURRENCY: process.env.PAYMENT_CURRENCY || 'USD',
  PDF_STORAGE_MODE: process.env.PDF_STORAGE_MODE || 'memory-stream',
  MAX_CV_PDF_SIZE_MB: Number(process.env.MAX_CV_PDF_SIZE_MB || 5),
};

