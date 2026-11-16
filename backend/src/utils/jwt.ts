import jwt from 'jsonwebtoken';
import { ENV } from '../config/env';

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
  fullName: string;
}

/**
 * Signs a stateless JSON Web Token (JWT) with standard expiration (NFR-03 compliance).
 */
export function generateToken(payload: TokenPayload, expiresIn: string | number = ENV.JWT_EXPIRES_IN): string {
  return jwt.sign(payload, ENV.JWT_SECRET, {
    expiresIn: expiresIn as jwt.SignOptions['expiresIn'],
  });
}

/**
 * Verifies and decodes a signed JWT.
 */
export function verifyToken(token: string): TokenPayload {
  return jwt.verify(token, ENV.JWT_SECRET) as TokenPayload;
}
