import { prisma, isDatabaseConnected } from '../config/db';
import { randomUUID } from 'crypto';

export interface AuditLogEntry {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetId?: string;
  details?: Record<string, any>;
  ipAddress?: string;
  createdAt: string;
}

// In-Memory fallback store for audit trails
export const inMemoryAuditLogs: AuditLogEntry[] = [
  {
    id: 'log_01',
    actorId: 'usr_admin_01',
    actorName: 'Prof. David Vance',
    actorRole: 'ADMIN',
    action: 'USER_VERIFY',
    targetType: 'User',
    targetId: 'usr_student_01',
    details: { reason: 'Academic CS senior status verified', status: 'ACTIVE' },
    ipAddress: '10.0.4.12',
    createdAt: new Date('2026-10-25T14:22:00Z').toISOString(),
  },
  {
    id: 'log_02',
    actorId: 'usr_admin_01',
    actorName: 'Prof. David Vance',
    actorRole: 'ADMIN',
    action: 'COMPANY_VERIFY',
    targetType: 'Company',
    targetId: 'comp_01',
    details: { companyName: 'TechCorp Cloud Solutions', verified: true },
    ipAddress: '10.0.4.12',
    createdAt: new Date('2026-10-26T09:15:00Z').toISOString(),
  },
  {
    id: 'log_03',
    actorId: 'usr_owner_01',
    actorName: 'Elena Rostova',
    actorRole: 'OWNER',
    action: 'ADMIN_PERMISSIONS_UPDATE',
    targetType: 'AdminAccount',
    targetId: 'usr_admin_01',
    details: { grantedBy: 'usr_owner_01', permissions: ['ALL_PERMISSIONS'] },
    ipAddress: '10.0.1.1',
    createdAt: new Date('2026-10-28T11:00:00Z').toISOString(),
  },
];

/**
 * Strips security-sensitive keys (passwords, tokens, API keys) from audit payloads
 */
function sanitizeAuditDetails(details?: any): Record<string, any> {
  if (!details || typeof details !== 'object') return {};
  const sanitized = { ...details };
  const sensitiveKeys = ['password', 'passwordHash', 'token', 'jwt', 'apiKey', 'secret', 'cardNumber', 'cvv'];

  for (const key of Object.keys(sanitized)) {
    if (sensitiveKeys.some((s) => key.toLowerCase().includes(s.toLowerCase()))) {
      sanitized[key] = '[REDACTED_SENSITIVE_DATA]';
    }
  }
  return sanitized;
}

export const auditService = {
  /**
   * Log an administrative or security-sensitive action
   */
  async log(params: {
    actorId: string;
    actorName?: string;
    actorRole?: string;
    action: string;
    targetType: string;
    targetId?: string;
    details?: any;
    ipAddress?: string;
  }): Promise<AuditLogEntry> {
    const entry: AuditLogEntry = {
      id: `log_${randomUUID().substring(0, 8)}`,
      actorId: params.actorId,
      actorName: params.actorName || 'System Administrator',
      actorRole: params.actorRole || 'ADMIN',
      action: params.action,
      targetType: params.targetType,
      targetId: params.targetId,
      details: sanitizeAuditDetails(params.details),
      ipAddress: params.ipAddress || '127.0.0.1',
      createdAt: new Date().toISOString(),
    };

    inMemoryAuditLogs.unshift(entry);

    if (await isDatabaseConnected()) {
      try {
        await prisma.auditLog.create({
          data: {
            id: entry.id,
            actorId: entry.actorId.startsWith('usr_') ? entry.actorId : undefined,
            action: entry.action,
            targetType: entry.targetType,
            targetId: entry.targetId,
            details: entry.details as any,
            ipAddress: entry.ipAddress,
          },
        });
      } catch (err) {
        console.warn('Prisma audit log persistence warning:', err);
      }
    }

    return entry;
  },

  /**
   * Query chronological audit logs
   */
  async getLogs(filters: {
    actorId?: string;
    action?: string;
    targetType?: string;
    limit?: number;
  } = {}): Promise<AuditLogEntry[]> {
    let result = [...inMemoryAuditLogs];

    if (filters.actorId) {
      result = result.filter((l) => l.actorId === filters.actorId);
    }
    if (filters.action && filters.action !== 'ALL') {
      result = result.filter((l) => l.action === filters.action);
    }
    if (filters.targetType && filters.targetType !== 'ALL') {
      result = result.filter((l) => l.targetType === filters.targetType);
    }

    const limit = filters.limit || 50;
    return result.slice(0, limit);
  },
};
