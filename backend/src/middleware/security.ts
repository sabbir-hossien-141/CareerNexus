import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/response';

/**
 * Security Response Headers Middleware (NFR-04 / OWASP hardening)
 * Scoped to API responses so preview iframe embedding of HTML UI remains unaffected.
 */
export function apiSecurityHeaders(_req: Request, res: Response, next: NextFunction) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '0');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cache-Control', 'no-store');
  next();
}

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitBucket>();

/**
 * Clears in-memory rate limit buckets (used by automated test suites).
 */
export function resetRateLimitStore() {
  rateLimitStore.clear();
}

/**
 * Sliding-window in-memory rate limiter middleware.
 * Returns 429 TOO_MANY_REQUESTS with Retry-After header when threshold is exceeded.
 */
export function createRateLimiter(options: {
  windowMs: number;
  maxRequests: number;
  keyPrefix: string;
}) {
  return (req: Request, res: Response, next: NextFunction) => {
    const testKey = req.headers['x-rate-limit-key'];
    const clientIp =
      (typeof testKey === 'string' && testKey.trim()) ||
      req.ip ||
      req.socket.remoteAddress ||
      'unknown';

    const bucketKey = `${options.keyPrefix}:${clientIp}`;
    const now = Date.now();
    const existing = rateLimitStore.get(bucketKey);

    if (!existing || now >= existing.resetAt) {
      rateLimitStore.set(bucketKey, {
        count: 1,
        resetAt: now + options.windowMs,
      });
      res.setHeader('X-RateLimit-Limit', String(options.maxRequests));
      res.setHeader('X-RateLimit-Remaining', String(Math.max(0, options.maxRequests - 1)));
      return next();
    }

    existing.count += 1;
    const remaining = Math.max(0, options.maxRequests - existing.count);
    res.setHeader('X-RateLimit-Limit', String(options.maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(remaining));

    if (existing.count > options.maxRequests) {
      const retryAfterSeconds = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSeconds));
      return sendError(
        res,
        'Too many requests. Please wait before retrying.',
        429,
        'TOO_MANY_REQUESTS',
        { retryAfterSeconds }
      );
    }

    return next();
  };
}

// Auth-specific limiter (e.g. 25 attempts per 60 seconds per client key/IP)
export const authRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 25,
  keyPrefix: 'auth',
});

// General API limiter (e.g. 300 requests per 60 seconds per client key/IP)
export const apiRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 300,
  keyPrefix: 'api',
});
