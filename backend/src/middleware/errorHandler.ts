import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/response';

export class AppError extends Error {
  statusCode: number;
  code: string;
  details?: any;

  constructor(message: string, statusCode = 500, code = 'APP_ERROR', details?: any) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }
}

export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
) {
  // Log server-side error with context
  console.error(`[Error] ${req.method} ${req.originalUrl}:`, {
    message: err.message,
    code: err.code,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });

  // Handle specific known error types
  if (err instanceof AppError) {
    return sendError(res, err.message, err.statusCode, err.code, err.details);
  }

  // Handle Prisma errors
  if (err.name === 'PrismaClientKnownRequestError') {
    if (err.code === 'P2002') {
      return sendError(res, 'A record with this unique identifier already exists.', 409, 'DUPLICATE_ENTRY', {
        fields: err.meta?.target,
      });
    }
    if (err.code === 'P2025') {
      return sendError(res, 'The requested resource was not found.', 404, 'NOT_FOUND');
    }
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    return sendError(res, 'Invalid authentication token.', 401, 'INVALID_TOKEN');
  }
  if (err.name === 'TokenExpiredError') {
    return sendError(res, 'Your session has expired. Please log in again.', 401, 'TOKEN_EXPIRED');
  }

  // Handle JSON parse errors
  if (err instanceof SyntaxError && 'body' in err) {
    return sendError(res, 'Malformed JSON payload provided.', 400, 'BAD_REQUEST');
  }

  // Fallback internal error
  const message = process.env.NODE_ENV === 'development' ? err.message : 'An internal server error occurred';
  return sendError(res, message, 500, 'INTERNAL_SERVER_ERROR');
}
