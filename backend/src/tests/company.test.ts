import { describe, it } from 'node:test';
import assert from 'node:assert';
import { companyService, inMemoryCompanies } from '../services/company.service';
import { companyController } from '../controllers/company.controller';
import { inMemoryJobs, inMemoryApplications } from '../services/job.service';

describe('CareerNexus Phase 9: Company Dashboard, Job Management & Applicant Pipeline (FR-22 & FR-23)', () => {
  const companyUser1 = 'usr_company_01'; // Owns comp_01 (TechCorp Cloud Solutions)
  const companyUser2 = 'usr_company_02'; // Owns comp_02 (Fintech Vanguard)
  const studentUser = 'usr_student_01';  // Job seeker

  // 1. Company Profile (FR-22)
  it('should retrieve the company profile for the authenticated recruiter', async () => {
    const profile = await companyService.getProfile(companyUser1);
    assert.ok(profile, 'Company profile must exist');
    assert.strictEqual(profile.companyName, 'TechCorp Cloud Solutions');
    assert.strictEqual(profile.verified, true);
    assert.ok(profile.industry);
    assert.ok(profile.websiteUrl);
  });

  it('should update company profile information', async () => {
    const updated = await companyService.updateProfile(companyUser1, {
      companyName: 'TechCorp Cloud Solutions Global',
      companySize: '500-1000 employees',
      location: 'Bellevue, WA',
      description: 'Updated enterprise cloud engineering leader.',
    });

    assert.strictEqual(updated.companyName, 'TechCorp Cloud Solutions Global');
    assert.strictEqual(updated.companySize, '500-1000 employees');
    assert.strictEqual(updated.location, 'Bellevue, WA');

    // Verify persisted
    const fetched = await companyService.getProfile(companyUser1);
    assert.strictEqual(fetched.companyName, 'TechCorp Cloud Solutions Global');
  });

  // 2. Job Management (FR-22)
  it('should list only jobs owned by the authenticated company', async () => {
    const jobs = await companyService.getCompanyJobs(companyUser1);
    assert.ok(jobs.length >= 1, 'Company 1 must have job listings');
    assert.ok(
      jobs.every((j) => j.companyId === 'comp_01'),
      'All returned jobs must belong to comp_01'
    );
  });

  it('should create a new job vacancy with all required fields', async () => {
    const newJob = await companyService.createJob(companyUser1, {
      title: 'Senior DevOps Architect',
      description: 'Lead Kubernetes orchestration and cloud observability across global data clusters.',
      responsibilities: 'Design CI/CD pipelines\nMaintain Terraform modules\nAudit security boundaries',
      requirements: '5+ years DevOps experience\nCKA certification\nKubernetes & Go expertise',
      category: 'Cloud Infrastructure',
      location: 'Seattle, WA (Remote)',
      employmentType: 'Full-time',
      salaryMin: 140000,
      salaryMax: 175000,
      currency: 'USD',
      deadline: '2026-12-31',
      status: 'PUBLISHED',
      requiredSkills: [
        { name: 'Kubernetes', minProficiency: 'EXPERT', isRequired: true },
        { name: 'Docker', minProficiency: 'ADVANCED', isRequired: true },
        { name: 'Go', minProficiency: 'INTERMEDIATE', isRequired: false },
      ],
    });

    assert.ok(newJob.id, 'Job should receive generated ID');
    assert.strictEqual(newJob.title, 'Senior DevOps Architect');
    assert.strictEqual(newJob.companyId, 'comp_01');
    assert.strictEqual(newJob.status, 'PUBLISHED');
    assert.strictEqual(newJob.requiredSkills.length, 3);
    assert.strictEqual(newJob.salaryMin, 140000);
    assert.strictEqual(newJob.salaryMax, 175000);
  });

  it('should edit an existing job vacancy owned by the company', async () => {
    // Edit job_01 owned by comp_01
    const updated = await companyService.updateJob(companyUser1, 'job_01', {
      title: 'Lead Full-Stack Platform Engineer',
      salaryMax: 135000,
      location: 'Seattle, WA (Hybrid - 2 days onsite)',
    });

    assert.strictEqual(updated.title, 'Lead Full-Stack Platform Engineer');
    assert.strictEqual(updated.salaryMax, 135000);
    assert.strictEqual(updated.location, 'Seattle, WA (Hybrid - 2 days onsite)');
  });

  it('should publish, close, and toggle job vacancy statuses', async () => {
    // Close job_01
    const closed = await companyService.updateJobStatus(companyUser1, 'job_01', 'CLOSED');
    assert.strictEqual(closed.status, 'CLOSED');

    // Verify it is closed
    const jobsAfterClose = await companyService.getCompanyJobs(companyUser1);
    const job01 = jobsAfterClose.find((j) => j.id === 'job_01');
    assert.strictEqual(job01?.status, 'CLOSED');

    // Reopen / publish job_01
    const reopened = await companyService.updateJobStatus(companyUser1, 'job_01', 'PUBLISHED');
    assert.strictEqual(reopened.status, 'PUBLISHED');
  });

  it('should remove a job vacancy owned by the company', async () => {
    // Create temporary job to delete
    const tempJob = await companyService.createJob(companyUser1, {
      title: 'Temporary Technical Writer',
      description: 'Short-term documentation contract.',
      location: 'Seattle, WA',
      deadline: '2026-11-30',
      status: 'DRAFT',
    });

    const deleted = await companyService.deleteJob(companyUser1, tempJob.id);
    assert.strictEqual(deleted, true);

    // Verify removed from listings
    const companyJobs = await companyService.getCompanyJobs(companyUser1);
    assert.ok(!companyJobs.some((j) => j.id === tempJob.id), 'Deleted job should not appear');
  });

  // 3. Applicant Management & Pipeline (FR-23)
  it('should view applications for company owned jobs only', async () => {
    const apps = await companyService.getCompanyApplications(companyUser1);
    assert.ok(apps.length >= 1, 'Company 1 must have applications for its jobs');

    // Verify all applications belong to jobs owned by comp_01
    for (const app of apps) {
      const parentJob = inMemoryJobs.find((j) => j.id === app.jobId);
      assert.strictEqual(parentJob?.companyId, 'comp_01', 'Application must belong to comp_01 job');
    }
  });

  it('should retrieve applicant details with profile snapshot, CV snapshot, and skills', async () => {
    // app_01 is submitted to job_01 (owned by comp_01)
    const detail = await companyService.getCompanyApplicationById(companyUser1, 'app_01');
    assert.ok(detail, 'Application detail should be returned');
    assert.strictEqual(detail.id, 'app_01');
    assert.strictEqual(detail.applicantName, 'Alex Morgan');
    assert.ok(detail.cvSnapshot, 'Must include CV snapshot');
    assert.ok(detail.applicantSkills, 'Must include applicant skills');
    assert.ok(detail.statusHistory, 'Must include status history');
  });

  it('should update application status and record selection decisions in status history', async () => {
    const updateResult = await companyService.updateApplicationStatus(
      companyUser1,
      'app_01',
      'SHORTLISTED',
      'Strong technical background in React and TypeScript. Invited to Stage 2 technical interview.'
    );

    assert.strictEqual(updateResult.status, 'SHORTLISTED');

    // Verify status history audit trail
    assert.ok(updateResult.statusHistory && updateResult.statusHistory.length > 0);
    const latestHistory = updateResult.statusHistory[updateResult.statusHistory.length - 1];
    assert.strictEqual(latestHistory.newStatus, 'SHORTLISTED');
    assert.strictEqual(latestHistory.changedByUserId, companyUser1);
    assert.ok(latestHistory.notes?.includes('Stage 2 technical interview'));

    // Advance to SELECTED (job offer)
    const offerResult = await companyService.updateApplicationStatus(
      companyUser1,
      'app_01',
      'SELECTED',
      'Hiring committee unanimous recommendation. Offer letter extended.'
    );
    assert.strictEqual(offerResult.status, 'SELECTED');
    assert.ok(offerResult.statusHistory && offerResult.statusHistory.length > 0);
    const finalHistory = offerResult.statusHistory[offerResult.statusHistory.length - 1];
    assert.strictEqual(finalHistory.previousStatus, 'SHORTLISTED');
    assert.strictEqual(finalHistory.newStatus, 'SELECTED');
  });

  // 4. Strict Backend Cross-Company Authorization
  it('should reject company B trying to edit company A job with 403 Forbidden', async () => {
    // Company 2 (usr_company_02) attempting to update job_01 (comp_01)
    await assert.rejects(
      async () => {
        await companyService.updateJob(companyUser2, 'job_01', {
          title: 'Malicious Hijack Attempt',
        });
      },
      (err: any) => {
        assert.strictEqual(err.statusCode, 403, 'Must return 403 Forbidden');
        assert.strictEqual(err.code, 'FORBIDDEN');
        return true;
      }
    );
  });

  it('should reject company B trying to close company A job with 403 Forbidden', async () => {
    await assert.rejects(
      async () => {
        await companyService.updateJobStatus(companyUser2, 'job_01', 'CLOSED');
      },
      (err: any) => {
        assert.strictEqual(err.statusCode, 403, 'Must return 403 Forbidden');
        return true;
      }
    );
  });

  it('should reject company B trying to delete company A job with 403 Forbidden', async () => {
    await assert.rejects(
      async () => {
        await companyService.deleteJob(companyUser2, 'job_01');
      },
      (err: any) => {
        assert.strictEqual(err.statusCode, 403, 'Must return 403 Forbidden');
        return true;
      }
    );
  });

  it('should reject company B trying to inspect company A applicant with 403 Forbidden', async () => {
    // app_01 is for job_01 (comp_01). Company 2 must not see it.
    await assert.rejects(
      async () => {
        await companyService.getCompanyApplicationById(companyUser2, 'app_01');
      },
      (err: any) => {
        assert.strictEqual(err.statusCode, 403, 'Must return 403 Forbidden');
        return true;
      }
    );
  });

  it('should reject company B trying to advance company A applicant status with 403 Forbidden', async () => {
    await assert.rejects(
      async () => {
        await companyService.updateApplicationStatus(
          companyUser2,
          'app_01',
          'REJECTED',
          'Malicious reject attempt'
        );
      },
      (err: any) => {
        assert.strictEqual(err.statusCode, 403, 'Must return 403 Forbidden');
        return true;
      }
    );
  });

  it('should reject company B querying applications for company A job with 403 Forbidden', async () => {
    await assert.rejects(
      async () => {
        await companyService.getCompanyApplications(companyUser2, { jobId: 'job_01' });
      },
      (err: any) => {
        assert.strictEqual(err.statusCode, 403, 'Must return 403 Forbidden');
        return true;
      }
    );
  });

  it('should reject student users from accessing recruiter endpoints with 403 Forbidden', () => {
    const mockStudentReq = {
      user: {
        userId: studentUser,
        role: 'STUDENT',
      },
    } as any;

    assert.throws(
      () => {
        companyController.getAuthorizedCompanyUserId(mockStudentReq);
      },
      (err: any) => {
        assert.strictEqual(err.statusCode, 403);
        assert.strictEqual(err.code, 'FORBIDDEN');
        assert.ok(err.message.includes('Company recruiter credentials required'));
        return true;
      }
    );
  });
});
