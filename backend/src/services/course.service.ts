import { prisma, isDatabaseConnected } from '../config/db';
import { AppError } from '../middleware/errorHandler';
import { defaultPaymentGateway, PaymentGatewayOutcome } from './payment.gateway';
import { auditService } from './audit.service';

export interface CourseFilter {
  search?: string;
  category?: string;
  level?: string;
  priceType?: 'all' | 'free' | 'paid';
}

export interface InMemoryEnrollment {
  id: string;
  courseId: string;
  userId: string;
  jobSeekerId: string;
  progress: number;
  status: 'ENROLLED' | 'COMPLETED';
  completedLessons: string[];
  enrolledAt: string;
  updatedAt: string;
}

export interface InMemoryPayment {
  id: string;
  userId: string;
  jobSeekerId: string;
  courseId: string;
  amount: number;
  currency: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'CANCELLED';
  transactionRef: string;
  gatewayProvider: string;
  paymentMethod: string;
  gatewayResponse: any;
  createdAt: string;
  updatedAt: string;
}

export interface InMemoryCourse {
  id: string;
  title: string;
  category: string;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  instructor: string;
  description: string;
  durationHours: number;
  price: number;
  isFree: boolean;
  lessonsCount: number;
  rating: number;
  studentsCount: number;
  tags: string[];
  syllabus?: any;
}

// Global In-Memory Fallback Stores for resilient offline operation
export const inMemoryCourses: InMemoryCourse[] = [
  {
    id: 'crs_1',
    title: 'Modern Full-Stack Development with React & Node.js',
    category: 'Software Engineering',
    level: 'BEGINNER',
    instructor: 'Dr. Angela Miller',
    description: 'Master the fundamentals of end-to-end web engineering. Build reactive client applications, design RESTful Express APIs, and manage relational database models with Prisma.',
    durationHours: 18,
    price: 0,
    isFree: true,
    lessonsCount: 24,
    rating: 4.9,
    studentsCount: 1420,
    tags: ['React', 'Express', 'Prisma', 'REST API'],
    syllabus: [
      { id: 'l1', title: 'Full-Stack Architecture Overview', duration: '45 mins', completed: true },
      { id: 'l2', title: 'React 19 Hooks and Component State', duration: '60 mins', completed: true },
      { id: 'l3', title: 'Relational Database Modeling with PostgreSQL', duration: '90 mins', completed: false },
      { id: 'l4', title: 'Secure JWT Authentication & Password Hashing', duration: '75 mins', completed: false },
    ],
  },
  {
    id: 'crs_2',
    title: 'Production System Design & Scalable Microservices',
    category: 'Architecture & DevOps',
    level: 'ADVANCED',
    instructor: 'Marcus Chen',
    description: 'Learn high-availability design patterns, distributed caching with Redis, asynchronous queues, database sharding, and container orchestration with Docker.',
    durationHours: 28,
    price: 49.99,
    isFree: false,
    lessonsCount: 32,
    rating: 4.8,
    studentsCount: 890,
    tags: ['System Design', 'Docker', 'PostgreSQL', 'Microservices'],
    syllabus: [
      { id: 'l201', title: 'Scalability Principles & Load Balancing', duration: '50 mins', completed: true },
      { id: 'l202', title: 'Distributed Caching Strategies', duration: '60 mins', completed: false },
      { id: 'l203', title: 'Database Sharding & Replication', duration: '80 mins', completed: false },
    ],
  },
  {
    id: 'crs_3',
    title: 'AI Engineering & LLM Integration for Developers',
    category: 'Artificial Intelligence',
    level: 'INTERMEDIATE',
    instructor: 'Dr. Sofia Ramos',
    description: 'A comprehensive, practical curriculum for software engineers. Learn Gemini SDK patterns, structured JSON schema generation, retrieval augmented generation (RAG), and prompt engineering.',
    durationHours: 16,
    price: 29.99,
    isFree: false,
    lessonsCount: 18,
    rating: 4.95,
    studentsCount: 1640,
    tags: ['GenAI', 'Gemini API', 'TypeScript', 'RAG'],
    syllabus: [
      { id: 'l301', title: 'Foundations of Modern Large Language Models', duration: '40 mins', completed: false },
      { id: 'l302', title: 'Gemini TypeScript SDK Integration', duration: '65 mins', completed: false },
      { id: 'l303', title: 'Building Reliable Grounded RAG Pipelines', duration: '90 mins', completed: false },
    ],
  },
  {
    id: 'crs_4',
    title: 'Technical Interview Mastery: Algorithms & System Walkthroughs',
    category: 'Career Development',
    level: 'INTERMEDIATE',
    instructor: 'David Vance',
    description: 'Rigorous preparation for software engineering technical rounds. Covers data structure trade-offs, live coding strategies, behavioral STAR technique, and resume positioning.',
    durationHours: 14,
    price: 0,
    isFree: true,
    lessonsCount: 20,
    rating: 4.85,
    studentsCount: 2300,
    tags: ['Algorithms', 'Interviewing', 'Career Prep', 'STAR Method'],
    syllabus: [
      { id: 'l401', title: 'Data Structures Under the Hood', duration: '50 mins', completed: true },
      { id: 'l402', title: 'Mock Coding: Graph Traversals', duration: '60 mins', completed: true },
    ],
  },
];

