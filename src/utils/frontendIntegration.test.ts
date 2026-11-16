import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { AppProvider } from '../context/AppContext';
import App from '../App';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { CourseCard } from '../components/CourseCard';
import { ErrorBoundary } from '../components/ErrorBoundary';

test('Frontend Render Smoke: App root renders cleanly with default Student Dashboard', () => {
  const html = renderToStaticMarkup(React.createElement(App));
  assert.ok(html.includes('CareerNexus'), 'App shell must render CareerNexus branding');
  assert.ok(html.includes('UI-01 Student Dashboard'), 'Default student dashboard title must render');
  assert.ok(html.includes('Alex Morgan'), 'Default student persona must render');
});

test('Frontend Render Smoke: Auth LoginPage & RegisterPage render without errors', () => {
  const loginHtml = renderToStaticMarkup(
    React.createElement(
      AppProvider,
      null,
      React.createElement(LoginPage, {
        onSuccessLogin: () => {},
        onNavigateToRegister: () => {},
      })
    )
  );
  assert.ok(loginHtml.includes('Sign in') || loginHtml.includes('CareerNexus'), 'LoginPage must render form UI');

  const registerHtml = renderToStaticMarkup(
    React.createElement(
      AppProvider,
      null,
      React.createElement(RegisterPage, {
        onSuccessRegister: () => {},
        onNavigateToLogin: () => {},
      })
    )
  );
  assert.ok(registerHtml.includes('Create Account') || registerHtml.includes('CareerNexus'), 'RegisterPage must render form UI');
});

test('Frontend Render Smoke: CourseCard displays locked paid state vs enrolled state accurately', () => {
  const lockedPaidHtml = renderToStaticMarkup(
    React.createElement(CourseCard, {
      course: {
        id: 'crs_2',
        title: 'Production System Design',
        category: 'Architecture & DevOps',
        level: 'ADVANCED',
        instructor: 'Marcus Chen',
        description: 'Distributed systems design.',
        durationHours: 28,
        price: 49.99,
        isFree: false,
        enrolled: false,
        progress: 0,
      },
      onViewDetails: () => {},
      onEnroll: () => {},
      onContinue: () => {},
    })
  );
  assert.ok(lockedPaidHtml.includes('49.99'), 'Paid course must render price');
  assert.ok(lockedPaidHtml.includes('Enroll'), 'Unenrolled paid course must show enroll action');

  const enrolledHtml = renderToStaticMarkup(
    React.createElement(CourseCard, {
      course: {
        id: 'crs_1',
        title: 'Full-Stack Development',
        category: 'Software Engineering',
        level: 'BEGINNER',
        instructor: 'Dr. Angela Miller',
        description: 'React & Node.js.',
        durationHours: 18,
        price: 0,
        isFree: true,
        enrolled: true,
        progress: 75,
      },
      onViewDetails: () => {},
      onEnroll: () => {},
      onContinue: () => {},
    })
  );
  assert.ok(enrolledHtml.includes('75%'), 'Enrolled course must display progress bar percentage');
  assert.ok(enrolledHtml.includes('Continue'), 'Enrolled course must show continue action');
});

