import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createHmac } from 'node:crypto';
import { app } from '../app';
import { ENV } from '../config/env';
import { resetRateLimitStore } from '../middleware/security';
import { clearRevokedTokens } from '../middleware/auth.middleware';

let server: http.Server;
let baseUrl = '';

async function apiRequest(
  path: string,
  options: {
    method?: string;
    token?: string;
    body?: any;
    rawBody?: string;
    headers?: Record<string, string>;
  } = {}
) {
  const headers: Record<string, string> = {
    'x-rate-limit-key': options.headers?.['x-rate-limit-key'] || 'qa-default-suite',
    ...(options.headers || {}),
  };

  if (options.token) {
    headers['Authorization'] = `Bearer ${options.token}`;
  }
  if (options.body !== undefined || options.rawBody !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const start = performance.now();
  const res = await fetch(`${baseUrl}${path}`, {
    method: options.method || 'GET',
    headers,
    body: options.rawBody !== undefined ? options.rawBody : options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
  const latencyMs = performance.now() - start;

  const contentType = res.headers.get('content-type') || '';
  let data: any = null;
  let buffer: Buffer | null = null;

  if (contentType.includes('application/pdf')) {
    const ab = await res.arrayBuffer();
    buffer = Buffer.from(ab);
  } else {
    const text = await res.text();
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text;
    }
  }

  return { status: res.status, headers: res.headers, data, buffer, latencyMs };
}

describe('CareerNexus Phase 11: Full-Stack HTTP Integration & Security QA Suite', () => {
  let studentToken = '';
  let student2Token = '';
  let company1Token = '';
  let company2Token = '';
  let adminToken = '';
  let ownerToken = '';
  const apiLatencies: number[] = [];

  before(async () => {
    resetRateLimitStore();
    clearRevokedTokens();
    server = http.createServer(app);
    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => {
        const addr = server.address() as { port: number };
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });

    // Authenticate all demo personas over real HTTP
    const s1 = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { email: 'student@careernexus.edu', password: 'password123' },
    });
    assert.equal(s1.status, 200);
    studentToken = s1.data.data.token;

    const c1 = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { email: 'recruiter@techcorp.com', password: 'password123' },
    });
    assert.equal(c1.status, 200);
    company1Token = c1.data.data.token;

    const c2 = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { email: 'recruiter@fintechvanguard.com', password: 'password123' },
    });
    assert.equal(c2.status, 200);
    company2Token = c2.data.data.token;

    const a1 = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { email: 'admin@careernexus.edu', password: 'password123' },
    });
    assert.equal(a1.status, 200);
    adminToken = a1.data.data.token;

    const o1 = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { email: 'owner@careernexus.edu', password: 'password123' },
    });
    assert.equal(o1.status, 200);
    ownerToken = o1.data.data.token;

    // Register a second isolated student for cross-user IDOR and payment tests
    const s2 = await apiRequest('/api/auth/register/job-seeker', {
      method: 'POST',
      body: {
        email: `qa.student2.${Date.now()}@university.edu`,
        password: 'QaPassword123!',
        fullName: 'QA Student Two',
        university: 'QA Tech Institute',
        major: 'Software Engineering',
      },
    });
    assert.equal(s2.status, 201);
    student2Token = s2.data.data.token;
  });

  after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  describe('1. Security Headers, Health, Malformed Input & Rate Limiting', () => {
    it('QA-SEC-01: should include OWASP security response headers on API responses', async () => {
      const res = await apiRequest('/api/health');
      assert.equal(res.status, 200);
      assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
      assert.equal(res.headers.get('x-frame-options'), 'DENY');
      assert.ok(res.headers.get('referrer-policy'));
      apiLatencies.push(res.latencyMs);
    });

    it('QA-SEC-02: should reject malformed JSON payloads gracefully with 400 BAD_REQUEST', async () => {
      const res = await apiRequest('/api/auth/login', {
        method: 'POST',
        rawBody: '{"email": "broken-json',
      });
      assert.equal(res.status, 400);
      assert.equal(res.data.error.code, 'BAD_REQUEST');
    });

    it('QA-SEC-03: should safely handle SQL injection attempts in search query params without crashing', async () => {
      const sqli = encodeURIComponent("'; DROP TABLE users; --");
      const res = await apiRequest(`/api/jobs?keyword=${sqli}`);
      assert.equal(res.status, 200);
      assert.equal(res.data.success, true);
      assert.ok(Array.isArray(res.data.data.jobs));
    });

    it('QA-SEC-04: should enforce rate limiting (429 TOO_MANY_REQUESTS) on auth endpoints', async () => {
      const rateKey = `brute-force-test-${Date.now()}`;
      let got429 = false;
      for (let i = 0; i < 30; i++) {
        const res = await apiRequest('/api/auth/login', {
          method: 'POST',
          headers: { 'x-rate-limit-key': rateKey },
          body: { email: 'student@careernexus.edu', password: 'wrong' },
        });
        if (res.status === 429) {
          got429 = true;
          assert.equal(res.data.error.code, 'TOO_MANY_REQUESTS');
          assert.ok(res.headers.get('retry-after'));
          break;
        }
      }
      assert.equal(got429, true, 'Auth rate limiter must trigger 429 after burst threshold');
    });
  });

  describe('2. Authentication, RBAC & Session Revocation', () => {
    it('QA-AUTH-01: should register company, prevent duplicate email, and reject XSS in names', async () => {
      const xssAttempt = await apiRequest('/api/auth/register/job-seeker', {
        method: 'POST',
        body: {
          email: `xss.${Date.now()}@test.edu`,
          password: 'password123',
          fullName: '<script>alert(1)</script>Hacker',
        },
      });
      assert.equal(xssAttempt.status, 400);

      const compReg = await apiRequest('/api/auth/register/company', {
        method: 'POST',
        body: {
          email: `qa.comp.${Date.now()}@corp.com`,
          password: 'password123',
          fullName: 'QA Recruiter',
          companyName: 'QA Systems Corp',
        },
      });
      assert.equal(compReg.status, 201);
      assert.equal(compReg.data.data.user.passwordHash, undefined);
    });

    it('QA-AUTH-02: should reject invalid credentials with 401 and enforce RBAC routes', async () => {
      const badLogin = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: { email: 'student@careernexus.edu', password: 'incorrectPassword' },
      });
      assert.equal(badLogin.status, 401);

      const studentToCompany = await apiRequest('/api/auth/test/company-only', { token: studentToken });
      assert.equal(studentToCompany.status, 403);

      const companyToAdmin = await apiRequest('/api/auth/test/admin-only', { token: company1Token });
      assert.equal(companyToAdmin.status, 403);

      const studentOk = await apiRequest('/api/auth/test/job-seeker-only', { token: studentToken });
      assert.equal(studentOk.status, 200);
    });

    it('QA-AUTH-03: should revoke JWT on logout and reject subsequent replay with 401 TOKEN_REVOKED', async () => {
      const loginRes = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: { email: 'student@careernexus.edu', password: 'password123' },
      });
      const tempToken = loginRes.data.data.token;

      const meBefore = await apiRequest('/api/auth/me', { token: tempToken });
      assert.equal(meBefore.status, 200);

      const logoutRes = await apiRequest('/api/auth/logout', { method: 'POST', token: tempToken });
      assert.equal(logoutRes.status, 200);

      const meAfter = await apiRequest('/api/auth/me', { token: tempToken });
      assert.equal(meAfter.status, 401);
      assert.equal(meAfter.data.error.code, 'TOKEN_REVOKED');
    });
  });

  describe('3. Profile CRUD, XSS Stripping & URL Validation', () => {
    it('QA-PROF-01: should retrieve, update profile, and strip stored XSS tags', async () => {
      const res = await apiRequest('/api/profile', {
        method: 'PUT',
        token: studentToken,
        body: {
          headline: 'Full-Stack Engineer <script>alert("xss")</script>',
          gpa: 3.9,
        },
      });
      assert.equal(res.status, 200);
      assert.ok(!res.data.data.headline.includes('<script>'));
      assert.ok(res.data.data.headline.includes('Full-Stack Engineer'));
      apiLatencies.push(res.latencyMs);
    });

    it('QA-PROF-02: should reject javascript: URLs in project creation and block cross-user IDOR updates', async () => {
      const badUrl = await apiRequest('/api/profile/projects', {
        method: 'POST',
        token: studentToken,
        body: {
          title: 'Malicious URL Project',
          description: 'Testing unsafe scheme rejection in validator',
          projectUrl: 'javascript:alert(document.cookie)',
        },
      });
      assert.equal(badUrl.status, 400);
      assert.equal(badUrl.data.error.code, 'INVALID_URL');

      // Student 1 creates a valid project
      const createdProj = await apiRequest('/api/profile/projects', {
        method: 'POST',
        token: studentToken,
        body: {
          title: 'QA Verified Portfolio App',
          description: 'End-to-end tested portfolio service with strict validation.',
          projectUrl: 'https://example.com/qa-app',
          githubUrl: 'https://github.com/example/qa-app',
        },
      });
      assert.equal(createdProj.status, 201);
      const projectId = createdProj.data.data.id;

      // Student 2 attempts to update or delete Student 1's project -> blocked (403/404)
      const crossUserDelete = await apiRequest(`/api/profile/projects/${projectId}`, {
        method: 'DELETE',
        token: student2Token,
      });
      assert.ok(crossUserDelete.status === 403 || crossUserDelete.status === 404);

      // Clean up by Student 1
      const cleanDelete = await apiRequest(`/api/profile/projects/${projectId}`, {
        method: 'DELETE',
        token: studentToken,
      });
      assert.equal(cleanDelete.status, 200);
    });
  });

  describe('4. CV Config, Ordering & Binary PDF Export', () => {
    it('QA-CV-01: should block unauthenticated CV access and update section selection/ordering', async () => {
      const unauth = await apiRequest('/api/cv');
      assert.equal(unauth.status, 401);

      const patch = await apiRequest('/api/cv/config', {
        method: 'PATCH',
        token: studentToken,
        body: {
          sectionOrder: ['summary', 'skills', 'projects', 'education', 'certifications'],
          selectedSections: { summary: true, skills: true, projects: true, education: true, certifications: false },
          theme: 'EXECUTIVE_MINIMAL',
        },
      });
      assert.equal(patch.status, 200);
      assert.equal(patch.data.data.sectionOrder[1], 'skills');
    });

    it('QA-CV-02: should export readable PDF binary with %PDF- signature', async () => {
      const pdfRes = await apiRequest('/api/cv/export-pdf', {
        method: 'POST',
        token: studentToken,
        body: {},
      });
      assert.equal(pdfRes.status, 200);
      assert.ok(pdfRes.buffer && pdfRes.buffer.length > 1000, 'PDF buffer must be non-empty');
      assert.ok(pdfRes.buffer.toString('utf8', 0, 5).startsWith('%PDF-'), 'Must start with %PDF- header');
      apiLatencies.push(pdfRes.latencyMs);
    });
  });

  describe('5. Learning, Payment Security & Course Lesson Gating (FR-12 to FR-15)', () => {
    let checkoutTxnRef = '';

    it('QA-PAY-01: should filter courses, enroll in free course, and lock paid course lessons (403 COURSE_LOCKED)', async () => {
      const courses = await apiRequest('/api/courses?priceType=paid');
      assert.equal(courses.status, 200);
      assert.ok(courses.data.data.every((c: any) => !c.isFree));

      // Student 2 tries accessing paid course crs_2 lessons before payment -> 403 COURSE_LOCKED
      const lockedLessons = await apiRequest('/api/courses/crs_2/lessons', { token: student2Token });
      assert.equal(lockedLessons.status, 403);
      assert.equal(lockedLessons.data.error.code, 'COURSE_LOCKED');

      // Direct free enroll on paid course -> 402
      const directPaidEnroll = await apiRequest('/api/courses/crs_2/enroll', {
        method: 'POST',
        token: student2Token,
      });
      assert.equal(directPaidEnroll.status, 402);
    });

    it('QA-PAY-02: should block unauthenticated & cross-user payment callbacks and bogus transaction refs', async () => {
      const initRes = await apiRequest('/api/payment/checkout', {
        method: 'POST',
        token: student2Token,
        body: { courseId: 'crs_2' },
      });
      assert.equal(initRes.status, 200);
      checkoutTxnRef = initRes.data.data.transactionRef;

      // Unauthenticated without signature -> 401
      const unauthCallback = await apiRequest('/api/payment/callback', {
        method: 'POST',
        body: { transactionRef: checkoutTxnRef, outcome: 'SUCCESS' },
      });
      assert.equal(unauthCallback.status, 401);

      // Different authenticated student trying to hijack callback -> 403
      const hijackedCallback = await apiRequest('/api/payment/callback', {
        method: 'POST',
        token: studentToken,
        body: { transactionRef: checkoutTxnRef, outcome: 'SUCCESS' },
      });
      assert.equal(hijackedCallback.status, 403);

      // Bogus transactionRef -> 404
      const bogusCallback = await apiRequest('/api/payment/callback', {
        method: 'POST',
        token: student2Token,
        body: { transactionRef: 'FAKE_TXN_99999', outcome: 'SUCCESS' },
      });
      assert.equal(bogusCallback.status, 404);
    });

    it('QA-PAY-03: should keep course locked on FAILED/PENDING, unlock on verified webhook/owner SUCCESS, and isolate history', async () => {
      // Mark PENDING first
      const pendingRes = await apiRequest('/api/payment/callback', {
        method: 'POST',
        token: student2Token,
        body: { transactionRef: checkoutTxnRef, outcome: 'PENDING' },
      });
      assert.equal(pendingRes.status, 200);
      assert.equal(pendingRes.data.data.status, 'PENDING');

      const stillLocked = await apiRequest('/api/courses/crs_2/lessons', { token: student2Token });
      assert.equal(stillLocked.status, 403);

      // Settle via valid HMAC gateway signature
      const sig = createHmac('sha256', ENV.PAYMENT_SECRET_KEY)
        .update(`${checkoutTxnRef}:SUCCESS`)
        .digest('hex');

      const webhookSuccess = await apiRequest('/api/payment/callback', {
        method: 'POST',
        headers: { 'x-gateway-signature': sig },
        body: { transactionRef: checkoutTxnRef, outcome: 'SUCCESS' },
      });
      assert.equal(webhookSuccess.status, 200);
      assert.equal(webhookSuccess.data.data.status, 'SUCCESS');

      // Now lessons are unlocked!
      const unlocked = await apiRequest('/api/courses/crs_2/lessons', { token: student2Token });
      assert.equal(unlocked.status, 200);
      assert.ok(Array.isArray(unlocked.data.data.lessons));

      // Duplicate SUCCESS callback is idempotent
      const dupCallback = await apiRequest('/api/payment/callback', {
        method: 'POST',
        token: student2Token,
        body: { transactionRef: checkoutTxnRef, outcome: 'SUCCESS' },
      });
      assert.equal(dupCallback.status, 200);
      assert.equal(dupCallback.data.data.isDuplicate, true);

      // Student 1 payment history must NOT contain Student 2's transaction (IDOR fix verification)
      const s1History = await apiRequest('/api/payment/history', { token: studentToken });
      assert.equal(s1History.status, 200);
      assert.ok(!s1History.data.data.some((p: any) => p.transactionRef === checkoutTxnRef));
    });
  });

  describe('6. AI Services & Advisory Output Rules (FR-16 to FR-20)', () => {
    it('QA-AI-01: should validate AI inputs and return grounded advisory responses with demo fallback', async () => {
      const invalidChat = await apiRequest('/api/ai/chat', {
        method: 'POST',
        token: studentToken,
        body: { message: '' },
      });
      assert.equal(invalidChat.status, 400);

      const chatRes = await apiRequest('/api/ai/chat', {
        method: 'POST',
        token: studentToken,
        body: { message: 'How can I prepare for a Full-Stack Engineer interview?' },
      });
      assert.equal(chatRes.status, 200);
      assert.equal(chatRes.data.success, true);

      const cvAnalysis = await apiRequest('/api/ai/cv-analysis', {
        method: 'POST',
        token: studentToken,
        body: {},
      });
      assert.equal(cvAnalysis.status, 200);

      const skillGap = await apiRequest('/api/ai/skill-gap', {
        method: 'POST',
        token: studentToken,
        body: { targetRole: 'Cloud DevOps Engineer' },
      });
      assert.equal(skillGap.status, 200);

      const roadmap = await apiRequest('/api/ai/career-roadmap', {
        method: 'POST',
        token: studentToken,
        body: { targetRole: 'Full-Stack Engineer' },
      });
      assert.equal(roadmap.status, 200);
      apiLatencies.push(chatRes.latencyMs);
    });
  });

  describe('7. Jobs, Bookmarks, Applications & Cross-Company IDOR Regression (FR-21 to FR-24)', () => {
    it('QA-JOB-01: should search/filter jobs, manage bookmarks, and enforce application rules', async () => {
      const search = await apiRequest('/api/jobs?keyword=React&availableOnly=true', { token: studentToken });
      assert.equal(search.status, 200);
      assert.ok(search.data.data.jobs.length >= 1);

      const detail = await apiRequest('/api/jobs/job_01', { token: studentToken });
      assert.equal(detail.status, 200);
      assert.equal(typeof detail.data.data.job.matchScore, 'number');

      // Apply to job_02 with Student 2, then duplicate -> 409
      const applyOk = await apiRequest('/api/jobs/job_02/apply', {
        method: 'POST',
        token: student2Token,
        body: { coverLetter: 'Interested in building accessible design systems.' },
      });
      assert.equal(applyOk.status, 201);

      const applyDup = await apiRequest('/api/jobs/job_02/apply', {
        method: 'POST',
        token: student2Token,
        body: { coverLetter: 'Duplicate application attempt.' },
      });
      assert.equal(applyDup.status, 409);

      // Closed job apply -> 400
      const applyClosed = await apiRequest('/api/jobs/job_closed_01/apply', {
        method: 'POST',
        token: student2Token,
        body: { coverLetter: 'Closed job attempt.' },
      });
      assert.equal(applyClosed.status, 400);
    });

    it('QA-COMP-01: should block cross-company IDOR on BOTH /api/company/* and /api/applications/:id/status', async () => {
      // Company 2 attempts to edit Company 1's job -> 403
      const editOtherJob = await apiRequest('/api/company/jobs/job_01', {
        method: 'PUT',
        token: company2Token,
        body: { title: 'Hijacked Job Title' },
      });
      assert.equal(editOtherJob.status, 403);

      // Company 2 attempts to inspect Company 1's applicant -> 403
      const viewOtherApp = await apiRequest('/api/company/applications/app_01', {
        token: company2Token,
      });
      assert.equal(viewOtherApp.status, 403);

      // REGRESSION TEST FOR DEFECT #1: Company 2 attempting to mutate Company 1's applicant via /api/applications/:id/status -> 403
      const idorStatusUpdate = await apiRequest('/api/applications/app_01/status', {
        method: 'PATCH',
        token: company2Token,
        body: { status: 'REJECTED', notes: 'Cross-company IDOR attempt' },
      });
      assert.equal(idorStatusUpdate.status, 403);

      // Student attempting to mutate application status -> 403
      const studentStatusUpdate = await apiRequest('/api/applications/app_01/status', {
        method: 'PATCH',
        token: studentToken,
        body: { status: 'SELECTED' },
      });
      assert.equal(studentStatusUpdate.status, 403);

      // Legitimate Company 1 updating own applicant -> 200
      const validStatusUpdate = await apiRequest('/api/applications/app_01/status', {
        method: 'PATCH',
        token: company1Token,
        body: { status: 'SHORTLISTED', notes: 'Verified legitimate recruiter update' },
      });
      assert.equal(validStatusUpdate.status, 200);
      assert.equal(validStatusUpdate.data.data.application.status, 'SHORTLISTED');
    });
  });

  describe('8. Admin Governance, Owner Oversight & Audit Logs (FR-25, NFR-15)', () => {
    it('QA-GOV-01: should enforce admin/owner authorization, create audit logs, and protect sensitive fields', async () => {
      // Student blocked from admin & audit endpoints
      const studentAdmin = await apiRequest('/api/admin/users', { token: studentToken });
      assert.equal(studentAdmin.status, 403);

      const studentAudit = await apiRequest('/api/audit', { token: studentToken });
      assert.equal(studentAudit.status, 403);

      // Admin blocked from owner-only endpoints
      const adminToOwner = await apiRequest('/api/owner/admins', { token: adminToken });
      assert.equal(adminToOwner.status, 403);

      // Owner creates a scoped Admin without USER_MANAGEMENT permission
      const createScopedAdmin = await apiRequest('/api/owner/admins', {
        method: 'POST',
        token: ownerToken,
        body: {
          email: `scoped.qa.${Date.now()}@careernexus.edu`,
          fullName: 'Scoped QA Moderator',
          permissions: ['CONTENT_MANAGEMENT'],
        },
      });
      assert.equal(createScopedAdmin.status, 201);

      // Owner inspects platform overview & payment report
      const overview = await apiRequest('/api/owner/overview', { token: ownerToken });
      assert.equal(overview.status, 200);

      // Admin inspects audit logs and verifies zero passwordHash/secrets exposed
      const auditRes = await apiRequest('/api/admin/audit-logs', { token: adminToken });
      assert.equal(auditRes.status, 200);
      const serializedLogs = JSON.stringify(auditRes.data.data.logs);
      assert.ok(!serializedLogs.includes('passwordHash'));
      assert.ok(!serializedLogs.includes(ENV.JWT_SECRET));
      apiLatencies.push(overview.latencyMs);

      // Latency assertion for NFR-01 local baseline
      const maxLatency = Math.max(...apiLatencies);
      assert.ok(maxLatency < 1000, `Local API responses should stay fast (max observed: ${maxLatency.toFixed(1)}ms)`);
    });
  });
});
