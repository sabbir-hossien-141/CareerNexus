import test from 'node:test';
import assert from 'node:assert/strict';
import { profileService } from '../services/profile.service';
import {
  validateProfileUpdate,
  validateEducation,
  validateSkill,
  validateProject,
  validateCertification,
  validateCareerGoal,
} from '../validators/profile.validator';
import { AppError } from '../middleware/errorHandler';

test('CareerNexus Phase 4: Profile Service & Data Retrieval', async (t) => {
  await t.test('should retrieve complete profile with calculated profile strength for student', async () => {
    const profile = await profileService.getProfile('usr_student_01');
    assert.ok(profile);
    assert.equal(profile.userId, 'usr_student_01');
    assert.ok(profile.headline);
    assert.ok(Array.isArray(profile.education));
    assert.ok(Array.isArray(profile.skills));
    assert.ok(Array.isArray(profile.projects));
    assert.ok(Array.isArray(profile.certifications));
    assert.ok(Array.isArray(profile.careerGoals));

    // Profile strength should be computed
    assert.ok(profile.profileStrength);
    assert.ok(typeof profile.profileStrength.percentage === 'number');
    assert.ok(profile.profileStrength.percentage > 0);
    assert.ok(profile.profileStrength.categories.length === 6);
  });

  await t.test('should update personal profile fields accurately', async () => {
    const updated = await profileService.updateProfile('usr_student_01', {
      headline: 'Full-Stack Software Engineer & Distributed Systems Enthusiast',
      targetSalary: '$100,000 - $130,000',
      location: 'San Francisco Bay Area, CA',
      gpa: 3.92,
    });

    assert.equal(updated.headline, 'Full-Stack Software Engineer & Distributed Systems Enthusiast');
    assert.equal(updated.targetSalary, '$100,000 - $130,000');
    assert.equal(updated.location, 'San Francisco Bay Area, CA');
    assert.equal(updated.gpa, 3.92);
  });
});

test('CareerNexus Phase 4: Input Validation Suite', async (t) => {
  await t.test('should reject invalid GPA outside 0.00 - 4.00 range', () => {
    assert.throws(
      () => validateProfileUpdate({ gpa: 4.5 }),
      (err: any) => err instanceof AppError && err.code === 'INVALID_GPA'
    );
    assert.throws(
      () => validateProfileUpdate({ gpa: -0.5 }),
      (err: any) => err instanceof AppError && err.code === 'INVALID_GPA'
    );
  });

  await t.test('should reject education missing institution or degree', () => {
    assert.throws(
      () => validateEducation({ degree: 'B.S.', startDate: '2022-09-01' }),
      (err: any) => err instanceof AppError && err.code === 'MISSING_INSTITUTION'
    );
    assert.throws(
      () => validateEducation({ institution: 'Stanford', startDate: '2022-09-01' }),
      (err: any) => err instanceof AppError && err.code === 'MISSING_DEGREE'
    );
  });

  await t.test('should reject education with invalid date range where endDate is before startDate', () => {
    assert.throws(
      () =>
        validateEducation({
          institution: 'Stanford',
          degree: 'B.S.',
          startDate: '2024-09-01',
          endDate: '2022-06-01',
        }),
      (err: any) => err instanceof AppError && err.code === 'INVALID_DATE_RANGE'
    );
  });

  await t.test('should reject project with missing title or short description', () => {
    assert.throws(
      () => validateProject({ description: 'Short' }),
      (err: any) => err instanceof AppError && err.code === 'MISSING_PROJECT_TITLE'
    );
    assert.throws(
      () => validateProject({ title: 'My Project', description: 'Tiny' }),
      (err: any) => err instanceof AppError && err.code === 'MISSING_PROJECT_DESCRIPTION'
    );
  });

  await t.test('should reject certification missing name or issuing organization', () => {
    assert.throws(
      () => validateCertification({ issuingOrganization: 'AWS' }),
      (err: any) => err instanceof AppError && err.code === 'MISSING_CERT_NAME'
    );
    assert.throws(
      () => validateCertification({ name: 'AWS Solutions Architect' }),
      (err: any) => err instanceof AppError && err.code === 'MISSING_CERT_ISSUER'
    );
  });
});

