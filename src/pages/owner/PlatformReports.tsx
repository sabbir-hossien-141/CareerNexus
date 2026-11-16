import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  TrendingUp,
  DollarSign,
  Users,
  CheckCircle2,
  Building2,
  Briefcase,
  GraduationCap,
  RefreshCw,
  AlertCircle,
  CreditCard,
  ShieldCheck,
} from 'lucide-react';
import { ownerService, PaymentReportDto } from '../../services/ownerService';

export const PlatformReports: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'PAYMENTS' | 'USERS' | 'COMPANIES' | 'JOBS' | 'COURSES'>('PAYMENTS');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [paymentReport, setPaymentReport] = useState<PaymentReportDto | null>(null);
  const [userReport, setUserReport] = useState<any>(null);
  const [companyReport, setCompanyReport] = useState<any>(null);
  const [jobReport, setJobReport] = useState<any>(null);
  const [courseReport, setCourseReport] = useState<any>(null);

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError(null);
      const [payments, users, companies, jobs, courses] = await Promise.all([
        ownerService.getPaymentReport(),
        ownerService.getUserReport(),
        ownerService.getCompanyReport(),
        ownerService.getJobReport(),
        ownerService.getCourseReport(),
      ]);
      setPaymentReport(payments);
      setUserReport(users);
      setCompanyReport(companies);
      setJobReport(jobs);
      setCourseReport(courses);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to generate institutional reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleExportSummary = () => {
    const reportData = {
      timestamp: new Date().toISOString(),
      activeTab,
      paymentSummary: paymentReport,
      userSummary: userReport,
      companySummary: companyReport,
      jobSummary: jobReport,
      courseSummary: courseReport,
    };
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CareerNexus_Governance_Report_${activeTab}_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-amber-600 uppercase tracking-wider">
              FR-25 Executive Platform Reports
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-1">
            Institutional Oversight &amp; Compliance Reports
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Generate, audit, and export real-time statements across platform financials, student adoption, employer postings, and curriculum metrics.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={fetchReports}
            disabled={loading}
            className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Regenerate Reports</span>
          </button>
          <button
            onClick={handleExportSummary}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-amber-600 hover:bg-amber-500 text-white shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Statement</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('PAYMENTS')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'PAYMENTS'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <DollarSign className="w-4 h-4" />
          <span>Tuition &amp; NexusPay</span>
        </button>

        <button
          onClick={() => setActiveTab('USERS')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'USERS'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>User Accounts</span>
        </button>

        <button
          onClick={() => setActiveTab('COMPANIES')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'COMPANIES'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Employer Network</span>
        </button>

        <button
          onClick={() => setActiveTab('JOBS')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'JOBS'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          <span>Job Vacancies</span>
        </button>

        <button
          onClick={() => setActiveTab('COURSES')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'COURSES'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Course Offerings</span>
        </button>
      </div>

      {/* Tab 1: Payments Report */}
      {activeTab === 'PAYMENTS' && paymentReport && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Gross Volume</span>
              <div className="text-xl font-black text-slate-900 mt-1">
                ${paymentReport.totalSettledVolumeUSD.toLocaleString()}
              </div>
              <span className="text-[11px] text-emerald-600 font-semibold">100% Settled</span>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Settled Transactions</span>
              <div className="text-xl font-black text-slate-900 mt-1">
                {paymentReport.settledTransactionsCount}
              </div>
              <span className="text-[11px] text-slate-500">{paymentReport.failedTransactionsCount} Failed</span>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Gateway Health</span>
              <div className="text-xl font-black text-emerald-600 mt-1">
                {paymentReport.gatewayHealth}
              </div>
              <span className="text-[11px] text-slate-500">NexusPay Sandbox</span>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Net Revenue</span>
              <div className="text-xl font-black text-indigo-700 mt-1">
                ${paymentReport.netPlatformRevenueUSD.toLocaleString()}
              </div>
              <span className="text-[11px] text-slate-500">{paymentReport.platformFeeTakeRatePercent}% Platform Fee</span>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-xs sm:text-sm">Settled Transaction Ledger</h3>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
                NFR-05 Zero Raw Card Storage Verified
              </span>
            </div>
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Transaction Reference</th>
                  <th className="px-5 py-3">Student Buyer</th>
                  <th className="px-5 py-3">Course / Item</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3 text-right">Settlement Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                {paymentReport.recentTransactions.map((tx: any) => (
                  <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-3.5 font-bold text-slate-900">{tx.id}</td>
                    <td className="px-5 py-3.5 font-sans">{tx.userEmail}</td>
                    <td className="px-5 py-3.5 font-sans font-medium text-slate-800">{tx.courseTitle}</td>
                    <td className="px-5 py-3.5 text-emerald-700 font-bold">${tx.amount.toFixed(2)}</td>
                    <td className="px-5 py-3.5 text-right font-sans">
                      <span className="inline-flex px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: User Report */}
      {activeTab === 'USERS' && userReport && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">User Account Distribution</h3>
            <span className="text-xs text-slate-500">Total Accounts: {userReport.totalUsers}</span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
            <div className="p-4 rounded-lg bg-blue-50 border border-blue-100 text-center">
              <span className="text-xs text-blue-700 font-semibold block">Students</span>
              <span className="text-2xl font-black text-blue-950 block mt-1">
                {userReport.roleBreakdown?.STUDENT || 0}
              </span>
            </div>
            <div className="p-4 rounded-lg bg-purple-50 border border-purple-100 text-center">
              <span className="text-xs text-purple-700 font-semibold block">Company Recruiters</span>
              <span className="text-2xl font-black text-purple-950 block mt-1">
                {userReport.roleBreakdown?.COMPANY || 0}
              </span>
            </div>
            <div className="p-4 rounded-lg bg-indigo-50 border border-indigo-100 text-center">
              <span className="text-xs text-indigo-700 font-semibold block">Administrators</span>
              <span className="text-2xl font-black text-indigo-950 block mt-1">
                {userReport.roleBreakdown?.ADMIN || 0}
              </span>
            </div>
            <div className="p-4 rounded-lg bg-amber-50 border border-amber-100 text-center">
              <span className="text-xs text-amber-700 font-semibold block">Platform Owners</span>
              <span className="text-2xl font-black text-amber-950 block mt-1">
                {userReport.roleBreakdown?.OWNER || 0}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Company Report */}
      {activeTab === 'COMPANIES' && companyReport && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">Enterprise Partner Network</h3>
            <span className="text-xs text-slate-500">Registered: {companyReport.totalCompanies}</span>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-100">
              <span className="text-xs text-emerald-800 font-semibold block">Verified Partners</span>
              <span className="text-2xl font-black text-emerald-950 block mt-1">
                {companyReport.verifiedCount || 0}
              </span>
              <span className="text-[11px] text-emerald-700 mt-1 block">Full campus recruitment access</span>
            </div>
            <div className="p-4 rounded-lg bg-amber-50 border border-amber-100">
              <span className="text-xs text-amber-800 font-semibold block">Pending Audit</span>
              <span className="text-2xl font-black text-amber-950 block mt-1">
                {companyReport.unverifiedCount || 0}
              </span>
              <span className="text-[11px] text-amber-700 mt-1 block">Awaiting administrator verification</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Jobs Report */}
      {activeTab === 'JOBS' && jobReport && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">Campus Job Market Telemetry</h3>
            <span className="text-xs text-slate-500">Total Posted: {jobReport.totalJobs}</span>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-100 text-center">
              <span className="text-xs text-emerald-800 font-semibold block">Active &amp; Published</span>
              <span className="text-2xl font-black text-emerald-950 block mt-1">
                {jobReport.activeJobs || 0}
              </span>
            </div>
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-center">
              <span className="text-xs text-slate-600 font-semibold block">Closed Postings</span>
              <span className="text-2xl font-black text-slate-900 block mt-1">
                {jobReport.closedJobs || 0}
              </span>
            </div>
            <div className="p-4 rounded-lg bg-blue-50 border border-blue-100 text-center">
              <span className="text-xs text-blue-800 font-semibold block">Candidate Submissions</span>
              <span className="text-2xl font-black text-blue-950 block mt-1">
                {jobReport.totalApplications || 0}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Course Report */}
      {activeTab === 'COURSES' && courseReport && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">Academic Curriculum Catalog</h3>
            <span className="text-xs text-slate-500">Offerings: {courseReport.totalCourses}</span>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-lg bg-indigo-50 border border-indigo-100">
              <span className="text-xs text-indigo-800 font-semibold block">Tuition Paid Offerings</span>
              <span className="text-2xl font-black text-indigo-950 block mt-1">
                {courseReport.paidCoursesCount || 0}
              </span>
            </div>
            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-100">
              <span className="text-xs text-emerald-800 font-semibold block">Free Student Modules</span>
              <span className="text-2xl font-black text-emerald-950 block mt-1">
                {courseReport.freeCoursesCount || 0}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
