import React, { useState } from 'react';
import {
  Menu,
  Bell,
  Sparkles,
  ChevronDown,
  User,
  Shield,
  Briefcase,
  Crown,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import { useApp, UserRole } from '../context/AppContext';

interface Props {
  onToggleMobileSidebar: () => void;
  activeScreenTitle: string;
  onOpenAuth?: (view: 'login' | 'register') => void;
  onSignOut?: () => void;
}

export const Navbar: React.FC<Props> = ({
  onToggleMobileSidebar,
  activeScreenTitle,
  onOpenAuth,
  onSignOut,
}) => {
  const { currentRole, switchRole, currentUser, studentMode, setStudentMode } = useApp();
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const rolesList: { id: UserRole; label: string; icon: any; color: string; desc: string }[] = [
    {
      id: 'STUDENT',
      label: 'Job Seeker / Student',
      icon: User,
      color: 'text-blue-600',
      desc: 'Self Development & Job Seeker Workspaces',
    },
    {
      id: 'COMPANY',
      label: 'Company / Recruiter',
      icon: Briefcase,
      color: 'text-sky-600',
      desc: 'Job vacancy publishing & applicant pipeline',
    },
    {
      id: 'ADMIN',
      label: 'Platform Administrator',
      icon: Shield,
      color: 'text-purple-600',
      desc: 'User moderation, course catalogs, audit logs',
    },
    {
      id: 'OWNER',
      label: 'Platform Owner',
      icon: Crown,
      color: 'text-amber-600',
      desc: 'Executive analytics & admin permissions',
    },
  ];

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 h-16 flex items-center px-3 sm:px-6 lg:px-8 shadow-2xs">
      <div className="flex-1 flex items-center justify-between gap-2 min-w-0">
        {/* Left: Mobile hamburger & breadcrumbs */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            onClick={onToggleMobileSidebar}
            aria-label="Toggle Sidebar"
            className="lg:hidden p-1.5 sm:p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
            title="Toggle Sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2 text-xs text-slate-400 min-w-0">
              <span className="hidden sm:inline font-medium text-slate-600 shrink-0">CareerNexus</span>
              <span className="hidden sm:inline shrink-0">/</span>
              <span className="font-semibold text-slate-900 truncate max-w-[130px] sm:max-w-none">
                {activeScreenTitle}
              </span>
            </div>
            {currentRole === 'STUDENT' && (
              <div className="flex items-center gap-1.5 mt-0.5 truncate">
                <span className="text-[10px] sm:text-[11px] text-slate-500">Mode:</span>
                <span className="text-[10px] sm:text-[11px] font-bold text-blue-700 capitalize truncate">
                  {studentMode.replace('_', ' ')}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Quick Role Switcher Toolbar & Profile Controls */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* Persona Quick Switcher (Mandatory for university grading & capstone inspection) */}
          <div className="relative">
            <button
              onClick={() => setRoleMenuOpen(!roleMenuOpen)}
              className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200/80 border border-slate-200 text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
            >
              <span className="text-slate-500 font-normal hidden sm:inline">Role:</span>
              <span className="font-bold text-blue-700">{currentRole}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {roleMenuOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-xl bg-white border border-slate-200 shadow-xl py-2 z-50">
                <div className="px-3 py-1.5 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Switch Active Capstone Persona
                </div>
                <div className="p-1 space-y-0.5">
                  {rolesList.map((r) => {
                    const Icon = r.icon;
                    const isActive = currentRole === r.id;
                    return (
                      <button
                        key={r.id}
                        onClick={() => {
                          switchRole(r.id);
                          setRoleMenuOpen(false);
                        }}
                        className={`w-full flex items-start gap-2.5 px-3 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                          isActive ? 'bg-blue-50 border border-blue-100' : 'hover:bg-slate-50'
                        }`}
                      >
                        <Icon className={`w-4 h-4 mt-0.5 ${r.color}`} />
                        <div>
                          <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                            <span>{r.label}</span>
                            {isActive && (
                              <span className="text-[9px] font-extrabold uppercase px-1 py-0.2 rounded bg-blue-600 text-white">
                                Active
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-500 leading-tight mt-0.5">
                            {r.desc}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Notifications Button */}
          <div className="relative">
            <button
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors relative cursor-pointer"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-600" />
            </button>

            {notificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl bg-white border border-slate-200 shadow-xl py-2 z-50">
                <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">Notifications</span>
                  <span className="text-[10px] font-medium text-blue-600">3 new</span>
                </div>
                <div className="divide-y divide-slate-100 text-xs">
                  <div className="p-3 hover:bg-slate-50 transition-colors">
                    <p className="font-semibold text-slate-800">Application Shortlisted! 🎉</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      TechCorp Solutions shortlisted your application for Associate Full-Stack Engineer.
                    </p>
                    <span className="text-[10px] text-slate-400 mt-1 block">1 hour ago</span>
                  </div>
                  <div className="p-3 hover:bg-slate-50 transition-colors">
                    <p className="font-semibold text-slate-800">New Job Match (94% Compatibility)</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Frontend Developer role at Fintech Vanguard aligns with your React skills.
                    </p>
                    <span className="text-[10px] text-slate-400 mt-1 block">Yesterday</span>
                  </div>
                  <div className="p-3 hover:bg-slate-50 transition-colors">
                    <p className="font-semibold text-slate-800">Course Progress Milestone</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      You reached 75% in Full-Stack Development with React &amp; Node.js.
                    </p>
                    <span className="text-[10px] text-slate-400 mt-1 block">2 days ago</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Profile Avatar & Auth Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 pl-1.5 sm:pl-2 border-l border-slate-200">
            {currentUser.avatar ? (
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover border border-slate-300 shrink-0"
              />
            ) : (
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                {currentUser.name.charAt(0)}
              </div>
            )}
            <div className="hidden md:block text-left">
              <span className="text-xs font-bold text-slate-900 block leading-tight">
                {currentUser.name}
              </span>
              <span className="text-[10px] text-slate-500 block leading-tight">
                {currentRole}
              </span>
            </div>
            {(onOpenAuth || onSignOut) && (
              <button
                type="button"
                onClick={() => (onSignOut ? onSignOut() : onOpenAuth?.('login'))}
                aria-label="Sign out or switch account"
                title="Sign In / Switch Account"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