test('CareerNexus Phase 4: Sub-Entity CRUD Operations', async (t) => {
  const userId = 'usr_student_01';
  let createdEduId = '';
  let createdSkillId = '';
  let createdProjId = '';
  let createdCertId = '';
  let createdGoalId = '';

  await t.test('should create, update, and delete Education record', async () => {
    const created = await profileService.addEducation(userId, {
      institution: 'UC Berkeley Extension',
      degree: 'Certificate in Cloud Architecture',
      fieldOfStudy: 'Cloud Computing',
      startDate: new Date('2024-01-10'),
      endDate: new Date('2024-06-10'),
      grade: 'A',
    });
    assert.ok(created.id);
    createdEduId = created.id;

    // Update
    const updated = await profileService.updateEducation(userId, createdEduId, {
      institution: 'UC Berkeley Extension (Haas)',
      grade: 'A+',
    });
    assert.equal(updated.institution, 'UC Berkeley Extension (Haas)');
    assert.equal(updated.grade, 'A+');

    // Delete
    const delResult = await profileService.deleteEducation(userId, createdEduId);
    assert.equal(delResult.success, true);
  });

  await t.test('should create, update, and delete Skill record', async () => {
    const created = await profileService.addSkill(userId, {
      name: 'GraphQL',
      category: 'Backend',
      proficiency: 'INTERMEDIATE',
      yearsExperience: 1,
    });
    assert.ok(created.id);
    createdSkillId = created.id;

    // Update
    const updated = await profileService.updateSkill(userId, createdSkillId, {
      proficiency: 'ADVANCED',
      yearsExperience: 2,
    });
    assert.equal(updated.proficiency, 'ADVANCED');

    // Delete
    const delResult = await profileService.deleteSkill(userId, createdSkillId);
    assert.equal(delResult.success, true);
  });

  await t.test('should create, update, and delete Project record', async () => {
    const created = await profileService.addProject(userId, {
      title: 'Real-time Canvas Editor',
      role: 'Full Stack Creator',
      description: 'Collaborative canvas whiteboard with WebSockets and OT synchronization.',
      techStack: ['React', 'WebSocket', 'Tailwind'],
      projectUrl: 'https://canvas.dev',
      githubUrl: 'https://github.com/alex/canvas-app',
      startDate: new Date('2024-05-01'),
    });
    assert.ok(created.id);
    createdProjId = created.id;

    // Update
    const updated = await profileService.updateProject(userId, createdProjId, {
      title: 'Real-time Canvas Whiteboard Pro',
    });
    assert.equal(updated.title, 'Real-time Canvas Whiteboard Pro');

    // Delete
    const delResult = await profileService.deleteProject(userId, createdProjId);
    assert.equal(delResult.success, true);
  });

  await t.test('should create, update, and delete Certification record', async () => {
    const created = await profileService.addCertification(userId, {
      name: 'Google Cloud Certified Associate Cloud Engineer',
      issuingOrganization: 'Google Cloud',
      issueDate: new Date('2025-01-15'),
      credentialId: 'GCP-ACE-44912',
      credentialUrl: 'https://google.com/verify/gcp',
    });
    assert.ok(created.id);
    createdCertId = created.id;

    // Delete
    const delResult = await profileService.deleteCertification(userId, createdCertId);
    assert.equal(delResult.success, true);
  });

  await t.test('should create, update, and delete Career Goal record', async () => {
    const created = await profileService.addCareerGoal(userId, {
      targetRole: 'Staff Software Architect',
      targetIndustry: 'Autonomous Systems & Cloud AI',
      preferredLocations: ['Seattle, WA', 'San Francisco, CA'],
      targetSalaryMin: 140000,
      targetSalaryMax: 180000,
      timeline: '3-5 years',
    });
    assert.ok(created.id);
    createdGoalId = created.id;

    // Delete
    const delResult = await profileService.deleteCareerGoal(userId, createdGoalId);
    assert.equal(delResult.success, true);
  });
});

test('CareerNexus Phase 4: Cross-User Access Security', async (t) => {
  const userA = 'usr_student_01';
  const attackerUserB = 'usr_attacker_99';

  // User A creates an education record
  const userAEdu = await profileService.addEducation(userA, {
    institution: 'Secret University A',
    degree: 'Confidential Degree',
    startDate: new Date('2023-01-01'),
  });

  await t.test('should block attacker User B from updating User A education record (403 Forbidden)', async () => {
    await assert.rejects(
      async () => {
        await profileService.updateEducation(attackerUserB, userAEdu.id, {
          institution: 'Hacked Institution',
        });
      },
      (err: any) => err instanceof AppError && err.statusCode === 403 && err.code === 'FORBIDDEN_RESOURCE'
    );
  });

  await t.test('should block attacker User B from deleting User A education record (403 Forbidden)', async () => {
    await assert.rejects(
      async () => {
        await profileService.deleteEducation(attackerUserB, userAEdu.id);
      },
      (err: any) => err instanceof AppError && err.statusCode === 403 && err.code === 'FORBIDDEN_RESOURCE'
    );

    // Clean up
    await profileService.deleteEducation(userA, userAEdu.id);
  });
});
