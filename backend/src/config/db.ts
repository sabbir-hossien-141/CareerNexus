import { PrismaClient } from '@prisma/client';
import net from 'net';
import { ENV } from './env';

let prisma: PrismaClient | null = null;
let isConnected = false;
let connectionError: string | null = null;

try {
  prisma = new PrismaClient({
    datasources: {
      db: {
        url: ENV.DATABASE_URL,
      },
    },
    // Keep Prisma client quiet on console so offline development doesn't trigger unhandled errors
    log: [],
  });
} catch (err: any) {
  connectionError = err.message || 'Prisma client initialization failed';
}

/**
 * Lightweight TCP socket check to test if PostgreSQL port is open
 * without triggering Prisma's unhandled stderr logs.
 */
function isPortReachable(host: string, port: number, timeoutMs = 800): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    let resolved = false;

    socket.setTimeout(timeoutMs);
    socket.once('connect', () => {
      resolved = true;
      socket.destroy();
      resolve(true);
    });

    const cleanup = () => {
      if (!resolved) {
        resolved = true;
        socket.destroy();
        resolve(false);
      }
    };

    socket.once('timeout', cleanup);
    socket.once('error', cleanup);
    socket.connect(port, host);
  });
}

/**
 * Initializes and tests the database connection.
 * Returns true if PostgreSQL is reachable, false otherwise.
 */
export async function testDbConnection(): Promise<{ connected: boolean; message: string; details?: any }> {
  if (!prisma) {
    return {
      connected: false,
      message: connectionError || 'Prisma client not initialized',
    };
  }

  // Parse connection host and port from DATABASE_URL
  let host = 'localhost';
  let port = 5432;
  try {
    const parsed = new URL(ENV.DATABASE_URL);
    host = parsed.hostname || 'localhost';
    port = parsed.port ? parseInt(parsed.port, 10) : 5432;
  } catch {
    // URL parse fallback
  }

  // Pre-flight check: is port listening?
  const portOpen = await isPortReachable(host, port, 500);
  if (!portOpen) {
    isConnected = false;
    connectionError = `PostgreSQL port ${port} is not listening on ${host}. System is in resilient repository mode for local development.`;
    return {
      connected: false,
      message: connectionError,
    };
  }

  try {
    // Port is open, test actual query
    await prisma.$queryRaw`SELECT 1 as health_check`;
    isConnected = true;
    connectionError = null;
    return {
      connected: true,
      message: 'PostgreSQL connection verified via Prisma ORM',
    };
  } catch (err: any) {
    isConnected = false;
    connectionError = err.message || 'PostgreSQL query failed';
    return {
      connected: false,
      message: 'PostgreSQL database unreachable. Operating in resilient repository mode.',
      details: connectionError,
    };
  }
}

export function getDbStatus() {
  return {
    engine: 'Prisma ORM / PostgreSQL',
    connected: isConnected,
    connectionUrl: ENV.DATABASE_URL ? ENV.DATABASE_URL.replace(/:[^:@]*@/, ':****@') : 'Not Configured',
    error: connectionError,
  };
}

export async function isDatabaseConnected(): Promise<boolean> {
  const result = await testDbConnection();
  return result.connected;
}

let prismaClientInstance: any = prisma;
if (!prismaClientInstance) {
  try {
    prismaClientInstance = new PrismaClient({
      datasources: { db: { url: ENV.DATABASE_URL } },
      log: [],
    });
  } catch (err: any) {
    connectionError = err?.message || 'Prisma client initialization failed';
    // Provide a safe dummy proxy so property access doesn't throw during startup
    prismaClientInstance = new Proxy({}, {
      get: () => () => Promise.resolve(null),
    });
  }
}

export { prismaClientInstance as prisma };
