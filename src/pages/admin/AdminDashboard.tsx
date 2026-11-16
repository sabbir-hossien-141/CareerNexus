import React, { useState, useEffect } from 'react';
import {
  Users,
  Briefcase,
  GraduationCap,
  Building2,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Activity,
  Sliders,
  FileText,
  Clock,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DashboardCard } from '../../components/DashboardCard';
import { adminService } from '../../services/adminService';

interface Props {
  onNavigate: (screen: string) => void;
}

export const AdminDashboard: React.FC<Props> = ({ onNavigate }) => {
  const { users, jobs, courses, applications } = useApp();
  const [companyCount, setCompanyCount] = useState<number>(3);
  const [auditCount, setAuditCount] = useState<number>(10);

  useEffect(() => {
    adminService.getCompanies().then((c) => setCompanyCount(c.length)).catch(() => {});
    adminService.getAuditLogs().then((l) => setAuditCount(l.length)).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      {/* Admin Hero Header */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 rounded-2xl p-6 sm:p-8 text-white border border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">
            FR-25 University Institutional Administration
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
            Platform Administration Hub
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
            Monitor institutional platform health, enforce academic integrity, audit security logs, and moderate employer partnerships.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onNavigate('audit_logs')}
            className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Clock className="w-4 h-4 text-indigo-400" />
            <span>Audit Trail</span>
          </button>
          <button
            onClick={() => onNavigate('user_management')}
            className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Users className="w-4 h-4" />
            <span>Manage Users</span>
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <DashboardCard
          title="Total Registered Users"
          value={users.length || 7}
          subtitle="Students, Recruiter Accounts"
          icon={Users}
          trend={{ value: '+14% this term', isPositive: true }}
          onClick={() => onNavigate('user_management')}
        />
        <DashboardCard
          title="Enterprise Partners"
          value={companyCount}
          subtitle="Verified Employers"
          icon={Building2}
          onClick={() => onNavigate('company_management')}
        />
        <DashboardCard
          title="Platform Vacancies"
          value={jobs.length || 6}
          subtitle="Published employer roles"
          icon={Briefcase}
          onClick={() => onNavigate('job_management')}
        />
        <DashboardCard
          title="Audit Log Records"
          value={auditCount}
          subtitle="Immutable security trail"
          icon={ShieldCheck}
          onClick={() => onNavigate('audit_logs')}
        />
      </div>

      {/* Quick Governance Links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          onClick={() => onNavigate('company_management')}
          className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-indigo-300 cursor-pointer transition-all space-y-2 group"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
          </div>
          <h3 className="font-bold text-slate-900 text-sm group-hover:text-indigo-700 transition-colors">
            Employer &amp; Partner Verification
          </h3>
          <p className="text-xs text-slate-500">
            Verify enterprise company credentials, examine business filings, and issue verified partner badges.
          </p>
        </div>

        <div
          onClick={() => onNavigate('job_management')}
          className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-indigo-300 cursor-pointer transition-all space-y-2 group"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <Briefcase className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
          </div>
          <h3 className="font-bold text-slate-900 text-sm group-hover:text-indigo-700 transition-colors">
            Job Vacancy Moderation
          </h3>
          <p className="text-xs text-slate-500">
            Audit employer job listings across campus, force close expired postings, and take down policy violations.
          </p>
        </div>

        <div
          onClick={() => onNavigate('audit_logs')}
          className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-indigo-300 cursor-pointer transition-all space-y-2 group"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
          </div>
          <h3 className="font-bold text-slate-900 text-sm group-hover:text-indigo-700 transition-colors">
            Security &amp; Audit Trail
          </h3>
          <p className="text-xs text-slate-500">
            Inspect immutable chronological audit records for sensitive administrative operations with redacted secrets.
          </p>
        </div>

        <div
          onClick={() => onNavigate('course_management')}
          className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-indigo-300 cursor-pointer transition-all space-y-2 group"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
          </div>
          <h3 className="font-bold text-slate-900 text-sm group-hover:text-indigo-700 transition-colors">
            Curriculum &amp; Course Catalog
          </h3>
          <p className="text-xs text-slate-500">
            Publish university modules, configure pricing, and audit student lesson completion percentages.
          </p>
        </div>

        <div
          onClick={() => onNavigate('content_management')}
          className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-indigo-300 cursor-pointer transition-all space-y-2 group"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
          </div>
          <h3 className="font-bold text-slate-900 text-sm group-hover:text-indigo-700 transition-colors">
            Content &amp; Announcements
          </h3>
          <p className="text-xs text-slate-500">
            Configure broadcast announcements, schedule maintenance windows, and manage legal terms.
          </p>
        </div>

        <div
          onClick={() => onNavigate('ai_settings')}
          className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-indigo-300 cursor-pointer transition-all space-y-2 group"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <Sliders className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
          </div>
          <h3 className="font-bold text-slate-900 text-sm group-hover:text-indigo-700 transition-colors">
            AI Service &amp; Model Governance
          </h3>
          <p className="text-xs text-slate-500">
            Calibrate Google Gemini model thresholds, demo engine fallbacks, and prompt ethical directives.
          </p>
        </div>
      </div>
    </div>
  );
};
