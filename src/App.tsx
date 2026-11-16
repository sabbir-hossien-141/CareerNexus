import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { JobApplyModal } from './pages/student/JobApplyModal';

// Student Screens (UI-01 to UI-07)
import { StudentDashboard } from './pages/student/StudentDashboard';
import { SelfDevelopmentOverview } from './pages/student/SelfDevelopmentOverview';
import { CVBuilder } from './pages/student/CVBuilder';
import { JobSeekerOverview } from './pages/student/JobSeekerOverview';
import { JobSearch } from './pages/student/JobSearch';
import { AICareerBot } from './pages/student/AICareerBot';
import { CourseLearning } from './pages/student/CourseLearning';

// Company Screens
import { CompanyDashboard } from './pages/company/CompanyDashboard';
import { CompanyProfile } from './pages/company/CompanyProfile';
import { CreateJob } from './pages/company/CreateJob';
import { ManageJobs } from './pages/company/ManageJobs';
import { ApplicantList } from './pages/company/ApplicantList';

// Admin Screens
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { UserManagement } from './pages/admin/UserManagement';
import { CompanyManagement } from './pages/admin/CompanyManagement';
import { JobManagement } from './pages/admin/JobManagement';
import { CourseManagement } from './pages/admin/CourseManagement';
import { ContentManagement } from './pages/admin/ContentManagement';
import { AISettings } from './pages/admin/AISettings';
import { AuditLogs } from './pages/admin/AuditLogs';

// Owner Screens
import { OwnerDashboard } from './pages/owner/OwnerDashboard';
import { AdminAccountManagement } from './pages/owner/AdminAccountManagement';
import { PlatformReports } from './pages/owner/PlatformReports';

// Auth Screens
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { JobItem } from './data/mockData';
import { authService } from './services/authService';
import { ErrorBoundary } from './components/ErrorBoundary';

