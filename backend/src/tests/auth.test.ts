import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, comparePassword } from '../utils/password';
import { generateToken, verifyToken } from '../utils/jwt';
import { validateRegistration, validateLogin } from '../validators/auth.validator';
import { authService } from '../services/auth.service';

describe('CareerNexus Phase 3: Security & Password Hashing Unit Tests', () => {
  it('should hash passwords using bcrypt with 10 rounds and never store plain text', async () => {
    const rawPassword = 'SecureStudentPass2026!';
    const hashed = await hashPassword(rawPassword);

    assert.notEqual(hashed, rawPassword);
    assert.match(hashed, /^\$2[aby]\$10\$/); // bcrypt hash format with cost factor 10

    const isMatch = await comparePassword(rawPassword, hashed);
    assert.equal(isMatch, true);

    const isWrongMatch = await comparePassword('WrongPassword123', hashed);
    assert.equal(isWrongMatch, false);
  });
});

describe('CareerNexus Phase 3: JWT Authentication & Token Lifecycle', () => {
  it('should generate and verify signed JWT tokens with standard payload', () => {
    const payload = {
      userId: 'test_usr_123',
      email: 'student.test@careernexus.edu',
      role: 'JOB_SEEKER',
      fullName: 'Test Student',
    };

    const token = generateToken(payload, '1h');
    assert.equal(typeof token, 'string');
    assert.ok(token.length > 20);

    const decoded = verifyToken(token);
    assert.equal(decoded.userId, payload.userId);
    assert.equal(decoded.email, payload.email);
    assert.equal(decoded.role, payload.role);
    assert.equal(decoded.fullName, payload.fullName);
  });

  it('should reject tampered or corrupted JWT tokens', () => {
    assert.throws(() => {
      verifyToken('invalid.token.structure');
    });
  });
});

describe('CareerNexus Phase 3: Input Validation & Mass-Assignment Prevention', () => {
  it('should validate email format and reject malformed emails', () => {
    const valid = validateRegistration({
      email: 'valid.student@university.edu',
      password: 'password123',
      fullName: 'Valid Student',
      role: 'JOB_SEEKER',
    });
    assert.equal(valid.isValid, true);

    const invalidEmail = validateRegistration({
      email: 'not-an-email',
      password: 'password123',
      fullName: 'Student',
      role: 'JOB_SEEKER',
    });
    assert.equal(invalidEmail.isValid, false);
    assert.ok(invalidEmail.errors.some((e) => e.includes('valid email')));
  });

  it('should reject short passwords less than 6 characters', () => {
    const shortPass = validateRegistration({
      email: 'valid@university.edu',
      password: '123',
      fullName: 'Valid Student',
      role: 'JOB_SEEKER',
    });
    assert.equal(shortPass.isValid, false);
    assert.ok(shortPass.errors.some((e) => e.includes('at least 6 characters')));
  });

  it('should require companyName when registering as COMPANY role', () => {
    const missingComp = validateRegistration({
      email: 'recruiter@tech.com',
      password: 'password123',
      fullName: 'Recruiter User',
      role: 'COMPANY',
    });
    assert.equal(missingComp.isValid, false);
    assert.ok(missingComp.errors.some((e) => e.includes('Company name is required')));
  });
});

describe('CareerNexus Phase 3: Authentication & Authorization Business Rules', () => {
  it('should register a new Job Seeker and return sanitized user without passwordHash', async () => {
    const testEmail = `new.seeker.${Date.now()}@university.edu`;
    const result = await authService.registerJobSeeker({
      email: testEmail,
      password: 'testpassword123',
      fullName: 'Test Candidate',
      university: 'Tech State University',
      major: 'Computer Science',
    });

    assert.ok(result.token);
    assert.equal(result.user.email, testEmail);
    assert.equal(result.user.role, 'JOB_SEEKER');
    assert.equal(result.user.passwordHash, undefined); // CRITICAL: Never return passwordHash!
  });

  it('should reject duplicate email registrations (Business Rule)', async () => {
    const duplicateEmail = `dupe.${Date.now()}@university.edu`;
    await authService.registerJobSeeker({
      email: duplicateEmail,
      password: 'password123',
      fullName: 'First Student',
    });

    await assert.rejects(
      async () => {
        await authService.registerJobSeeker({
          email: duplicateEmail,
          password: 'password123',
          fullName: 'Second Student With Same Email',
        });
      },
      (err: any) => {
        return err.code === 'DUPLICATE_EMAIL';
      }
    );
  });

  it('should successfully log in with pre-seeded credentials', async () => {
    const loginResult = await authService.login({
      email: 'student@careernexus.edu',
      password: 'password123',
    });

    assert.ok(loginResult.token);
    assert.equal(loginResult.user.email, 'student@careernexus.edu');
    assert.equal(loginResult.user.role, 'JOB_SEEKER');
    assert.equal(loginResult.user.passwordHash, undefined);
  });

  it('should reject login attempts with invalid passwords', async () => {
    await assert.rejects(
      async () => {
        await authService.login({
          email: 'student@careernexus.edu',
          password: 'WRONG_PASSWORD_1234',
        });
      },
      (err: any) => {
        return err.code === 'INVALID_CREDENTIALS';
      }
    );
  });

  it('should reject login attempts for non-existent users', async () => {
    await assert.rejects(
      async () => {
        await authService.login({
          email: 'nonexistent.user.2026@fake.edu',
          password: 'password123',
        });
      },
      (err: any) => {
        return err.code === 'INVALID_CREDENTIALS';
      }
    );
  });
});
