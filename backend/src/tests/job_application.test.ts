import { describe, it } from 'node:test';
import assert from 'node:assert';
import { jobService, inMemoryJobs, inMemoryApplications, inMemoryBookmarks } from '../services/job.service';
import { jobMatchingService } from '../services/job_matching.service';

describe('CareerNexus Phase 8: Job Search, Matching & Application Suite', () => {
  const testStudentId = 'usr_student_01';
  const testRecruiterId = 'recruiter_01';

  it('should search jobs by keyword and filter by skills and category', async () => {
    // 1. Text keyword search for "React"
    const keywordResults = await jobService.listJobs({ keyword: 'React' });
    assert.ok(keywordResults.length >= 2, 'Should find jobs mentioning React');
    assert.ok(keywordResults.every((j) => j.status === 'PUBLISHED'), 'Only published jobs should return by default');

    // 2. Skill filter
    const skillResults = await jobService.listJobs({ skill: 'Docker' });
    assert.ok(skillResults.some((j) => j.id === 'job_04' || j.id === 'job_01'), 'Should match jobs requiring Docker');

    // 3. Category / employment type filter
    const internshipResults = await jobService.listJobs({ employmentType: 'INTERNSHIP' });
    assert.strictEqual(internshipResults.length, 1);
    assert.strictEqual(internshipResults[0].id, 'job_04');

    // 4. Remote filter
    const remoteResults = await jobService.listJobs({ location: 'Remote' });
    assert.ok(remoteResults.length >= 1);
    assert.ok(remoteResults.some((j) => j.location.includes('Remote')));
  });

  it('should calculate reproducible and deterministic match scores between candidate and job', () => {
    const candidate = {
      userId: testStudentId,
      fullName: 'Alex Morgan',
      targetRole: 'Associate Full-Stack Software Engineer',
      headline: 'Senior Computer Science Student',
      location: 'Seattle, WA',
      preferredLocation: 'Seattle, WA',
      education: [
        {
          institution: 'State University',
          degree: 'Bachelor of Science',
          major: 'Computer Science',
        },
      ],
      skills: [
        { name: 'React', proficiency: 'INTERMEDIATE' },
        { name: 'TypeScript', proficiency: 'INTERMEDIATE' },
        { name: 'Node.js', proficiency: 'INTERMEDIATE' },
        { name: 'PostgreSQL', proficiency: 'INTERMEDIATE' },
      ],
    };

    const targetJob = inMemoryJobs.find((j) => j.id === 'job_01')!;

    // Run multiple times to verify exact reproducibility (deterministic)
    const run1 = jobMatchingService.calculateMatch(candidate, targetJob);
    const run2 = jobMatchingService.calculateMatch(candidate, targetJob);

    assert.strictEqual(run1.matchScore, run2.matchScore, 'Score must be deterministic and identical');
    assert.ok(run1.matchScore >= 80 && run1.matchScore <= 100, 'Score should reflect high alignment for matching stack');
    assert.strictEqual(run1.matchedSkills.length, 4, 'Should match React, TypeScript, Node.js, PostgreSQL');
    assert.ok(run1.missingSkills.some((s) => s.skill === 'Docker'), 'Should identify Docker as missing skill');
    assert.ok(run1.matchExplanation.includes('%'), 'Explanation should cite percentage');
  });

  it('should add bookmarks and prevent duplicate bookmarks idempotently', async () => {
    const jobId = 'job_02';

    // 1. Add bookmark
    const bmk = await jobService.addBookmark(testStudentId, jobId);
    assert.ok(bmk.id, 'Bookmark should be created');
    assert.strictEqual(bmk.jobId, jobId);
    assert.strictEqual(bmk.jobSeekerId, testStudentId);

    // 2. Add same bookmark again (idempotency check)
    const duplicate = await jobService.addBookmark(testStudentId, jobId);
    assert.strictEqual(duplicate.id, bmk.id, 'Duplicate bookmark must return existing record');

    // 3. Verify in user bookmarks list
    const userBookmarks = await jobService.getUserBookmarks(testStudentId);
    assert.ok(userBookmarks.some((j) => j.id === jobId), 'Job should appear in user bookmarks');

    // 4. Remove bookmark
    const removed = await jobService.removeBookmark(testStudentId, jobId);
    assert.strictEqual(removed, true, 'Bookmark should be removed');

    const updatedBookmarks = await jobService.getUserBookmarks(testStudentId);
    assert.ok(!updatedBookmarks.some((j) => j.id === jobId), 'Job should no longer be bookmarked');
  });

  it('should submit application with profile snapshot and status history', async () => {
    const jobId = 'job_04'; // Cloud DevOps Intern (fresh job without existing app from seed)

    const app = await jobService.submitApplication(testStudentId, jobId, {
      coverLetter: 'I am excited to apply for the Cloud DevOps Intern position and build CI/CD pipelines.',
    });

    assert.ok(app.id, 'Application ID should be assigned');
    assert.strictEqual(app.jobId, jobId);
    assert.strictEqual(app.status, 'SUBMITTED');
    assert.ok(app.matchScore && app.matchScore > 0, 'Snapshot match score must be recorded');
    assert.ok(app.cvSnapshot, 'CV snapshot must be attached');
    assert.strictEqual(app.statusHistory?.length, 1, 'Initial status history must be recorded');
    assert.strictEqual(app.statusHistory![0].newStatus, 'SUBMITTED');
  });

  it('should reject duplicate applications for the same candidate and job (409 Conflict)', async () => {
    const jobId = 'job_01'; // Already applied in seed data (app_01)

    await assert.rejects(
      async () => {
        await jobService.submitApplication(testStudentId, jobId, {
          coverLetter: 'Trying to apply a second time',
        });
      },
      (err: any) => {
        assert.strictEqual(err.statusCode, 409);
        assert.strictEqual(err.code, 'DUPLICATE_APPLICATION');
        return true;
      }
    );
  });

  it('should reject application submission to expired or closed jobs', async () => {
    const closedJobId = 'job_closed_01'; // Expired deadline & status CLOSED

    await assert.rejects(
      async () => {
        await jobService.submitApplication(testStudentId, closedJobId, {
          coverLetter: 'Applying to closed position',
        });
      },
      (err: any) => {
        assert.strictEqual(err.statusCode, 400);
        assert.ok(
          err.code === 'JOB_NOT_PUBLISHED' || err.code === 'DEADLINE_PASSED'
        );
        return true;
      }
    );
  });

  it('should update application status and log chronological status history', async () => {
    const targetApp = inMemoryApplications.find((a) => a.id === 'app_01')!;
    const previousHistoryCount = targetApp.statusHistory?.length || 0;

    const updated = await jobService.updateApplicationStatus(
      'app_01',
      'SELECTED',
      testRecruiterId,
      'Candidate passed final executive interview; offer extended.'
    );

    assert.strictEqual(updated.status, 'SELECTED');
    assert.strictEqual(updated.statusHistory?.length, previousHistoryCount + 1);
    
    const latestHistory = updated.statusHistory![updated.statusHistory!.length - 1];
    assert.strictEqual(latestHistory.previousStatus, 'SHORTLISTED');
    assert.strictEqual(latestHistory.newStatus, 'SELECTED');
    assert.strictEqual(latestHistory.changedByUserId, testRecruiterId);
    assert.ok(latestHistory.notes?.includes('offer extended'));
  });

  it('should reject invalid application status transitions', async () => {
    await assert.rejects(
      async () => {
        await jobService.updateApplicationStatus(
          'app_01',
          'INVALID_STATUS_CODE',
          testRecruiterId
        );
      },
      (err: any) => {
        assert.strictEqual(err.statusCode, 400);
        assert.strictEqual(err.code, 'INVALID_STATUS');
        return true;
      }
    );
  });

  it('should filter jobs by budget range and application deadline', async () => {
    // Budget filter: minimum salary 90k
    const highCompJobs = await jobService.listJobs({ salaryMin: 90000 });
    assert.ok(highCompJobs.length >= 2, 'Should return jobs offering >= $90k');
    assert.ok(highCompJobs.every((j) => (j.salaryMax || 0) >= 90000), 'All returned jobs must meet budget');

    // Deadline filter: jobs accepting applications at least 15 days from now
    const futureDate = new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString();
    const activeDeadlineJobs = await jobService.listJobs({ deadline: futureDate });
    assert.ok(activeDeadlineJobs.every((j) => new Date(j.deadline).getTime() >= new Date(futureDate).getTime()));

    // Available only filter: excludes expired and closed jobs
    const availableJobs = await jobService.listJobs({ availableOnly: true });
    assert.ok(availableJobs.every((j) => j.status === 'PUBLISHED' && new Date(j.deadline).getTime() > Date.now()));
  });

  it('should enforce cross-user privacy and isolate application history per candidate', async () => {
    const studentAApps = await jobService.getUserApplications(testStudentId);
    const studentBApps = await jobService.getUserApplications('usr_student_02');

    // Student A's application list must not contain any applications belonging to Student B
    assert.ok(studentAApps.every((a) => a.userId === testStudentId || a.jobSeekerId === testStudentId));
    // Student B should not have Student A's apps
    assert.ok(studentBApps.every((a) => a.userId === 'usr_student_02' || a.jobSeekerId === 'usr_student_02'));
    assert.ok(!studentBApps.some((a) => a.id === 'app_01'), 'Student B must not see Student A application');
  });
});