function MainAppContent() {
  const { currentRole, studentMode } = useApp();

  const [activeScreen, setActiveScreen] = useState<string>('ui01');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);
  const [selectedJobToApply, setSelectedJobToApply] = useState<JobItem | null>(null);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState<boolean>(false);
  const [authView, setAuthView] = useState<'none' | 'login' | 'register'>('none');

  // Synchronize default screen when switching user role
  useEffect(() => {
    if (currentRole === 'STUDENT') {
      setActiveScreen((prev) =>
        ['ui01', 'ui02', 'ui03', 'ui04', 'ui06', 'ui07', 'courses', 'saved_jobs'].includes(prev) ? prev : 'ui01'
      );
    } else if (currentRole === 'COMPANY') {
      setActiveScreen((prev) =>
        ['company_dashboard', 'company_profile', 'create_job', 'manage_jobs', 'applicant_list'].includes(prev)
          ? prev
          : 'company_dashboard'
      );
    } else if (currentRole === 'ADMIN') {
      setActiveScreen((prev) =>
        [
          'admin_dashboard',
          'user_management',
          'company_management',
          'job_management',
          'course_management',
          'content_management',
          'ai_settings',
          'audit_logs',
        ].includes(prev)
          ? prev
          : 'admin_dashboard'
      );
    } else if (currentRole === 'OWNER') {
      setActiveScreen((prev) =>
        ['owner_dashboard', 'admin_accounts', 'platform_reports'].includes(prev) ? prev : 'owner_dashboard'
      );
    }
  }, [currentRole]);

  // Handle switching screen based on active role
  const handleApplyJob = (job: JobItem) => {
    setSelectedJobToApply(job);
    setIsApplyModalOpen(true);
  };

  // Get human-readable title for current active screen
  const getScreenTitle = () => {
    switch (activeScreen) {
      case 'ui01':
        return 'UI-01 Student Dashboard';
      case 'ui02':
        return 'UI-02 Self Development Overview';
      case 'ui03':
        return 'UI-03 CV Builder';
      case 'ui04':
        return 'UI-04 Job Seeker Overview';
      case 'ui06':
        return 'UI-06 Search Job Vacancies';
      case 'ui07':
        return 'UI-07 AI Career Assistant';
      case 'courses':
        return 'Curriculum & Learning Catalog';
      case 'saved_jobs':
        return 'Saved Job Bookmarks';
      case 'company_dashboard':
        return 'Company Recruiter Dashboard';
      case 'company_profile':
        return 'Company Profile';
      case 'create_job':
        return 'Post New Job Vacancy';
      case 'manage_jobs':
        return 'Manage Job Postings';
      case 'applicant_list':
        return 'Candidate Pipeline & Reviews';
      case 'admin_dashboard':
        return 'Platform Administration Hub';
      case 'user_management':
        return 'User Account Moderation';
      case 'company_management':
        return 'Company & Partner Verification';
      case 'job_management':
        return 'Platform Job Vacancy Moderation';
      case 'course_management':
        return 'Curriculum & Course Management';
      case 'content_management':
        return 'Content Moderation & Flags';
      case 'ai_settings':
        return 'AI Service Configuration';
      case 'audit_logs':
        return 'Administrative Security Audit Records';
      case 'owner_dashboard':
        return 'Platform Chancellor Dashboard';
      case 'admin_accounts':
        return 'Admin Account Control';
      case 'platform_reports':
        return 'Institutional Platform Reports';
      default:
        return 'CareerNexus';
    }
  };

  // Handle Auth pages
  if (authView === 'login') {
    return (
      <LoginPage
        onSuccessLogin={() => setAuthView('none')}
        onNavigateToRegister={() => setAuthView('register')}
      />
    );
  }

  if (authView === 'register') {
    return (
      <RegisterPage
        onSuccessRegister={() => setAuthView('none')}
        onNavigateToLogin={() => setAuthView('login')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex font-sans antialiased">
      {/* Persistent Left Sidebar */}
      <Sidebar
        activeScreen={activeScreen}
        setActiveScreen={setActiveScreen}
        isOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Navbar */}
        <Navbar
          onToggleMobileSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          activeScreenTitle={getScreenTitle()}
          onOpenAuth={(view) => setAuthView(view)}
          onSignOut={async () => {
            await authService.logout().catch(() => {});
            setAuthView('login');
          }}
        />

        {/* Dynamic Main Body Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {/* ================= STUDENT ROLE VIEWS ================= */}
          {currentRole === 'STUDENT' && (
            <>
              {activeScreen === 'ui01' && (
                <StudentDashboard
                  onNavigate={setActiveScreen}
                  onApplyJob={handleApplyJob}
                />
              )}
              {activeScreen === 'ui02' && <SelfDevelopmentOverview />}
              {activeScreen === 'ui03' && <CVBuilder />}
              {activeScreen === 'ui04' && (
                <JobSeekerOverview
                  onNavigate={setActiveScreen}
                  onApplyJob={handleApplyJob}
                />
              )}
              {activeScreen === 'ui06' && <JobSearch onApplyJob={handleApplyJob} />}
              {activeScreen === 'ui07' && <AICareerBot onNavigate={setActiveScreen} />}
              {activeScreen === 'courses' && <CourseLearning />}
              {activeScreen === 'saved_jobs' && (
                <JobSeekerOverview
                  onNavigate={setActiveScreen}
                  onApplyJob={handleApplyJob}
                />
              )}
            </>
          )}

          {/* ================= COMPANY ROLE VIEWS ================= */}
          {currentRole === 'COMPANY' && (
            <>
              {activeScreen === 'company_dashboard' && (
                <CompanyDashboard onNavigate={setActiveScreen} />
              )}
              {activeScreen === 'company_profile' && <CompanyProfile />}
              {activeScreen === 'create_job' && <CreateJob onNavigate={setActiveScreen} />}
              {activeScreen === 'manage_jobs' && <ManageJobs onNavigate={setActiveScreen} />}
              {activeScreen === 'applicant_list' && <ApplicantList />}
              {/* Fallback to dashboard if screen is outside company role */}
              {!activeScreen.startsWith('company') &&
                activeScreen !== 'create_job' &&
                activeScreen !== 'manage_jobs' &&
                activeScreen !== 'applicant_list' && (
                  <CompanyDashboard onNavigate={setActiveScreen} />
                )}
            </>
          )}

          {/* ================= ADMIN ROLE VIEWS ================= */}
          {currentRole === 'ADMIN' && (
            <>
              {activeScreen === 'admin_dashboard' && <AdminDashboard onNavigate={setActiveScreen} />}
              {activeScreen === 'user_management' && <UserManagement />}
              {activeScreen === 'company_management' && <CompanyManagement />}
              {activeScreen === 'job_management' && <JobManagement />}
              {activeScreen === 'course_management' && <CourseManagement />}
              {activeScreen === 'content_management' && <ContentManagement />}
              {activeScreen === 'ai_settings' && <AISettings />}
              {activeScreen === 'audit_logs' && <AuditLogs />}
              {!activeScreen.startsWith('admin') &&
                activeScreen !== 'user_management' &&
                activeScreen !== 'company_management' &&
                activeScreen !== 'job_management' &&
                activeScreen !== 'course_management' &&
                activeScreen !== 'content_management' &&
                activeScreen !== 'ai_settings' &&
                activeScreen !== 'audit_logs' && (
                  <AdminDashboard onNavigate={setActiveScreen} />
                )}
            </>
          )}

          {/* ================= OWNER ROLE VIEWS ================= */}
          {currentRole === 'OWNER' && (
            <>
              {activeScreen === 'owner_dashboard' && <OwnerDashboard onNavigate={setActiveScreen} />}
              {activeScreen === 'admin_accounts' && <AdminAccountManagement />}
              {activeScreen === 'platform_reports' && <PlatformReports />}
              {!activeScreen.startsWith('owner') &&
                activeScreen !== 'admin_accounts' &&
                activeScreen !== 'platform_reports' && (
                  <OwnerDashboard onNavigate={setActiveScreen} />
                )}
            </>
          )}
        </main>
      </div>

      {/* Global UI-05 Job Apply Modal */}
      {selectedJobToApply && (
        <JobApplyModal
          job={selectedJobToApply}
          isOpen={isApplyModalOpen}
          onClose={() => {
            setIsApplyModalOpen(false);
            setSelectedJobToApply(null);
          }}
          onSuccessSubmit={() => {
            setActiveScreen('ui04');
          }}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <MainAppContent />
      </AppProvider>
    </ErrorBoundary>
  );
}
