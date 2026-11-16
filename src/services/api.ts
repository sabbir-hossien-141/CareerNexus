import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';

// Base API configuration
const API_URL = (import.meta as any).env?.VITE_API_URL || '/api';

const DEMO_LOGIN_ACCOUNTS: Record<string, string> = {
  STUDENT: 'student@careernexus.edu',
  JOB_SEEKER: 'student@careernexus.edu',
  COMPANY: 'recruiter@techcorp.com',
  ADMIN: 'admin@careernexus.edu',
  OWNER: 'owner@careernexus.edu',
};

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

function getStorage(): Storage | null {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return null;
  }
  return localStorage;
}

function decodeBase64Url(segment: string): string | null {
  try {
    const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), '=');
    if (typeof atob === 'function') {
      return atob(padded);
    }
    if (typeof Buffer !== 'undefined') {
      return Buffer.from(padded, 'base64').toString('utf8');
    }
    return null;
  } catch {
    return null;
  }
}

function isAuthEndpoint(url?: string): boolean {
  if (!url) return false;
  return /\/auth\/(login|register)/.test(url);
}

/**
 * Checks whether a stored JWT token is expired (or malformed).
 * Non-JWT demo strings (without 3 dot-separated segments) are treated as non-expiring.
 */
export function isJwtExpired(token: string | null | undefined, clockSkewMs = 5000): boolean {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;

  const decodedPayload = decodeBase64Url(parts[1]);
  if (!decodedPayload) return true;

  try {
    const payload = JSON.parse(decodedPayload) as { exp?: unknown };
    if (typeof payload.exp === 'number') {
      return payload.exp * 1000 <= Date.now() + clockSkewMs;
    }
    return false;
  } catch {
    return true;
  }
}

let inFlightRefresh: Promise<string | null> | null = null;

/**
 * Obtains a fresh demo JWT for the active role and persists it to localStorage.
 * Concurrent calls share a single in-flight request.
 */
export async function refreshDemoSessionToken(): Promise<string | null> {
  if (inFlightRefresh) {
    return inFlightRefresh;
  }

  inFlightRefresh = (async () => {
    const storage = getStorage();
    const role = (storage?.getItem('careernexus_role') || 'STUDENT').toUpperCase();
    const email = DEMO_LOGIN_ACCOUNTS[role] || DEMO_LOGIN_ACCOUNTS.STUDENT;

    try {
      const response = await axios.post(
        `${API_URL}/auth/login`,
        { email, password: 'password123' },
        {
          timeout: 10000,
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
        }
      );
      const freshToken: string | undefined = response.data?.data?.token;
      if (freshToken && storage) {
        storage.setItem('careernexus_token', freshToken);
      }
      return freshToken || null;
    } catch {
      return null;
    } finally {
      inFlightRefresh = null;
    }
  })();

  return inFlightRefresh;
}

export const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Request interceptor: proactively purge/refresh expired JWTs and attach bearer token
api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const storage = getStorage();
    if (!storage || isAuthEndpoint(config.url)) {
      return config;
    }

    let token = storage.getItem('careernexus_token');
    if (token && isJwtExpired(token)) {
      storage.removeItem('careernexus_token');
      token = await refreshDemoSessionToken();
    }

    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor: recover from 401 expired/invalid tokens transparently and standardize errors
api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;
    const responseData = error.response?.data as any;
    const errorCode = responseData?.error?.code;

    const shouldRecoverAuth =
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthEndpoint(originalRequest.url) &&
      (errorCode === 'TOKEN_EXPIRED' ||
        errorCode === 'INVALID_TOKEN' ||
        errorCode === 'TOKEN_REVOKED' ||
        !errorCode ||
        errorCode === 'AUTH_REQUIRED');

    if (shouldRecoverAuth && originalRequest) {
      originalRequest._retry = true;
      const storage = getStorage();
      storage?.removeItem('careernexus_token');
      const freshToken = await refreshDemoSessionToken();
      if (freshToken) {
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${freshToken}`;
        }
        return api(originalRequest);
      }
    }

    const message =
      responseData?.error?.message ||
      responseData?.message ||
      error.message ||
      'An unexpected network error occurred';

    console.error('[API Error]:', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      message,
    });

    return Promise.reject({
      status: error.response?.status || 500,
      code: errorCode || 'NETWORK_ERROR',
      message,
      details: responseData?.error?.details,
    });
  }
);

export default api;

