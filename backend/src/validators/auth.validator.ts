import { containsScriptInjection } from '../utils/sanitize';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegistration(data: any): ValidationResult {
  const errors: string[] = [];

  if (!data || typeof data !== 'object') {
    return { isValid: false, errors: ['Request body must be a JSON object'] };
  }

  // Email validation
  if (!data.email || typeof data.email !== 'string') {
    errors.push('Email is required');
  } else if (!EMAIL_REGEX.test(data.email.trim())) {
    errors.push('A valid email address is required (e.g. user@domain.com)');
  }

  // Password validation
  if (!data.password || typeof data.password !== 'string') {
    errors.push('Password is required');
  } else if (data.password.length < 6) {
    errors.push('Password must be at least 6 characters in length');
  }

  // Full name validation
  if (!data.fullName || typeof data.fullName !== 'string' || data.fullName.trim().length < 2) {
    errors.push('Full name must be at least 2 characters in length');
  } else if (containsScriptInjection(data.fullName)) {
    errors.push('Full name contains unsafe characters or script content');
  }

  // Role validation
  const allowedRoles = ['JOB_SEEKER', 'COMPANY', 'ADMIN', 'OWNER', 'STUDENT'];
  if (data.role && !allowedRoles.includes(data.role)) {
    errors.push(`Role must be one of: ${allowedRoles.join(', ')}`);
  }

  // Company specific validation
  if (data.role === 'COMPANY') {
    if (!data.companyName || typeof data.companyName !== 'string' || data.companyName.trim().length < 2) {
      errors.push('Company name is required for company registration');
    } else if (containsScriptInjection(data.companyName)) {
      errors.push('Company name contains unsafe characters or script content');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

export function validateLogin(data: any): ValidationResult {
  const errors: string[] = [];

  if (!data || typeof data !== 'object') {
    return { isValid: false, errors: ['Request body must be a JSON object'] };
  }

  if (!data.email || typeof data.email !== 'string' || !EMAIL_REGEX.test(data.email.trim())) {
    errors.push('Valid email is required');
  }

  if (!data.password || typeof data.password !== 'string') {
    errors.push('Password is required');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
