import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import { courseService, paymentService, inMemoryEnrollments, inMemoryPayments } from '../services/course.service';
import { defaultPaymentGateway } from '../services/payment.gateway';
import { auditService } from '../services/audit.service';

describe('CareerNexus Phase 6: Course Management & Enrollment Rules', () => {
  const testStudentId = 'usr_student_test_phase6';

  test('should list all available courses with default metadata and enrollment indicators', async () => {
    const catalog = await courseService.listCourses(testStudentId);
    assert.ok(catalog.length >= 4, 'Catalog should contain at least 4 seeded courses');

    const freeCourse = catalog.find((c) => c.isFree);
    const paidCourse = catalog.find((c) => !c.isFree);

    assert.ok(freeCourse, 'Free course should exist in catalog');
    assert.ok(paidCourse, 'Paid course should exist in catalog');
    assert.equal(typeof freeCourse.title, 'string');
    assert.equal(typeof paidCourse.price, 'number');
  });

  test('should filter courses by category and price type accurately', async () => {
    const freeOnly = await courseService.listCourses(testStudentId, { priceType: 'free' });
    assert.ok(freeOnly.every((c) => c.isFree), 'All results must be free courses');

    const paidOnly = await courseService.listCourses(testStudentId, { priceType: 'paid' });
    assert.ok(paidOnly.every((c) => !c.isFree), 'All results must be paid courses');

    const seCourses = await courseService.listCourses(testStudentId, { category: 'Software Engineering' });
    assert.ok(seCourses.every((c) => c.category === 'Software Engineering'));
  });

  test('should immediately enroll in a free course', async () => {
    const res = await courseService.enrollFreeCourse(testStudentId, 'crs_1');
    assert.ok(res.enrollment, 'Enrollment record must be generated');
    assert.equal(res.enrollment.courseId, 'crs_1');
    assert.equal(res.enrollment.progress, 0);
  });

  test('should reject direct enrollment in a paid course without payment (402 Payment Required)', async () => {
    await assert.rejects(
      async () => {
        await courseService.enrollFreeCourse(testStudentId, 'crs_3');
      },
      (err: any) => {
        return err.statusCode === 402 && err.code === 'PAYMENT_REQUIRED';
      }
    );
  });
});

describe('CareerNexus Phase 6: Payment Architecture & Idempotency Rules', () => {
  const testStudentId = 'usr_student_test_phase6';
  const targetPaidCourseId = 'crs_3'; // AI Engineering ($29.99)
  let activeTransactionRef = '';

  test('should initiate demo checkout session and generate pending payment record', async () => {
    const checkout = await paymentService.initiateCoursePayment(testStudentId, targetPaidCourseId);
    assert.ok(checkout.transactionRef, 'Transaction reference must be provided');
    assert.equal(checkout.isDemo, true);
    assert.equal(checkout.amount, 29.99);

    activeTransactionRef = checkout.transactionRef;

    const paymentRecord = inMemoryPayments.find((p) => p.transactionRef === activeTransactionRef);
    assert.ok(paymentRecord, 'Pending payment record must exist in repository');
    assert.equal(paymentRecord.status, 'PENDING');
  });

  test('FAILED payment outcome must NOT unlock course enrollment (Payment Rule)', async () => {
    const failedTxn = await paymentService.initiateCoursePayment('usr_student_fail_test', targetPaidCourseId);
    const callbackResult = await paymentService.processPaymentCallback(failedTxn.transactionRef, 'FAILED');

    assert.equal(callbackResult.status, 'FAILED');
    assert.equal(callbackResult.enrollment, null, 'No enrollment record can be generated for failed payment');

    const enrollments = await courseService.getUserEnrollments('usr_student_fail_test');
    const unlocked = enrollments.find((e) => e.courseId === targetPaidCourseId);
    assert.equal(unlocked, undefined, 'Course must remain locked on payment failure');
  });

  test('PENDING payment outcome must NOT unlock course enrollment (Payment Rule)', async () => {
    const pendingTxn = await paymentService.initiateCoursePayment('usr_student_pending_test', targetPaidCourseId);
    const callbackResult = await paymentService.processPaymentCallback(pendingTxn.transactionRef, 'PENDING');

    assert.equal(callbackResult.status, 'PENDING');
    assert.equal(callbackResult.enrollment, null, 'No enrollment granted while status is pending');
  });

  test('SUCCESSFUL payment outcome must activate enrollment immediately (Payment Rule)', async () => {
    const callbackResult = await paymentService.processPaymentCallback(activeTransactionRef, 'SUCCESS');

    assert.equal(callbackResult.status, 'SUCCESS');
    assert.ok(callbackResult.enrollment, 'Enrollment must be activated on success');
    assert.equal(callbackResult.enrollment.courseId, targetPaidCourseId);

    const userCourses = await courseService.listCourses(testStudentId);
    const courseEntry = userCourses.find((c) => c.id === targetPaidCourseId);
    assert.equal(courseEntry?.enrolled, true, 'Course must now show as enrolled');
  });

  test('Duplicate gateway callback must NOT create duplicate enrollments (Idempotency Rule)', async () => {
    const duplicateResult = await paymentService.processPaymentCallback(activeTransactionRef, 'SUCCESS');

    assert.equal(duplicateResult.isDuplicate, true, 'System must identify duplicate callback');
    assert.equal(duplicateResult.status, 'SUCCESS');

    const allEnrollments = await courseService.getUserEnrollments(testStudentId);
    const occurrences = allEnrollments.filter((e) => e.courseId === targetPaidCourseId);
    assert.equal(occurrences.length, 1, 'Exactly one enrollment record must exist');
  });

  test('Course progress updates should track clamped percentages and completion status', async () => {
    const progressResult = await courseService.updateProgress(testStudentId, targetPaidCourseId, 50, 'l301');
    assert.equal(progressResult.progress, 50);
    assert.equal(progressResult.status, 'ENROLLED');
    assert.ok(progressResult.completedLessons.includes('l301'));

    const completedResult = await courseService.updateProgress(testStudentId, targetPaidCourseId, 100, 'l302');
    assert.equal(completedResult.progress, 100);
    assert.equal(completedResult.status, 'COMPLETED');
  });

  test('Unauthorized course progress update on un-enrolled course must be blocked (403)', async () => {
    await assert.rejects(
      async () => {
        await courseService.updateProgress('unauthorized_stranger_user', 'crs_2', 80);
      },
      (err: any) => {
        return err.statusCode === 403 && err.code === 'NOT_ENROLLED';
      }
    );
  });

  test('Financial transactions record PAYMENT_INITIATED and PAYMENT_SETTLED audit entries without card secrets (NFR-10)', async () => {
    const logs = await auditService.getLogs({ targetType: 'Payment', limit: 25 });
    const initiated = logs.find((l) => l.action === 'PAYMENT_INITIATED' && l.details?.transactionRef === activeTransactionRef);
    const settled = logs.find((l) => l.action === 'PAYMENT_SETTLED' && l.details?.transactionRef === activeTransactionRef);

    assert.ok(initiated, 'PAYMENT_INITIATED audit record must exist');
    assert.ok(settled, 'PAYMENT_SETTLED audit record must exist');
    assert.equal(settled.details?.status, 'SUCCESS');
    assert.equal(settled.details?.amount, 29.99);
    const serialized = JSON.stringify(settled);
    assert.ok(!serialized.includes('cardNumber') && !serialized.includes('cvv'));
  });
});
