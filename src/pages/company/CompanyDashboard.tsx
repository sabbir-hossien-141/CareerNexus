import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  Users,
  Clock,
  CheckCircle2,
  Plus,
  ArrowRight,
  TrendingUp,
  Building2,
  Loader2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DashboardCard } from '../../components/DashboardCard';
import { ApplicationStatusBadge } from '../../components/ApplicationStatusBadge';
import { companyService } from '../../services/companyService';

interface Props {
  onNavigate: (screen: string) => void;
}

export const CompanyDashboard: React.FC<Props> = ({ onNavigate }) => {
  const { jobs: contextJobs, applications: contextApps } = useApp();
  const [jobs, setJobs] = useState<any[]>(contextJobs);
  const [applications, setApplications] = useState<any[]>(contextApps);
  const [companyName, setCompanyName] = useState<string>('TechCorp Cloud Solutions');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setIsLoading(true);
        const [profData, jobsData, appsData] = await Promise.allSettled([
          companyService.getProfile(),
          companyService.getJobs(),
          companyService.getApplications(),
        ]);

        if (profData.status === 'fulfilled' && profData.value?.companyName) {
          setCompanyName(profData.value.companyName);
        }
        if (jobsData.status === 'fulfilled' && Array.isArray(jobsData.value)) {
          setJobs(jobsData.value);
        }
        if (appsData.status === 'fulfilled' && Array.isArray(appsData.value)) {
          setApplications(
            appsData.value.map((a: any) => ({
              id: a.id,
              studentName: a.applicantName || 'Alex Morgan',
              studentEmail: a.applicantEmail || 'alex.morgan@university.edu',
              jobTitle: a.job?.title || 'Software Engineer',
              appliedDate: a.createdAt ? a.createdAt.substring(0, 10) : 'Recent',
              matchScore: a.matchScore || 88,
              status: a.status,
            }))
          );
        }
      } catch (err) {
        console.warn('Dashboard data fetch warning:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  const publishedJobs = jobs.filter((j) => j.status === 'PUBLISHED');
  const totalApplicants = applications.length;
  const pendingReview = applications.filter((a) => a.status === 'SUBMITTED' || a.status === 'UNDER_REVIEW');
  const shortlistedOrSelected = applications.filter(
    (a) => a.status === 'SHORTLISTED' || a.status === 'SELECTED'
  );

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-sky-950 rounded-2xl p-6 sm:p-8 text-white border border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5" />
            <span>Enterprise Recruiter Command Center (FR-22, FR-23)</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
            {companyName} Hiring Portal
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
            Manage your open engineering positions, review candidate CV snapshots, and advance applicants through the hiring pipeline.
          </p>
        </div>

        <button
          onClick={() => onNavigate('create_job')}
          className="px-4 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs shadow-md transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Post New Vacancy</span>
        </button>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <DashboardCard
          title="Active Job Postings"
          value={publishedJobs.length}
          subtitle="Accepting submissions"
          icon={Briefcase}
          trend={{ value: `${jobs.length} total vacancies`, isPositive: true }}
          onClick={() => onNavigate('manage_jobs')}
        />
        <DashboardCard
          title="Total Candidates"
          value={totalApplicants}
          subtitle="Across owned postings"
          icon={Users}
          trend={{ value: 'Real-time pipeline', isPositive: true }}
          onClick={() => onNavigate('applicant_list')}
        />
        <DashboardCard
          title="Review Backlog"
          value={pendingReview.length}
          subtitle="Action required"
          icon={Clock}
          onClick={() => onNavigate('applicant_list')}
        />
        <DashboardCard
          title="Shortlisted / Offer"
          value={shortlistedOrSelected.length}
          subtitle="Advanced pipeline"
          icon={CheckCircle2}
          onClick={() => onNavigate('applicant_list')}
        />
      </div>

      {/* Recent Applicants Review Queue */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Recent Candidate Submissions</h3>
            <p className="text-xs text-slate-500">Applicant CV snapshots ready for recruiter evaluation</p>
          </div>
          <button
            onClick={() => onNavigate('applicant_list')}
            className="text-xs font-semibold text-blue-700 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
          >
            <span>View all applicants</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {isLoading ? (
          <div className="p-8 text-center text-slate-500 text-xs flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
            <span>Loading recent submissions...</span>
          </div>
        ) : applications.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-xs">
            No applicants yet for current positions.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Applicant Name</th>
                  <th className="px-5 py-3">Applied Position</th>
                  <th className="px-5 py-3">Submission Date</th>
                  <th className="px-5 py-3">Match Score</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.slice(0, 5).map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-3.5">
                      <span className="font-bold text-slate-900 block">{app.studentName}</span>
                      <span className="text-slate-500 text-[11px] block">{app.studentEmail}</span>
                    </td>
                    <td className="px-5 py-3.5 font-medium text-slate-800">{app.jobTitle}</td>
                    <td className="px-5 py-3.5">{app.appliedDate}</td>
                    <td className="px-5 py-3.5 font-bold text-blue-700">{app.matchScore}%</td>
                    <td className="px-5 py-3.5">
                      <ApplicationStatusBadge status={app.status} size="sm" />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => onNavigate('applicant_list')}
                        className="px-3 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
