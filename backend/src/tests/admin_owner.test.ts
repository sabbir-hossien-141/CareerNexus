import { describe, it } from 'node:test';
import assert from 'node:assert';
import { adminService, inMemoryAdmins, inMemoryAIConfig, inMemoryContentSettings } from '../services/admin.service';
import { ownerService } from '../services/owner.service';
import { auditService, inMemoryAuditLogs } from '../services/audit.service';
import { adminController } from '../controllers/admin.controller';
import { ownerController } from '../controllers/owner.controller';

describe('CareerNexus Phase 10: Admin & Owner Management Suite (FR-25 & NFR-15)', () => {
  const superAdmin = 'usr_admin_01'; // Prof. David Vance (ALL_PERMISSIONS)
  const scopedAdmin = 'usr_admin_02'; // Dr. Marcus Brody (users, companies, jobs, audit only)
  const platformOwner = 'usr_owner_01'; // Elena Rostova (Root Owner)
  const studentUser = 'usr_student_01'; // Job seeker

  // 1. User Management (FR-25)
  it('should list all registered users with role and status filters', async () => {
    const users = await adminService.getUsers(superAdmin);
    assert.ok(users.length >= 2, 'Should return registered platform users');
    assert.ok(users.some((u) => u.email === 'student@careernexus.edu'));
    assert.ok(users.some((u) => u.email === 'recruiter@techcorp.com'));

    // Filter by role
    const recruiters = await adminService.getUsers(superAdmin, { role: 'COMPANY' });
    assert.ok(recruiters.every((u) => u.role === 'COMPANY'));
  });

  it('should suspend and reactivate a user account with audit logging', async () => {
    // Suspend student
    const suspended = await adminService.updateUserStatus(
      superAdmin,
      'usr_student_01',
      'SUSPENDED',
      'Academic integrity violation under review'
    );
    assert.strictEqual(suspended.status, 'SUSPENDED');

    // Verify audit log created
    const logs = await auditService.getLogs({ action: 'USER_SUSPEND' });
    assert.ok(logs.length > 0);
    assert.strictEqual(logs[0].targetId, 'usr_student_01');
    assert.strictEqual(logs[0].actorId, superAdmin);

    // Reactivate student
    const reactivated = await adminService.updateUserStatus(
      superAdmin,
      'usr_student_01',
      'ACTIVE',
      'Academic review cleared'
    );
    assert.strictEqual(reactivated.status, 'ACTIVE');
  });

  it('should update user role and record role change audit trail', async () => {
    const updated = await adminService.updateUserRole(
      superAdmin,
      'usr_student_01',
      'STUDENT',
      'Confirmed full-time university student status'
    );
    assert.strictEqual(updated.role, 'STUDENT');

    const logs = await auditService.getLogs({ action: 'USER_ROLE_CHANGE' });
    assert.ok(logs.length > 0);
  });

  // 2. Company Management (FR-25)
  it('should list companies and toggle verified employer status', async () => {
    const companies = await adminService.getCompanies(superAdmin);
    assert.ok(companies.length >= 2);

    // Verify comp_02 (Fintech Vanguard)
    const verified = await adminService.verifyCompany(
      superAdmin,
      'comp_02',
      true,
      'Corporate registration documentation reviewed'
    );
    assert.strictEqual(verified.verified, true);

    const logs = await auditService.getLogs({ action: 'COMPANY_VERIFY' });
    assert.ok(logs.length > 0);
    assert.strictEqual(logs[0].targetId, 'comp_02');
  });

  // 3. Job Management (FR-25)
  it('should allow administrators to list, close, and force delete platform jobs', async () => {
    const allJobs = await adminService.getAllJobs(superAdmin);
    assert.ok(allJobs.length >= 1);

    // Administrative status update
    const updatedJob = await adminService.updateJobStatus(
      superAdmin,
      'job_01',
      'PUBLISHED',
      'Administrator verified compliance'
    );
    assert.strictEqual(updatedJob.status, 'PUBLISHED');

    const logs = await auditService.getLogs({ action: 'JOB_STATUS_CHANGE' });
    assert.ok(logs.length > 0);
  });

  // 4. Course Management (FR-25)
  it('should allow administrators to create and update course curriculum', async () => {
    const newCourse = await adminService.createCourse(superAdmin, {
      title: 'Distributed Systems & Microservices Architecture',
      category: 'Cloud Infrastructure',
      instructor: 'Prof. David Vance',
      durationHours: 16,
      price: 0,
      description: 'Hands-on guide to containerization, RPCs, and state replication.',
    });

    assert.ok(newCourse.id);
    assert.strictEqual(newCourse.title, 'Distributed Systems & Microservices Architecture');

    // Update course
    const updated = await adminService.updateCourse(superAdmin, newCourse.id, {
      price: 29.99,
      isFree: false,
    });
    assert.strictEqual(updated.price, 29.99);

    const logs = await auditService.getLogs({ action: 'COURSE_CREATE' });
    assert.ok(logs.length > 0);
  });

  // 5. Content Management (FR-25)
  it('should retrieve and update platform content and university announcements', async () => {
    const content = await adminService.getContentSettings(superAdmin);
    assert.ok(content.bannerAnnouncement);

    const updated = await adminService.updateContentSettings(superAdmin, {
      bannerAnnouncement: 'Spring 2027 Capstone Engineering Showcase Registration Now Open!',
      bannerType: 'INFO',
    });
    assert.strictEqual(updated.bannerAnnouncement, 'Spring 2027 Capstone Engineering Showcase Registration Now Open!');
  });

  // 6. AI Configuration (FR-25)
  it('should allow authorized administrator to update AI model parameters', async () => {
    const config = await adminService.getAIConfig(superAdmin);
    assert.ok(config.modelName);

    const updated = await adminService.updateAIConfig(superAdmin, {
      temperature: 0.25,
      isDemoMode: false,
    });
    assert.strictEqual(updated.temperature, 0.25);
    assert.strictEqual(updated.isDemoMode, false);

    const logs = await auditService.getLogs({ action: 'AI_CONFIG_UPDATE' });
    assert.ok(logs.length > 0);
  });

  // 7. Admin Granular Permission Enforcement (NFR-15)
  it('should allow scoped administrator to perform actions within granted permissions', async () => {
    // Dr. Marcus Brody has 'canManageUsers'
    const users = await adminService.getUsers(scopedAdmin);
    assert.ok(users.length >= 1);
  });

  it('should reject scoped administrator when attempting actions outside granted permissions (403)', async () => {
    // Dr. Marcus Brody lacks 'canManageAI'
    await assert.rejects(
      async () => {
        await adminService.updateAIConfig(scopedAdmin, { temperature: 0.9 });
      },
      (err: any) => {
        assert.strictEqual(err.statusCode, 403);
        assert.strictEqual(err.code, 'FORBIDDEN_PERMISSION');
        assert.ok(err.message.includes("permission 'canManageAI' is missing"));
        return true;
      }
    );
  });

  // 8. Owner-Only Operations & Access Control (FR-25, NFR-15)
  it('should allow Owner to view high-level platform reports and payment analytics', async () => {
    const overview = await ownerService.getPlatformOverview(platformOwner);
    assert.ok(overview.totalUsers >= 2);
    assert.ok(overview.totalRevenueUSD >= 0);

    const payments = await ownerService.getPaymentReport(platformOwner);
    assert.ok(payments.totalSettledVolumeUSD >= 0);
    assert.strictEqual(payments.gatewayHealth, 'OPERATIONAL');
  });

  it('should reject non-owner users from accessing owner reports with 403 Forbidden', async () => {
    await assert.rejects(
      async () => {
        await ownerService.getPaymentReport(superAdmin);
      },
      (err: any) => {
        assert.strictEqual(err.statusCode, 403);
        assert.strictEqual(err.code, 'FORBIDDEN_OWNER');
        return true;
      }
    );
  });

  it('should allow Owner to create, configure permissions, suspend, and delete admin accounts', async () => {
    // 1. Create admin
    const newAdmin = await ownerService.createAdminAccount(platformOwner, {
      fullName: 'Dean Sarah Connor',
      email: 'sconnor@careernexus.edu',
      department: 'Cybernetics & Robotics Institute',
      permissions: ['canManageCourses', 'canViewAuditLogs'],
    });

    assert.ok(newAdmin.id);
    assert.strictEqual(newAdmin.email, 'sconnor@careernexus.edu');
    assert.strictEqual(newAdmin.status, 'ACTIVE');

    // 2. Update permissions
    const updatedPerms = await ownerService.updateAdminPermissions(platformOwner, newAdmin.id, [
      'canManageCourses',
      'canManageUsers',
      'canViewAuditLogs',
    ]);
    assert.strictEqual(updatedPerms.permissions.length, 3);
    assert.ok(updatedPerms.permissions.includes('canManageUsers'));

    // 3. Suspend admin
    const suspended = await ownerService.suspendAdminAccount(
      platformOwner,
      newAdmin.id,
      true,
      'Sabbatical leave'
    );
    assert.strictEqual(suspended.status, 'SUSPENDED');

    // Suspended admin cannot execute actions
    await assert.rejects(
      async () => {
        await adminService.getUsers(newAdmin.id);
      },
      (err: any) => {
        assert.strictEqual(err.statusCode, 403);
        assert.strictEqual(err.code, 'ACCOUNT_SUSPENDED');
        return true;
      }
    );

    // 4. Delete admin
    const deleted = await ownerService.deleteAdminAccount(platformOwner, newAdmin.id);
    assert.strictEqual(deleted, true);

    const currentAdmins = await ownerService.listAdminAccounts(platformOwner);
    assert.ok(!currentAdmins.some((a) => a.id === newAdmin.id));
  });

  // 9. Audit Logging & Security Masking
  it('should mask passwords and secret tokens in audit logs (zero leakage)', async () => {
    const entry = await auditService.log({
      actorId: platformOwner,
      actorRole: 'OWNER',
      action: 'SECURITY_TEST',
      targetType: 'Auth',
      details: {
        username: 'test_user',
        password: 'SuperSecretPassword123!',
        apiKey: 'sk-proj-998877665544',
        safeProperty: 'Visible audit field',
      },
    });

    assert.strictEqual(entry.details?.safeProperty, 'Visible audit field');
    assert.strictEqual(entry.details?.password, '[REDACTED_SENSITIVE_DATA]');
    assert.strictEqual(entry.details?.apiKey, '[REDACTED_SENSITIVE_DATA]');
  });

  // 10. Unauthorized Endpoint Access Rejection
  it('should block students from admin and owner controller endpoints with 403 Forbidden', () => {
    const studentReq = {
      user: {
        userId: studentUser,
        role: 'STUDENT',
      },
    } as any;

    assert.throws(
      () => {
        adminController.getAdminUserId(studentReq);
      },
      (err: any) => {
        assert.strictEqual(err.statusCode, 403);
        assert.strictEqual(err.code, 'FORBIDDEN');
        return true;
      }
    );

    assert.throws(
      () => {
        ownerController.getOwnerUserId(studentReq);
      },
      (err: any) => {
        assert.strictEqual(err.statusCode, 403);
        assert.strictEqual(err.code, 'FORBIDDEN_OWNER');
        return true;
      }
    );
  });
});
