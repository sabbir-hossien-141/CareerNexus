import React from 'react';
import {
  LayoutDashboard,
  User,
  FileText,
  Search,
  Bot,
  GraduationCap,
  Briefcase,
  Layers,
  Settings,
  Users,
  Building2,
  FilePlus,
  ShieldCheck,
  TrendingUp,
  Sliders,
  Sparkles,
  Bookmark,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import { useApp, UserRole, StudentMode } from '../context/AppContext';
import { ProfileStrength } from './ProfileStrength';

interface Props {
  activeScreen: string;
  setActiveScreen: (screen: string) => void;
  isOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<Props> = ({
  activeScreen,
  setActiveScreen,
  isOpen,
  onCloseMobile,
}) => {
  const { currentRole, studentMode, setStudentMode, currentUser } = useApp();

  const handleNav = (screen: string) => {
    setActiveScreen(screen);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 z-40 lg:hidden backdrop-blur-xs"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-slate-900 text-slate-200 border-r border-slate-800 flex flex-col justify-between transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex-1 flex flex-col min-h-0 overflow-y-auto">
          {/* Logo & Capstone Brand Header */}
          <div className="h-16 px-5 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-xs">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <span className="font-extrabold text-base tracking-tight text-white block">
                  CareerNexus
                </span>
                <span className="text-[10px] text-slate-400 font-medium block">
                  SE 331 Design Capstone
                </span>
              </div>
            </div>
          </div>

          {/* Role Indicator Banner */}
          <div className="px-5 py-3 bg-slate-950/60 border-b border-slate-800/80 flex items-center justify-between text-xs">
            <span className="text-slate-400 font-medium">Active Workspace</span>
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-500/15 text-blue-400 border border-blue-500/30">
              {currentRole}
            </span>
          </div>

          {/* Student Mode Switcher (Self Development vs Job Seeker) */}
          {currentRole === 'STUDENT' && (
            <div className="p-3 bg-slate-950/40 border-b border-slate-800/80">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2 px-1">
                Student Navigation Mode
              </div>
              <div className="grid grid-cols-2 gap-1 p-1 bg-slate-800/80 rounded-lg">
                <button
                  onClick={() => {
                    setStudentMode('self_development');
                    if (activeScreen.startsWith('ui04') || activeScreen.startsWith('ui05') || activeScreen.startsWith('ui06') || activeScreen.startsWith('ui07')) {
                      setActiveScreen('ui01');
                    }
                  }}
                  className={`py-1.5 px-2 rounded-md text-xs font-semibold transition-all text-center cursor-pointer ${
                    studentMode === 'self_development'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Self Dev
                </button>
                <button
                  onClick={() => {
                    setStudentMode('job_seeker');
                    if (activeScreen === 'ui02' || activeScreen === 'ui03' || activeScreen === 'courses') {
                      setActiveScreen('ui04');
                    }
                  }}
                  className={`py-1.5 px-2 rounded-md text-xs font-semibold transition-all text-center cursor-pointer ${
                    studentMode === 'job_seeker'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Job Seeker
                </button>
              </div>
            </div>
          )}

          {/* Navigation Links By Role */}
          <nav className="p-3 space-y-1 flex-1">
            {/* ================= STUDENT ROLE NAV ================= */}
            {currentRole === 'STUDENT' && (
              <>
                {studentMode === 'self_development' ? (
                  <>
                    <div className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Self Development Workspace
                    </div>

                    <button
                      onClick={() => handleNav('ui01')}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        activeScreen === 'ui01'
                          ? 'bg-blue-600 text-white font-semibold'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <LayoutDashboard className="w-4 h-4 shrink-0" />
                      <span>UI-01 Student Dashboard</span>
                    </button>

                    <button
                      onClick={() => handleNav('ui02')}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        activeScreen === 'ui02'
                          ? 'bg-blue-600 text-white font-semibold'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <User className="w-4 h-4 shrink-0" />
                      <span>UI-02 Self Development</span>
                    </button>

                    <button
                      onClick={() => handleNav('ui03')}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        activeScreen === 'ui03'
                          ? 'bg-blue-600 text-white font-semibold'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <FileText className="w-4 h-4 shrink-0" />
                      <span>UI-03 CV Builder</span>
                    </button>

                    <button
                      onClick={() => handleNav('courses')}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        activeScreen === 'courses'
                          ? 'bg-blue-600 text-white font-semibold'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <GraduationCap className="w-4 h-4 shrink-0" />
                      <span>Learning &amp; Courses</span>
                    </button>
                  </>
                ) : (
                  <>
                    <div className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Job Seeker Workspace
                    </div>

                    <button
                      onClick={() => handleNav('ui04')}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        activeScreen === 'ui04'
                          ? 'bg-blue-600 text-white font-semibold'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <Briefcase className="w-4 h-4 shrink-0" />
                      <span>UI-04 Job Seeker Overview</span>
                    </button>

                    <button
                      onClick={() => handleNav('ui06')}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        activeScreen === 'ui06'
                          ? 'bg-blue-600 text-white font-semibold'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <Search className="w-4 h-4 shrink-0" />
                      <span>UI-06 Search &amp; Filter Jobs</span>
                    </button>

                    <button
                      onClick={() => handleNav('saved_jobs')}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        activeScreen === 'saved_jobs'
                          ? 'bg-blue-600 text-white font-semibold'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <Bookmark className="w-4 h-4 shrink-0" />
                      <span>Saved Bookmarks</span>
                    </button>

                    <button
                      onClick={() => handleNav('ui07')}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        activeScreen === 'ui07'
                          ? 'bg-blue-600 text-white font-semibold'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <Bot className="w-4 h-4 shrink-0" />
                      <span>UI-07 AI Career Assistant</span>
                    </button>
                  </>
                )}
              </>
            )}

            {/* ================= COMPANY ROLE NAV ================= */}
            {currentRole === 'COMPANY' && (
              <>
                <div className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Recruiter Portal
                </div>

                <button
                  onClick={() => handleNav('company_dashboard')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activeScreen === 'company_dashboard'
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4 shrink-0" />
                  <span>Company Dashboard</span>
                </button>

                <button
                  onClick={() => handleNav('company_profile')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activeScreen === 'company_profile'
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Building2 className="w-4 h-4 shrink-0" />
                  <span>Company Profile</span>
                </button>

                <button
                  onClick={() => handleNav('create_job')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activeScreen === 'create_job'
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <FilePlus className="w-4 h-4 shrink-0" />
                  <span>Create Job Vacancy</span>
                </button>

                <button
                  onClick={() => handleNav('manage_jobs')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activeScreen === 'manage_jobs'
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Briefcase className="w-4 h-4 shrink-0" />
                  <span>Manage Job Postings</span>
                </button>

                <button
                  onClick={() => handleNav('applicant_list')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activeScreen === 'applicant_list'
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Users className="w-4 h-4 shrink-0" />
                  <span>Applicant Pipeline</span>
                </button>
              </>
            )}

            {/* ================= ADMIN ROLE NAV ================= */}
            {currentRole === 'ADMIN' && (
              <>
                <div className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Administration Portal
                </div>

                <button
                  onClick={() => handleNav('admin_dashboard')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activeScreen === 'admin_dashboard'
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4 shrink-0" />
                  <span>Admin Dashboard</span>
                </button>

                <button
                  onClick={() => handleNav('user_management')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activeScreen === 'user_management'
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Users className="w-4 h-4 shrink-0" />
                  <span>User Management</span>
                </button>

                <button
                  onClick={() => handleNav('company_management')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activeScreen === 'company_management'
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Building2 className="w-4 h-4 shrink-0" />
                  <span>Company Verification</span>
                </button>

                <button
                  onClick={() => handleNav('job_management')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activeScreen === 'job_management'
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Briefcase className="w-4 h-4 shrink-0" />
                  <span>Job Moderation</span>
                </button>

                <button
                  onClick={() => handleNav('course_management')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activeScreen === 'course_management'
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>Course Management</span>
                </button>

                <button
                  onClick={() => handleNav('content_management')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activeScreen === 'content_management'
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>Content Moderation</span>
                </button>

                <button
                  onClick={() => handleNav('ai_settings')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activeScreen === 'ai_settings'
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Sliders className="w-4 h-4 shrink-0" />
                  <span>AI Configuration</span>
                </button>

                <button
                  onClick={() => handleNav('audit_logs')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activeScreen === 'audit_logs'
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <FileText className="w-4 h-4 shrink-0" />
                  <span>Security Audit Logs</span>
                </button>
              </>
            )}

            {/* ================= OWNER ROLE NAV ================= */}
            {currentRole === 'OWNER' && (
              <>
                <div className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Executive Governance
                </div>

                <button
                  onClick={() => handleNav('owner_dashboard')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activeScreen === 'owner_dashboard'
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <TrendingUp className="w-4 h-4 shrink-0" />
                  <span>Owner Dashboard</span>
                </button>

                <button
                  onClick={() => handleNav('admin_accounts')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activeScreen === 'admin_accounts'
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Users className="w-4 h-4 shrink-0" />
                  <span>Admin Account Control</span>
                </button>

                <button
                  onClick={() => handleNav('platform_reports')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activeScreen === 'platform_reports'
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <FileText className="w-4 h-4 shrink-0" />
                  <span>Platform Reports</span>
                </button>
              </>
            )}
          </nav>

          {/* Student Profile Strength Widget in Left Sidebar */}
          {currentRole === 'STUDENT' && (
            <div className="p-3 mx-3 mb-3">
              <ProfileStrength
                compact
                onNavigateToSection={() => handleNav('ui02')}
              />
            </div>
          )}
        </div>

        {/* User Card in Footer */}
        <div className="p-3.5 border-t border-slate-800 bg-slate-950/70 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            {currentUser.avatar ? (
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-8 h-8 rounded-full object-cover border border-slate-700 shrink-0"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                {currentUser.name.charAt(0)}
              </div>
            )}
            <div className="min-w-0">
              <span className="text-xs font-bold text-white block truncate">
                {currentUser.name}
              </span>
              <span className="text-[10px] text-slate-400 block truncate">
                {currentUser.email}
              </span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