// Initial seeded student enrollments
export const inMemoryEnrollments: InMemoryEnrollment[] = [
  {
    id: 'enr_1',
    courseId: 'crs_1',
    userId: 'usr_student_01',
    jobSeekerId: 'profile_student_01',
    progress: 75,
    status: 'ENROLLED',
    completedLessons: ['l1', 'l2'],
    enrolledAt: '2026-10-15T10:00:00.000Z',
    updatedAt: '2026-11-04T12:00:00.000Z',
  },
  {
    id: 'enr_4',
    courseId: 'crs_4',
    userId: 'usr_student_01',
    jobSeekerId: 'profile_student_01',
    progress: 100,
    status: 'COMPLETED',
    completedLessons: ['l401', 'l402'],
    enrolledAt: '2026-10-01T08:00:00.000Z',
    updatedAt: '2026-10-28T16:00:00.000Z',
  },
];

export const inMemoryPayments: InMemoryPayment[] = [
  {
    id: 'pay_init_1',
    userId: 'usr_student_01',
    jobSeekerId: 'profile_student_01',
    courseId: 'crs_1',
    amount: 0.0,
    currency: 'USD',
    status: 'SUCCESS',
    transactionRef: 'DEMO_FREE_GRANT_01',
    gatewayProvider: 'NexusPay Gateway',
    paymentMethod: 'FREE_ACCESS',
    gatewayResponse: { code: 'FREE_ENROLLMENT' },
    createdAt: '2026-10-15T10:00:00.000Z',
    updatedAt: '2026-10-15T10:00:00.000Z',
  },
];

