import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  BookOpen,
  Search,
  CheckCircle2,
  Lock,
  CreditCard,
  ShieldCheck,
  AlertCircle,
  Filter,
  DollarSign,
  Layers,
  Sparkles,
  History,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CourseCard } from '../../components/CourseCard';
import { CourseDetailsModal } from '../../components/CourseDetailsModal';
import { CourseLessonPlayerModal } from '../../components/CourseLessonPlayerModal';
import { DemoPaymentModal } from '../../components/DemoPaymentModal';
import { courseService, Course, PaymentInitiation } from '../../services/courseService';
import { isJwtExpired, refreshDemoSessionToken } from '../../services/api';

export const CourseLearning: React.FC = () => {
  const { studentProfile } = useApp();

  // State
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedLevel, setSelectedLevel] = useState('ALL');
  const [selectedPriceType, setSelectedPriceType] = useState<'all' | 'free' | 'paid'>('all');
  const [activeTab, setActiveTab] = useState<'catalog' | 'enrolled' | 'history'>('catalog');

  // Modals state
  const [selectedCourseForDetails, setSelectedCourseForDetails] = useState<Course | null>(null);
  const [selectedCourseForLesson, setSelectedCourseForLesson] = useState<Course | null>(null);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [courseToPay, setCourseToPay] = useState<Course | null>(null);
  const [checkoutData, setCheckoutData] = useState<PaymentInitiation | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentResult, setPaymentResult] = useState<{
    status: 'SUCCESS' | 'FAILED' | 'PENDING' | 'CANCELLED';
    message: string;
  } | null>(null);

  // Payment History
  const [paymentHistory, setPaymentHistory] = useState<any[]>([]);

  // Toast / Status banner
  const [toast, setToast] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastMessage(text, type);
  };

  const setToastMessage = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Load courses
  const fetchCourses = async () => {
    try {
      setIsLoading(true);
      let token = localStorage.getItem('careernexus_token');
      if (token && isJwtExpired(token)) {
        localStorage.removeItem('careernexus_token');
        token = null;
      }
      if (!token) {
        await refreshDemoSessionToken();
      }
      const data = await courseService.getCourses({
        search: searchTerm,
        category: selectedCategory,
        level: selectedLevel,
        priceType: selectedPriceType,
      });
      setCourses(data);
    } catch (err) {
      console.warn('Failed to load courses:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPaymentHistory = async () => {
    try {
      const history = await courseService.getPaymentHistory();
      setPaymentHistory(history);
    } catch (err) {
      console.warn('Failed to load payment history:', err);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [searchTerm, selectedCategory, selectedLevel, selectedPriceType]);

  useEffect(() => {
    if (activeTab === 'history') {
      fetchPaymentHistory();
    }
  }, [activeTab]);

  // Handle Enrollment Click
  const handleEnrollClick = async (course: Course) => {
    if (course.isFree) {
      try {
        const res = await courseService.enrollFree(course.id);
        showToast(res.message || `Enrolled in "${course.title}" successfully!`, 'success');
        fetchCourses();
      } catch (err: any) {
        showToast(err.message || 'Could not enroll in free course.', 'error');
      }
    } else {
      // Initiate paid course checkout session
      try {
        const initiation = await courseService.initiateCheckout(course.id);
        setCourseToPay(course);
        setCheckoutData(initiation);
        setPaymentResult(null);
        setCheckoutModalOpen(true);
      } catch (err: any) {
        showToast(err.message || 'Failed to initialize payment.', 'error');
      }
    }
  };

  // Handle Sandbox Payment Simulation
  const handleSimulatePaymentOutcome = async (
    outcome: 'SUCCESS' | 'FAILED' | 'PENDING' | 'CANCELLED'
  ) => {
    if (!checkoutData) return;

    try {
      setIsProcessingPayment(true);
      const res = await courseService.processPaymentCallback(checkoutData.transactionRef, outcome);

      setPaymentResult({
        status: res.status,
        message: res.message,
      });

      if (res.status === 'SUCCESS') {
        showToast(`Success! "${courseToPay?.title}" is now unlocked.`, 'success');
        fetchCourses();
        setTimeout(() => {
          setCheckoutModalOpen(false);
          setCheckoutData(null);
          setCourseToPay(null);
        }, 1600);
      } else if (res.status === 'FAILED') {
        showToast('Payment declined. Course remains locked per security rule.', 'error');
      } else if (res.status === 'PENDING') {
        showToast('Payment is pending clearance. Access remains locked until confirmed.', 'info');
      }
    } catch (err: any) {
      setPaymentResult({
        status: 'FAILED',
        message: err.message || 'An error occurred during payment settlement.',
      });
    } finally {
      setIsProcessingPayment(false);
    }
  };

  // Handle Progress Update
  const handleProgressUpdate = async (courseId: string, progress: number, lessonId?: string) => {
    try {
      await courseService.updateProgress(courseId, progress, lessonId);
      setCourses((prev) =>
        prev.map((c) =>
          c.id === courseId
            ? {
                ...c,
                progress,
                completedLessons: lessonId
                  ? Array.from(new Set([...(c.completedLessons || []), lessonId]))
                  : c.completedLessons,
              }
            : c
        )
      );
      if (selectedCourseForLesson && selectedCourseForLesson.id === courseId) {
        setSelectedCourseForLesson((prev) => (prev ? { ...prev, progress } : null));
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to update progress.', 'error');
    }
  };

  const enrolledCourses = courses.filter((c) => c.enrolled);

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`p-4 rounded-xl border flex items-center justify-between text-xs font-semibold shadow-md animate-in slide-in-from-top-2 duration-200 ${
            toast.type === 'success'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : toast.type === 'error'
              ? 'bg-rose-50 border-rose-300 text-rose-900'
              : 'bg-blue-50 border-blue-300 text-blue-900'
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
            {toast.type === 'error' && <AlertCircle className="w-4 h-4 text-rose-600" />}
            {toast.type === 'info' && <Clock className="w-4 h-4 text-blue-600" />}
            <span>{toast.text}</span>
          </div>
          <button onClick={() => setToast(null)} className="text-slate-400 hover:text-slate-700">
            &times;
          </button>
        </div>
      )}

      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Curriculum &amp; Learning Hub
            </h1>
            <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-blue-100 text-blue-800 border border-blue-200">
              FR-10 ~ FR-12
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Browse accredited software engineering courses, enroll in free programs, or unlock advanced tracks via sandbox checkout.
          </p>
        </div>

        {/* View Tabs */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('catalog')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'catalog'
                ? 'bg-white text-blue-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Courses ({courses.length})
          </button>
          <button
            onClick={() => setActiveTab('enrolled')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'enrolled'
                ? 'bg-white text-blue-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            My Enrollments ({enrolledCourses.length})
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'history'
                ? 'bg-white text-blue-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Payment History
          </button>
        </div>
      </div>

      {/* FILTER BAR (Visible for catalog & enrolled) */}
      {activeTab !== 'history' && (
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            {/* Search Input */}
            <div className="md:col-span-2 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search courses by topic, framework, or instructor..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
              />
            </div>

            {/* Category Filter */}
            <div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full py-2 px-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white font-medium text-slate-700 cursor-pointer"
              >
                <option value="ALL">All Categories</option>
                <option value="Software Engineering">Software Engineering</option>
                <option value="Architecture & DevOps">Architecture &amp; DevOps</option>
                <option value="Artificial Intelligence">Artificial Intelligence</option>
                <option value="Career Development">Career Development</option>
              </select>
            </div>

            {/* Price Type Filter */}
            <div>
              <select
                value={selectedPriceType}
                onChange={(e) => setSelectedPriceType(e.target.value as any)}
                className="w-full py-2 px-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white font-medium text-slate-700 cursor-pointer"
              >
                <option value="all">All Tiers (Free &amp; Paid)</option>
                <option value="free">Free Courses Only</option>
                <option value="paid">Paid Programs Only</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* TAB 1: CATALOG */}
      {activeTab === 'catalog' && (
        <div>
          {isLoading ? (
            <div className="p-12 text-center text-slate-400 text-xs font-medium">
              Loading course catalog...
            </div>
          ) : courses.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
              <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <h3 className="text-sm font-bold text-slate-700">No courses match your filter criteria</h3>
              <p className="text-xs text-slate-400 mt-1">Try resetting the topic or price filter.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {courses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  onEnroll={handleEnrollClick}
                  onContinue={(c) => setSelectedCourseForLesson(c)}
                  onViewDetails={(c) => setSelectedCourseForDetails(c)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MY ENROLLMENTS */}
      {activeTab === 'enrolled' && (
        <div>
          {enrolledCourses.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
              <BookOpen className="w-12 h-12 text-blue-300 mx-auto" />
              <h3 className="text-base font-bold text-slate-900">You have no active enrollments</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Explore the course catalog to enroll in foundational free courses or unlock advanced microservice curriculum.
              </p>
              <button
                onClick={() => setActiveTab('catalog')}
                className="py-2 px-4 rounded-xl bg-blue-700 text-white font-bold text-xs hover:bg-blue-800 transition-colors cursor-pointer"
              >
                Browse Catalog
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {enrolledCourses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  onEnroll={handleEnrollClick}
                  onContinue={(c) => setSelectedCourseForLesson(c)}
                  onViewDetails={(c) => setSelectedCourseForDetails(c)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: PAYMENT HISTORY */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base text-slate-900">Sandbox Payment Ledger</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Audit trail of transactions, gateway callbacks, and enrollment authorizations.
              </p>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              {paymentHistory.length} Recorded Transactions
            </span>
          </div>

          {paymentHistory.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-xs">
              No transactions recorded yet. Initiate a course checkout to simulate payment ledgering.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-bold tracking-wider border-b border-slate-100">
                  <tr>
                    <th className="py-3 px-4">Transaction Ref</th>
                    <th className="py-3 px-4">Course</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Protocol</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {paymentHistory.map((txn, i) => (
                    <tr key={i} className="hover:bg-slate-50/50">
                      <td className="py-3 px-4 font-mono text-[11px] text-blue-900">
                        {txn.transactionRef}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900">
                        {txn.courseId}
                      </td>
                      <td className="py-3 px-4 text-slate-700">
                        ${Number(txn.amount).toFixed(2)} {txn.currency}
                      </td>
                      <td className="py-3 px-4 text-slate-500">
                        {txn.gatewayProvider}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                            txn.status === 'SUCCESS'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : txn.status === 'FAILED'
                              ? 'bg-rose-100 text-rose-800 border border-rose-200'
                              : txn.status === 'PENDING'
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : 'bg-slate-100 text-slate-700 border border-slate-200'
                          }`}
                        >
                          {txn.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-400 text-[11px]">
                        {new Date(txn.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* MODALS */}
      {/* 1. Course Details Modal */}
      <CourseDetailsModal
        course={selectedCourseForDetails}
        isOpen={Boolean(selectedCourseForDetails)}
        onClose={() => setSelectedCourseForDetails(null)}
        onEnroll={handleEnrollClick}
        onContinue={(c) => {
          setSelectedCourseForDetails(null);
          setSelectedCourseForLesson(c);
        }}
      />

      {/* 2. Interactive Lesson Player Modal */}
      <CourseLessonPlayerModal
        course={selectedCourseForLesson}
        isOpen={Boolean(selectedCourseForLesson)}
        onClose={() => setSelectedCourseForLesson(null)}
        onProgressUpdate={handleProgressUpdate}
      />

      {/* 3. Demo Payment Simulation Modal */}
      {courseToPay && checkoutData && (
        <DemoPaymentModal
          course={courseToPay}
          checkoutData={checkoutData}
          isOpen={checkoutModalOpen}
          onClose={() => {
            setCheckoutModalOpen(false);
            setCheckoutData(null);
            setCourseToPay(null);
          }}
          onSimulateOutcome={handleSimulatePaymentOutcome}
          isProcessing={isProcessingPayment}
          lastResult={paymentResult}
        />
      )}
    </div>
  );
};