function makeTestJwt(payload: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${header}.${body}.sig`;
}

test('API Auth Recovery: isJwtExpired detects expired, near-expiry, malformed, valid, and demo tokens', async () => {
  const { isJwtExpired } = await import('../services/api');

  const pastExp = Math.floor(Date.now() / 1000) - 3600;
  const nearExp = Math.floor(Date.now() / 1000) + 2;
  const futureExp = Math.floor(Date.now() / 1000) + 3600;

  assert.equal(isJwtExpired(makeTestJwt({ sub: 'usr_1', exp: pastExp })), true);
  assert.equal(isJwtExpired(makeTestJwt({ sub: 'usr_1', exp: nearExp })), true);
  assert.equal(isJwtExpired(makeTestJwt({ sub: 'usr_1', exp: futureExp })), false);
  assert.equal(isJwtExpired('demo-jwt-student-token'), false);
  assert.equal(isJwtExpired('a.!!!.c'), true);
  assert.equal(isJwtExpired(null), false);
});

test('API Auth Recovery: proactively replaces expired JWT and retries on 401 without [API Error]', async () => {
  const axios = (await import('axios')).default;
  const { api } = await import('../services/api');

  const store = new Map<string, string>();
  const prevWindow = (globalThis as any).window;
  const prevLocalStorage = (globalThis as any).localStorage;
  const prevAdapter = api.defaults.adapter;
  const prevAxiosPost = axios.post;
  const prevConsoleError = console.error;

  const consoleErrors: unknown[][] = [];
  const authHeadersSeen: string[] = [];
  const expiredJwt = makeTestJwt({ sub: 'usr_student_01', exp: Math.floor(Date.now() / 1000) - 600 });
  const freshJwt = makeTestJwt({ sub: 'usr_student_01', exp: Math.floor(Date.now() / 1000) + 3600 });

  (globalThis as any).localStorage = {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => store.set(k, v),
    removeItem: (k: string) => store.delete(k),
    clear: () => store.clear(),
  };
  (globalThis as any).window = {};
  console.error = (...args: unknown[]) => consoleErrors.push(args);

  axios.post = (async () => ({
    data: { success: true, data: { token: freshJwt } },
  })) as any;

  let callCount = 0;
  api.defaults.adapter = async (config) => {
    callCount += 1;
    authHeadersSeen.push(String(config.headers?.Authorization || ''));
    // First call from proactive refresh should carry freshJwt; simulate 401 once anyway on call #2 test
    if (callCount === 2) {
      const err: any = new Error('Request failed with status code 401');
      err.config = config;
      err.response = {
        status: 401,
        data: { success: false, error: { code: 'TOKEN_EXPIRED', message: 'Authentication token has expired.' } },
      };
      throw err;
    }
    return {
      data: { success: true, data: { fullName: 'Alex Morgan' } },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    };
  };

  try {
    // Case 1: Expired JWT in localStorage is refreshed BEFORE sending /profile
    store.set('careernexus_token', expiredJwt);
    store.set('careernexus_role', 'STUDENT');
    const firstResult: any = await api.get('/profile');
    assert.equal(firstResult.data.fullName, 'Alex Morgan');
    assert.equal(authHeadersSeen[0], `Bearer ${freshJwt}`);
    assert.equal(store.get('careernexus_token'), freshJwt);
    assert.equal(consoleErrors.length, 0);

    // Case 2: Backend unexpectedly returns 401 TOKEN_EXPIRED -> transparent retry succeeds with 0 console errors
    const secondResult: any = await api.get('/profile');
    assert.equal(secondResult.data.fullName, 'Alex Morgan');
    assert.equal(callCount, 3);
    assert.equal(consoleErrors.length, 0);
  } finally {
    console.error = prevConsoleError;
    axios.post = prevAxiosPost;
    api.defaults.adapter = prevAdapter;
    if (prevLocalStorage === undefined) delete (globalThis as any).localStorage;
    else (globalThis as any).localStorage = prevLocalStorage;
    if (prevWindow === undefined) delete (globalThis as any).window;
    else (globalThis as any).window = prevWindow;
  }
});

test('Frontend Service Unwrapping: profileService.getProfile() and cvService.getCV() return inner data object cleanly', async () => {
  const { api } = await import('../services/api');
  const { profileService } = await import('../services/profileService');
  const { cvService } = await import('../services/cvService');

  const prevAdapter = api.defaults.adapter;
  const prevLocalStorage = (globalThis as any).localStorage;
  const store = new Map<string, string>([['careernexus_token', 'demo-jwt-student-token']]);

  (globalThis as any).localStorage = {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => store.set(k, v),
    removeItem: (k: string) => store.delete(k),
    clear: () => store.clear(),
  };

  api.defaults.adapter = async (config) => {
    if (config.url === '/profile') {
      return {
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
        data: {
          success: true,
          data: {
            id: 'profile_student_01',
            fullName: 'Alex Morgan',
            skills: [{ id: 'sk_1', name: 'TypeScript', level: 'ADVANCED' }],
          },
        },
      };
    }
    if (config.url === '/cv') {
      return {
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
        data: {
          success: true,
          data: {
            cv: {
              title: 'Primary Capstone Resume',
              theme: 'modern',
              sectionOrder: ['summary', 'education', 'skills'],
              selectedSections: ['summary', 'education', 'skills'],
            },
            isProfileComplete: true,
          },
        },
      };
    }
    throw new Error(`Unexpected request url: ${config.url}`);
  };

  try {
    const profile = await profileService.getProfile();
    assert.ok(profile, 'profileService.getProfile() must not return undefined');
    assert.equal(profile.id, 'profile_student_01');
    assert.equal(profile.fullName, 'Alex Morgan');

    const cvRes = await cvService.getCV();
    assert.ok(cvRes && cvRes.cv, 'cvService.getCV() must return unwrapped cv configuration');
    assert.equal(cvRes.cv.title, 'Primary Capstone Resume');
    assert.equal(cvRes.isProfileComplete, true);
  } finally {
    api.defaults.adapter = prevAdapter;
    if (prevLocalStorage === undefined) delete (globalThis as any).localStorage;
    else (globalThis as any).localStorage = prevLocalStorage;
  }
});

test('NFR-08 ErrorBoundary: catches render error state via getDerivedStateFromError and renders recovery UI cleanly', () => {
  const errState = ErrorBoundary.getDerivedStateFromError(new Error('Simulated component failure'));
  assert.equal(errState.hasError, true);
  assert.equal(errState.errorMessage, 'Simulated component failure');

  const boundary = new ErrorBoundary({
    children: React.createElement('div', null, 'Safe child content'),
  });
  const okHtml = renderToStaticMarkup(boundary.render() as React.ReactElement);
  assert.ok(okHtml.includes('Safe child content'));

  boundary.state = errState;
  const fallbackHtml = renderToStaticMarkup(boundary.render() as React.ReactElement);
  assert.ok(fallbackHtml.includes('Something went wrong'));
  assert.ok(fallbackHtml.includes('Recover View'));
});



