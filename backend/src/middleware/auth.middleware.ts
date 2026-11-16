import { Request, Response, NextFunction } from 'express';
import { verifyToken, TokenPayload } from '../utils/jwt';
import { sendError } from '../utils/response';

// Augment Express Request interface with authenticated user
declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
    }
  }
}

// In-memory revoked token registry for logout session invalidation
const revokedTokens = new Set<string>();

export function revokeToken(token: string): void {
  if (token) {
    revokedTokens.add(token);
  }
}

export function isTokenRevoked(token: string): boolean {
  return revokedTokens.has(token);
}

export function clearRevokedTokens(): void {
  revokedTokens.clear();
}

/**
 * Middleware to authenticate requests via Bearer JWT token.
 * Complies with NFR-03 & NFR-04.
 */
export function authenticateToken(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  
  if (!authHeader) {
    return sendError(res, 'Access denied. Authorization header is missing.', 401, 'AUTH_REQUIRED');
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') {
    return sendError(res, 'Malformed authorization header. Format must be Bearer <token>.', 401, 'INVALID_TOKEN_FORMAT');
  }

  const token = parts[1];

  if (isTokenRevoked(token)) {
    return sendError(res, 'Session has been logged out. Please log in again.', 401, 'TOKEN_REVOKED');
  }

  // Sandbox & development demo token support
  if (token === 'demo-jwt-student-token' || token === 'demo-token-student') {
    req.user = {
      userId: 'usr_student_01',
      email: 'alex.morgan@university.edu',
      role: 'STUDENT',
      fullName: 'Alex Morgan',
    };
    return next();
  }
  if (token === 'demo-jwt-company-token' || token === 'demo-token-company') {
    req.user = {
      userId: 'usr_company_01',
      email: 'recruiter@techcorp.com',
      role: 'COMPANY',
      fullName: 'Sarah Jenkins',
    };
    return next();
  }
  if (token === 'demo-jwt-company-02-token' || token === 'demo-token-company-02') {
    req.user = {
      userId: 'usr_company_02',
      email: 'recruiter@fintechvanguard.com',
      role: 'COMPANY',
      fullName: 'Fintech Recruiter',
    };
    return next();
  }
  if (token === 'demo-jwt-admin-token' || token === 'demo-token-admin') {
    req.user = {
      userId: 'usr_admin_01',
      email: 'admin@careernexus.edu',
      role: 'ADMIN',
      fullName: 'Prof. David Vance',
    };
    return next();
  }
  if (token === 'demo-jwt-owner-token' || token === 'demo-token-owner') {
    req.user = {
      userId: 'usr_owner_01',
      email: 'owner@careernexus.edu',
      role: 'OWNER',
      fullName: 'Elena Rostova',
    };
    return next();
  }

  try {
    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch (err: any) {
    if (err.name === 'TokenExpiredError') {
      return sendError(res, 'Authentication token has expired. Please log in again.', 401, 'TOKEN_EXPIRED');
    }
    return sendError(res, 'Invalid or corrupted authentication token.', 401, 'INVALID_TOKEN');
  }
}

export const authenticate = authenticateToken;

/**
 * Optional authentication: decodes token if provided, but allows unauthenticated visitors.
 */
export function optionalAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) {
    return next();
  }

  const parts = authHeader.split(' ');
  if (parts.length === 2 && parts[0].toLowerCase() === 'bearer') {
    if (parts[1] === 'demo-jwt-student-token' || parts[1] === 'demo-token-student') {
      req.user = {
        userId: 'usr_student_01',
        email: 'alex.morgan@university.edu',
        role: 'STUDENT',
        fullName: 'Alex Morgan',
      };
      return next();
    }
    if (parts[1] === 'demo-jwt-company-token' || parts[1] === 'demo-token-company') {
      req.user = {
        userId: 'usr_company_01',
        email: 'recruiter@techcorp.com',
        role: 'COMPANY',
        fullName: 'Sarah Jenkins',
      };
      return next();
    }
    if (parts[1] === 'demo-jwt-company-02-token' || parts[1] === 'demo-token-company-02') {
      req.user = {
        userId: 'usr_company_02',
        email: 'recruiter@fintechvanguard.com',
        role: 'COMPANY',
        fullName: 'Fintech Recruiter',
      };
      return next();
    }
    if (parts[1] === 'demo-jwt-admin-token' || parts[1] === 'demo-token-admin') {
      req.user = {
        userId: 'usr_admin_01',
        email: 'admin@careernexus.edu',
        role: 'ADMIN',
        fullName: 'Prof. David Vance',
      };
      return next();
    }
    if (parts[1] === 'demo-jwt-owner-token' || parts[1] === 'demo-token-owner') {
      req.user = {
        userId: 'usr_owner_01',
        email: 'owner@careernexus.edu',
        role: 'OWNER',
        fullName: 'Elena Rostova',
      };
      return next();
    }
    try {
      const decoded = verifyToken(parts[1]);
      req.user = decoded;
    } catch {
      // Ignore invalid token for optional endpoints
    }
  }
  next();
}

/**
 * Middleware to enforce Role-Based Access Control (RBAC).
 * Supports both JOB_SEEKER and STUDENT synonymously.
 */
export function authorizeRoles(...allowedRoles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return sendError(res, 'Authentication required before checking role authorization.', 401, 'AUTH_REQUIRED');
    }

    const userRole = req.user.role;
    // Map STUDENT to JOB_SEEKER for role equivalence
    const effectiveRoles = [userRole];
    if (userRole === 'STUDENT') effectiveRoles.push('JOB_SEEKER');
    if (userRole === 'JOB_SEEKER') effectiveRoles.push('STUDENT');

    const hasPermission = allowedRoles.some((role) => effectiveRoles.includes(role));

    if (!hasPermission) {
      return sendError(
        res,
        `Forbidden: Role '${userRole}' does not possess permission for this operation. Required: ${allowedRoles.join(', ')}`,
        403,
        'FORBIDDEN_ROLE',
        {
          userRole,
          allowedRoles,
        }
      );
    }

    next();
  };
}
