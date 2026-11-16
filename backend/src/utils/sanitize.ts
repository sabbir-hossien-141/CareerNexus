import { AppError } from '../middleware/errorHandler';

/**
 * Strips script tags, inline event handlers, and null bytes from user-supplied text
 * to prevent stored XSS payloads while preserving legitimate punctuation.
 */
export function sanitizeText(input: unknown): string {
  if (input === null || input === undefined) return '';
  let text = String(input);
  // Remove null bytes
  text = text.replace(/\0/g, '');
  // Strip <script>...</script> blocks
  text = text.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  // Strip standalone dangerous HTML tags (<iframe, <object, <embed, <svg onload=...)
  text = text.replace(/<\/?(?:script|iframe|object|embed|form|meta|link)\b[^>]*>/gi, '');
  // Strip inline JS event handlers (onerror=, onload=, onclick=, etc.)
  text = text.replace(/\bon[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  // Strip javascript: pseudo-protocol
  text = text.replace(/javascript\s*:/gi, '');
  return text.trim();
}

/**
 * Checks whether raw input contains obvious active script injection patterns.
 */
export function containsScriptInjection(input: unknown): boolean {
  if (typeof input !== 'string') return false;
  return (
    /<script\b/i.test(input) ||
    /javascript\s*:/i.test(input) ||
    /\bon(?:error|load|click|mouseover|focus)\s*=/i.test(input)
  );
}

/**
 * Validates that an optional external URL uses http:// or https:// only.
 * Rejects javascript:, data:, vbscript:, file:, etc.
 */
export function validateSafeUrl(input: unknown, fieldName = 'URL'): string {
  if (input === null || input === undefined) return '';
  const trimmed = String(input).trim();
  if (!trimmed) return '';

  // Explicitly block dangerous schemes
  if (/^(?:javascript|data|vbscript|file)\s*:/i.test(trimmed)) {
    throw new AppError(
      `Invalid ${fieldName}: unsafe URI scheme is not permitted.`,
      400,
      'INVALID_URL'
    );
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new AppError(
        `Invalid ${fieldName}: only http:// and https:// URLs are permitted.`,
        400,
        'INVALID_URL'
      );
    }
    return trimmed;
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(
      `Invalid ${fieldName}: must be a valid http(s) URL.`,
      400,
      'INVALID_URL'
    );
  }
}
