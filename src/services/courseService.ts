import api from './api';

export interface Course {
  id: string;
  title: string;
  category: string;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'Beginner' | 'Intermediate' | 'Advanced';
  instructor: string;
  instructorRole?: string;
  description: string;
  durationHours: number;
  price: number;
  isFree: boolean;
  lessonsCount?: number;
  rating?: number;
  studentsCount?: number;
  tags?: string[];
  enrolled?: boolean;
  enrollmentId?: string;
  progress?: number;
  enrollmentStatus?: 'ENROLLED' | 'COMPLETED' | 'NOT_ENROLLED';
  completedLessons?: string[];
  syllabus?: Array<{
    id: string;
    title: string;
    duration: string;
    completed?: boolean;
  }>;
}

export interface PaymentInitiation {
  paymentId: string;
  transactionRef: string;
  checkoutUrl: string;
  amount: number;
  currency: string;
  courseTitle: string;
  isDemo: boolean;
  demoInstruction: string;
}

export interface PaymentCallbackResult {
  isDuplicate: boolean;
  status: 'SUCCESS' | 'FAILED' | 'PENDING' | 'CANCELLED';
  payment: any;
  enrollment?: any;
  message: string;
}

export interface CourseFilterParams {
  search?: string;
  category?: string;
  level?: string;
  priceType?: 'all' | 'free' | 'paid';
}

export const courseService = {
  /**
   * Fetch courses catalog with filters
   */
  async getCourses(filters: CourseFilterParams = {}): Promise<Course[]> {
    const params = new URLSearchParams();
    if (filters.search) params.append('search', filters.search);
    if (filters.category && filters.category !== 'ALL') params.append('category', filters.category);
    if (filters.level && filters.level !== 'ALL') params.append('level', filters.level);
    if (filters.priceType && filters.priceType !== 'all') params.append('priceType', filters.priceType);

    const query = params.toString() ? `?${params.toString()}` : '';
    const res = await api.get<{ data: Course[] }>(`/courses${query}`);
    return (res as any).data || [];
  },

  /**
   * Fetch specific course by ID
   */
  async getCourseById(courseId: string): Promise<Course> {
    const res = await api.get<{ data: Course }>(`/courses/${courseId}`);
    return (res as any).data;
  },

  /**
   * Enroll immediately into a free course
   */
  async enrollFree(courseId: string): Promise<{ alreadyEnrolled: boolean; enrollment: any; message: string }> {
    const res = await api.post(`/courses/${courseId}/enroll`);
    return (res as any).data;
  },

  /**
   * Fetch student's current enrollments
   */
  async getMyEnrollments(): Promise<any[]> {
    const res = await api.get('/courses/my/enrollments');
    return (res as any).data || [];
  },

  /**
   * Update course progress
   */
  async updateProgress(courseId: string, progress: number, completedLessonId?: string): Promise<any> {
    const res = await api.patch(`/courses/${courseId}/progress`, { progress, completedLessonId });
    return (res as any).data;
  },

  /**
   * Initiate sandbox payment checkout
   */
  async initiateCheckout(courseId: string): Promise<PaymentInitiation> {
    const res = await api.post('/payment/checkout', { courseId });
    return (res as any).data;
  },

  /**
   * Process demo payment callback simulation (Success / Decline / Pending / Cancel)
   */
  async processPaymentCallback(transactionRef: string, outcome: 'SUCCESS' | 'FAILED' | 'PENDING' | 'CANCELLED'): Promise<PaymentCallbackResult> {
    const res = await api.post('/payment/callback', { transactionRef, outcome });
    return (res as any).data;
  },

  /**
   * Fetch student transaction records
   */
  async getPaymentHistory(): Promise<any[]> {
    const res = await api.get('/payment/history');
    return (res as any).data || [];
  },
};
