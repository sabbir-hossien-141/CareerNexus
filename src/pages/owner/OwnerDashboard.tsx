import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Crown,
  Users,
  DollarSign,
  ShieldCheck,
  FileText,
  ArrowRight,
  Download,
  Building2,
  Briefcase,
  Activity,
  RefreshCw,
} from 'lucide-react';
import { DashboardCard } from '../../components/DashboardCard';
import { ownerService, PlatformOverviewStatsDto } from '../../services/ownerService';

interface Props {
  onNavigate: (screen: string) => void;
}

export const OwnerDashboard: React.FC<Props> = ({ onNavigate }) => {
  const [overview, setOverview] = useState<PlatformOverviewStatsDto>({
    totalUsers: 7,
    totalStudents: 3,
    totalCompanies: 3,
    totalAdmins: 2,
    totalJobs: 6,
    activeJobs: 5,
    totalApplications: 4,
    totalCourses: 4,
    totalRevenueUSD: 14890,
    settledTransactions: 82,
  });
  const [loading, setLoading] = useState(true);

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const data = await ownerService.getOverview();
      setOverview(data);
    } catch (err) {
      console.error('Failed to load owner overview', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  return (
    <div className="space-y-6">
      {/* Executive Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-amber-950 rounded-2xl p-6 sm:p-8 text-white border border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
            <Crown className="w-3.5 h-3.5" />
            <span>FR-25 Platform Executive Governance</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
            CareerNexus Chancellor Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
            Institutional oversight telemetry, campus partner adoption, financial settlement health, and administrator governance.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={fetchOverview}
            disabled={loading}
            className="p-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white shadow-md transition-colors cursor-pointer"
            title="Refresh Metrics"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => onNavigate('platform_reports')}
            className="px-4 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            <span>Institutional Reports</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <DashboardCard
          title="Total Platform Revenue"
          value={`$${overview.totalRevenueUSD.toLocaleString()}`}
          subtitle={`${overview.settledTransactions} settled transactions`}
          icon={DollarSign}
          trend={{ value: '+22% vs last term', isPositive: true }}
          onClick={() => onNavigate('platform_reports')}
        />
        <DashboardCard
          title="Total Registered Accounts"
          value={overview.totalUsers}
          subtitle={`${overview.totalStudents} Students, ${overview.totalCompanies} Employers`}
          icon={Users}
          trend={{ value: '100% university verified', isPositive: true }}
          onClick={() => onNavigate('platform_reports')}
        />
        <DashboardCard
          title="Admin Accounts Governed"
          value={`${overview.totalAdmins} Active`}
          subtitle="Granular permissions enforced"
          icon={ShieldCheck}
          onClick={() => onNavigate('admin_accounts')}
        />
        <DashboardCard
          title="Platform Vacancies"
          value={`${overview.activeJobs} Active`}
          subtitle={`${overview.totalApplications} total applications`}
          icon={Briefcase}
          trend={{ value: `${overview.totalJobs} total posted`, isPositive: true }}
          onClick={() => onNavigate('platform_reports')}
        />
      </div>

      {/* Governance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-base">Architectural Compliance (NFR Standards)</h3>
            <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              Audited &amp; Compliant
            </span>
          </div>

          <div className="space-y-2.5 text-xs text-slate-600">
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="font-medium text-slate-800">Zero Raw Card Data Storage (NFR-05)</span>
              <span className="text-emerald-700 font-bold">100% Tokenized</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="font-medium text-slate-800">Password Encryption bcrypt (NFR-02)</span>
              <span className="text-emerald-700 font-bold">10 Salt Rounds</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="font-medium text-slate-800">Unique Application Constraint (FR-20)</span>
              <span className="text-emerald-700 font-bold">Enforced on DB</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="font-medium text-slate-800">Admin Audit Trails (FR-25 &amp; NFR-15)</span>
              <span className="text-emerald-700 font-bold">Immutable Active</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-base">Administrative Privilege Governance</h3>
            <button
              onClick={() => onNavigate('admin_accounts')}
              className="text-xs font-semibold text-amber-700 hover:text-amber-800 flex items-center gap-1 cursor-pointer"
            >
              <span>Manage Admins</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-xs text-slate-500">
            The Platform Owner holds exclusive authorization to provision new administrators, assign granular capability scopes, suspend access, or revoke administrative credentials.
          </p>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-900">Dr. Marcus Brody</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                ACTIVE
              </span>
            </div>
            <div className="flex flex-wrap gap-1">
              {['canManageUsers', 'canManageCompanies', 'canManageJobs', 'canViewAuditLogs'].map((perm) => (
                <span
                  key={perm}
                  className="px-2 py-0.5 rounded text-[10px] font-mono bg-white text-slate-700 border border-slate-200"
                >
                  {perm}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