export const courseService = {
  /**
   * List courses with filtering and user enrollment annotations
   */
  async listCourses(userId?: string, filter: CourseFilter = {}) {
    const isDbLive = await isDatabaseConnected();
    let coursesList: any[] = [];

    if (isDbLive && prisma) {
      try {
        const where: any = { published: true };
        if (filter.category && filter.category !== 'ALL') {
          where.category = filter.category;
        }
        if (filter.level && filter.level !== 'ALL') {
          where.level = filter.level.toUpperCase() as any;
        }
        if (filter.priceType === 'free') {
          where.isFree = true;
        } else if (filter.priceType === 'paid') {
          where.isFree = false;
        }

        const dbCourses = await prisma.course.findMany({
          where,
          orderBy: { createdAt: 'desc' },
        });

        if (dbCourses.length > 0) {
          coursesList = dbCourses;
        }
      } catch (err) {
        console.warn('Prisma listCourses fallback to in-memory store:', err);
      }
    }

    if (coursesList.length === 0) {
      coursesList = inMemoryCourses.filter((c) => {
        if (filter.category && filter.category !== 'ALL' && c.category !== filter.category) return false;
        if (filter.level && filter.level !== 'ALL' && c.level.toLowerCase() !== filter.level.toLowerCase()) return false;
        if (filter.priceType === 'free' && !c.isFree) return false;
        if (filter.priceType === 'paid' && c.isFree) return false;
        if (filter.search) {
          const q = filter.search.toLowerCase();
          const matches =
            c.title.toLowerCase().includes(q) ||
            c.description.toLowerCase().includes(q) ||
            c.tags.some((t) => t.toLowerCase().includes(q)) ||
            c.instructor.toLowerCase().includes(q);
          if (!matches) return false;
        }
        return true;
      });
    }

    // Attach active user's enrollment statuses if userId provided
    const userEnrollments = await this.getUserEnrollments(userId);
    const enrollmentMap = new Map(userEnrollments.map((e) => [e.courseId, e]));

    return coursesList.map((course) => {
      const enrollment = enrollmentMap.get(course.id);
      return {
        ...course,
        enrolled: Boolean(enrollment),
        enrollmentId: enrollment?.id,
        progress: enrollment ? enrollment.progress : 0,
        enrollmentStatus: enrollment ? enrollment.status : 'NOT_ENROLLED',
      };
    });
  },

  /**
   * Get single course details by ID
   */
  async getCourseById(courseId: string, userId?: string) {
    const isDbLive = await isDatabaseConnected();
    let course: any = null;

    if (isDbLive && prisma) {
      try {
        course = await prisma.course.findUnique({
          where: { id: courseId },
        });
      } catch (err) {
        console.warn('Prisma getCourseById fallback:', err);
      }
    }

    if (!course) {
      course = inMemoryCourses.find((c) => c.id === courseId);
    }

    if (!course) {
      throw new AppError(`Course not found with ID ${courseId}`, 404, 'COURSE_NOT_FOUND');
    }

    const userEnrollments = await this.getUserEnrollments(userId);
    const enrollment = userEnrollments.find((e) => e.courseId === courseId);

    return {
      ...course,
      enrolled: Boolean(enrollment),
      lessonsLocked: !course.isFree && !enrollment,
      enrollmentId: enrollment?.id,
      progress: enrollment ? enrollment.progress : 0,
      enrollmentStatus: enrollment ? enrollment.status : 'NOT_ENROLLED',
      completedLessons: enrollment?.completedLessons || [],
    };
  },

  /**
   * Get gated course lessons (FR-15): Paid courses remain locked until enrollment / verified payment
   */
  async getCourseLessons(courseId: string, userId: string) {
    const course = await this.getCourseById(courseId, userId);

    if (!course.isFree && !course.enrolled) {
      throw new AppError(
        `Access denied. Course "${course.title}" requires verified payment before unlocking lessons.`,
        403,
        'COURSE_LOCKED'
      );
    }

    return {
      courseId: course.id,
      title: course.title,
      isFree: course.isFree,
      enrolled: course.enrolled,
      progress: course.progress,
      completedLessons: course.completedLessons || [],
      lessons: course.syllabus || [],
    };
  },

  /**
   * Get all active enrollments for a user
   */
  async getUserEnrollments(userId?: string): Promise<InMemoryEnrollment[]> {
    if (!userId) return [];
    const isDbLive = await isDatabaseConnected();

    if (isDbLive && prisma) {
      try {
        const seeker = await prisma.jobSeekerProfile.findUnique({ where: { userId } });
        if (seeker) {
          const enrollments = await prisma.enrollment.findMany({
            where: { jobSeekerId: seeker.id },
            include: { course: true },
          });
          if (enrollments.length > 0) {
            return enrollments.map((e: any) => ({
              id: e.id,
              courseId: e.courseId,
              userId,
              jobSeekerId: e.jobSeekerId,
              progress: e.progress,
              status: e.status as any,
              completedLessons: Array.isArray(e.completedLessons) ? (e.completedLessons as string[]) : [],
              enrolledAt: e.enrolledAt.toISOString(),
              updatedAt: e.updatedAt.toISOString(),
            }));
          }
        }
      } catch (err) {
        console.warn('Prisma getUserEnrollments fallback:', err);
      }
    }

    return inMemoryEnrollments.filter((e) => e.userId === userId);
  },

  /**
   * Enroll user directly into a FREE course (FR-10 / FR-11)
   */
  async enrollFreeCourse(userId: string, courseId: string) {
    const course = await this.getCourseById(courseId, userId);
    if (!course.isFree && course.price > 0) {
      throw new AppError(
        `Course "${course.title}" is a paid program ($${course.price}). Successful payment is required prior to enrollment.`,
        402,
        'PAYMENT_REQUIRED'
      );
    }

    // Check if already enrolled
    const existing = await this.getUserEnrollments(userId);
    const alreadyEnrolled = existing.find((e) => e.courseId === courseId);
    if (alreadyEnrolled) {
      return {
        alreadyEnrolled: true,
        enrollment: alreadyEnrolled,
        message: 'You are already enrolled in this course.',
      };
    }

    const newEnrollment: InMemoryEnrollment = {
      id: `enr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      courseId,
      userId,
      jobSeekerId: `profile_${userId}`,
      progress: 0,
      status: 'ENROLLED',
      completedLessons: [],
      enrolledAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    inMemoryEnrollments.push(newEnrollment);

    const isDbLive = await isDatabaseConnected();
    if (isDbLive && prisma) {
      try {
        let seeker = await prisma.jobSeekerProfile.findUnique({ where: { userId } });
        if (!seeker) {
          seeker = await prisma.jobSeekerProfile.create({ data: { userId } });
        }
        await prisma.enrollment.upsert({
          where: { courseId_jobSeekerId: { courseId, jobSeekerId: seeker.id } },
          create: {
            courseId,
            jobSeekerId: seeker.id,
            progress: 0,
            status: 'ENROLLED',
          },
          update: {},
        });
      } catch (err) {
        console.warn('Prisma enrollFreeCourse save fallback:', err);
      }
    }

    return {
      alreadyEnrolled: false,
      enrollment: newEnrollment,
      message: `Enrolled in "${course.title}" successfully!`,
    };
  },

  /**
   * Update course progress and mark lessons completed
   */
  async updateProgress(userId: string, courseId: string, progress: number, completedLessonId?: string) {
    const userEnrollments = await this.getUserEnrollments(userId);
    const enrollment = userEnrollments.find((e) => e.courseId === courseId);

    if (!enrollment) {
      throw new AppError('Cannot update progress. You are not enrolled in this course.', 403, 'NOT_ENROLLED');
    }

    const clampedProgress = Math.min(100, Math.max(0, Math.round(progress)));
    const updatedStatus = clampedProgress === 100 ? 'COMPLETED' : 'ENROLLED';

    const inMem = inMemoryEnrollments.find((e) => e.courseId === courseId && e.userId === userId);
    if (inMem) {
      inMem.progress = clampedProgress;
      inMem.status = updatedStatus;
      if (completedLessonId && !inMem.completedLessons.includes(completedLessonId)) {
        inMem.completedLessons.push(completedLessonId);
      }
      inMem.updatedAt = new Date().toISOString();
    }

    const isDbLive = await isDatabaseConnected();
    if (isDbLive && prisma) {
      try {
        const seeker = await prisma.jobSeekerProfile.findUnique({ where: { userId } });
        if (seeker) {
          await prisma.enrollment.update({
            where: { courseId_jobSeekerId: { courseId, jobSeekerId: seeker.id } },
            data: {
              progress: clampedProgress,
              status: updatedStatus,
            },
          });
        }
      } catch (err) {
        console.warn('Prisma updateProgress fallback:', err);
      }
    }

    return {
      courseId,
      progress: clampedProgress,
      status: updatedStatus,
      completedLessons: inMem ? inMem.completedLessons : [],
    };
  },
};

export const paymentService = {
  /**
   * Initiate payment for a paid course (Creates pending Payment intent & sandbox transaction ref)
   */
  async initiateCoursePayment(userId: string, courseId: string) {
    const course = await courseService.getCourseById(courseId, userId);

    if (course.isFree || course.price <= 0) {
      throw new AppError('This is a free course and does not require payment processing.', 400, 'FREE_COURSE_NO_PAYMENT');
    }

    // Check if user is already enrolled
    const userEnrollments = await courseService.getUserEnrollments(userId);
    if (userEnrollments.some((e) => e.courseId === courseId)) {
      throw new AppError('You are already enrolled in this course.', 400, 'ALREADY_ENROLLED');
    }

    const { transactionRef, checkoutUrl } = await defaultPaymentGateway.initiatePayment({
      userId,
      courseId,
      amount: course.price,
      currency: 'USD',
      courseTitle: course.title,
    });

    const paymentRecord: InMemoryPayment = {
      id: `pay_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      userId,
      jobSeekerId: `profile_${userId}`,
      courseId,
      amount: course.price,
      currency: 'USD',
      status: 'PENDING',
      transactionRef,
      gatewayProvider: 'NexusPay Sandbox Protocol',
      paymentMethod: 'DEMO_CREDIT_CARD',
      gatewayResponse: { status: 'INITIALIZED' },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    inMemoryPayments.push(paymentRecord);

    const isDbLive = await isDatabaseConnected();
    if (isDbLive && prisma) {
      try {
        let seeker = await prisma.jobSeekerProfile.findUnique({ where: { userId } });
        if (!seeker) {
          seeker = await prisma.jobSeekerProfile.create({ data: { userId } });
        }
        await prisma.payment.create({
          data: {
            jobSeekerId: seeker.id,
            courseId,
            amount: course.price,
            currency: 'USD',
            status: 'PENDING',
            transactionRef,
            gatewayProvider: 'NexusPay Sandbox Protocol',
            paymentMethod: 'DEMO_CREDIT_CARD',
          },
        });
      } catch (err) {
        console.warn('Prisma initiateCoursePayment save fallback:', err);
      }
    }

    await auditService.log({
      actorId: userId,
      actorName: userId,
      actorRole: 'STUDENT',
      action: 'PAYMENT_INITIATED',
      targetType: 'Payment',
      targetId: paymentRecord.id,
      details: {
        courseId,
        courseTitle: course.title,
        transactionRef,
        amount: course.price,
        currency: 'USD',
        status: 'PENDING',
      },
    });

    return {
      paymentId: paymentRecord.id,
      transactionRef,
      checkoutUrl,
      amount: course.price,
      currency: 'USD',
      courseTitle: course.title,
      isDemo: true,
      demoInstruction: 'Select an outcome to test payment settlement: Success, Declined/Failed, or Pending.',
    };
  },

  /**
   * Process demo payment callback / simulation (FR-12 / FR-24)
   * IDEMPOTENT: Prevents duplicate enrollments or mismatched statuses.
   */
  async processPaymentCallback(transactionRef: string, outcome: PaymentGatewayOutcome, requestingUserId?: string) {
    // 1. Find local payment record first (do not accept fabricated transaction references)
    let payment = inMemoryPayments.find((p) => p.transactionRef === transactionRef);

    const isDbLive = await isDatabaseConnected();
    if (isDbLive && prisma) {
      try {
        const dbPayment = await prisma.payment.findUnique({
          where: { transactionRef },
        });
        if (dbPayment && !payment) {
          payment = {
            id: dbPayment.id,
            userId: requestingUserId || 'usr_student_01',
            jobSeekerId: dbPayment.jobSeekerId,
            courseId: dbPayment.courseId,
            amount: dbPayment.amount,
            currency: dbPayment.currency,
            status: dbPayment.status as any,
            transactionRef: dbPayment.transactionRef,
            gatewayProvider: dbPayment.gatewayProvider,
            paymentMethod: dbPayment.paymentMethod,
            gatewayResponse: dbPayment.gatewayResponse,
            createdAt: dbPayment.createdAt.toISOString(),
            updatedAt: dbPayment.updatedAt.toISOString(),
          };
        }
      } catch (err) {
        console.warn('Prisma payment lookup fallback:', err);
      }
    }

    if (!payment) {
      throw new AppError(`Payment record not found for transaction reference: ${transactionRef}`, 404, 'PAYMENT_RECORD_NOT_FOUND');
    }

    // 2. Ownership authorization check when invoked by an authenticated user
    if (requestingUserId && payment.userId !== requestingUserId) {
      throw new AppError('Forbidden: You are not authorized to settle another user\'s payment transaction.', 403, 'FORBIDDEN');
    }

    // 3. IDEMPOTENCY & FINALITY CHECKS
    if (payment.status === 'SUCCESS' && outcome === 'SUCCESS') {
      const existingEnrollments = await courseService.getUserEnrollments(payment.userId);
      const enrollment = existingEnrollments.find((e) => e.courseId === payment!.courseId);
      return {
        isDuplicate: true,
        status: 'SUCCESS',
        payment,
        enrollment,
        message: 'Payment was already verified. Enrollment remains active.',
      };
    }

    if (payment.status === 'SUCCESS' && outcome !== 'SUCCESS') {
      throw new AppError('Payment transaction has already been settled and cannot be reverted.', 409, 'PAYMENT_ALREADY_SETTLED');
    }

    // 4. Verify & settle transaction with payment gateway
    const gatewayResult = await defaultPaymentGateway.processDemoPayment(transactionRef, outcome);

    // Update payment record status
    payment.status = outcome;
    payment.gatewayResponse = gatewayResult;
    payment.updatedAt = new Date().toISOString();

    let enrollment: InMemoryEnrollment | null = null;

    // RULE: Only SUCCESS grants course access and triggers enrollment
    if (outcome === 'SUCCESS') {
      const existingEnrollments = await courseService.getUserEnrollments(payment.userId);
      const alreadyEnrolled = existingEnrollments.find((e) => e.courseId === payment!.courseId);

      if (!alreadyEnrolled) {
        enrollment = {
          id: `enr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          courseId: payment.courseId,
          userId: payment.userId,
          jobSeekerId: payment.jobSeekerId,
          progress: 0,
          status: 'ENROLLED',
          completedLessons: [],
          enrolledAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        inMemoryEnrollments.push(enrollment);
      } else {
        enrollment = alreadyEnrolled;
      }
    }

    // Persist to database if connected
    if (isDbLive && prisma) {
      try {
        await prisma.payment.update({
          where: { transactionRef },
          data: {
            status: outcome as any,
            gatewayResponse: gatewayResult as any,
          },
        });

        if (outcome === 'SUCCESS') {
          await prisma.enrollment.upsert({
            where: {
              courseId_jobSeekerId: {
                courseId: payment.courseId,
                jobSeekerId: payment.jobSeekerId,
              },
            },
            create: {
              courseId: payment.courseId,
              jobSeekerId: payment.jobSeekerId,
              progress: 0,
              status: 'ENROLLED',
            },
            update: { status: 'ENROLLED' },
          });
        }
      } catch (err) {
        console.warn('Prisma payment callback update fallback:', err);
      }
    }

    await auditService.log({
      actorId: requestingUserId || payment.userId,
      actorName: payment.userId,
      actorRole: requestingUserId ? 'STUDENT' : 'GATEWAY',
      action: outcome === 'SUCCESS' ? 'PAYMENT_SETTLED' : `PAYMENT_${outcome}`,
      targetType: 'Payment',
      targetId: payment.id,
      details: {
        courseId: payment.courseId,
        transactionRef,
        amount: payment.amount,
        currency: payment.currency,
        status: outcome,
        unlockedEnrollmentId: enrollment?.id || null,
      },
    });

    const outcomeMessages: Record<PaymentGatewayOutcome, string> = {
      SUCCESS: 'Demo payment confirmed! Course has been unlocked.',
      FAILED: 'Payment declined. The course remains locked.',
      PENDING: 'Payment is pending banking clearance. The course will unlock once settled.',
      CANCELLED: 'Payment transaction was cancelled.',
    };

    return {
      isDuplicate: false,
      status: outcome,
      payment,
      enrollment,
      message: outcomeMessages[outcome],
    };
  },

  /**
   * Get student payment history
   */
  async getPaymentHistory(userId: string): Promise<InMemoryPayment[]> {
    const isDbLive = await isDatabaseConnected();
    if (isDbLive && prisma) {
      try {
        const seeker = await prisma.jobSeekerProfile.findUnique({ where: { userId } });
        if (seeker) {
          const dbPayments = await prisma.payment.findMany({
            where: { jobSeekerId: seeker.id },
            orderBy: { createdAt: 'desc' },
          });
          if (dbPayments.length > 0) {
            return dbPayments.map((p: any) => ({
              id: p.id,
              userId,
              jobSeekerId: p.jobSeekerId,
              courseId: p.courseId,
              amount: p.amount,
              currency: p.currency,
              status: p.status as any,
              transactionRef: p.transactionRef,
              gatewayProvider: p.gatewayProvider,
              paymentMethod: p.paymentMethod,
              gatewayResponse: p.gatewayResponse,
              createdAt: p.createdAt.toISOString(),
              updatedAt: p.updatedAt.toISOString(),
            }));
          }
        }
      } catch (err) {
        console.warn('Prisma getPaymentHistory fallback:', err);
      }
    }

    return inMemoryPayments.filter((p) => p.userId === userId);
  },
};
