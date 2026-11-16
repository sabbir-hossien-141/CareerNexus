import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  Search,
  CheckCircle2,
  Clock,
  Bookmark,
  Sparkles,
  ArrowRight,
  Eye,
  FileText,
  AlertCircle,
  RefreshCw,
  Building2,
  MapPin,
  Calendar,
  History,
  X,
  ChevronRight,
  ShieldCheck,
  Check,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ApplicationStatusBadge } from '../../components/ApplicationStatusBadge';
import { jobService, ApplicationItemDto, JobItemDto } from '../../services/jobService';

interface Props {
  onNavigate: (screen: string) => void;
  onApplyJob?: (job: any) => void;
}

export const JobSeekerOverview: React.FC<Props> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'applications' | 'bookmarks'>('applications');

  const [applications, setApplications] = useState<ApplicationItemDto[]>([]);
  const [bookmarks, setBookmarks] = useState<JobItemDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Status History Modal
  const [selectedAppForHistory, setSelectedAppForHistory] = useState<ApplicationItemDto | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const [appsData, bmksData] = await Promise.all([
        jobService.getMyApplications(),
        jobService.getBookmarks(),
      ]);
      setApplications(appsData);
      setBookmarks(bmksData);
    } catch (err: any) {
      console.error('Failed to fetch applications/bookmarks:', err);
      setErrorMsg('Failed to load application tracking records. Please retry.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRemoveBookmark = async (jobId: string) => {
    try {
      await jobService.removeBookmark(jobId);
      setBookmarks((prev) => prev.filter((b) => b.id !== jobId));
    } catch (err) {
      console.error('Failed to remove bookmark:', err);
    }
  };

  // Funnel Stage Counts
  const stageCounts = {
    submitted: applications.filter((a) => a.status === 'SUBMITTED').length,
    underReview: applications.filter((a) => a.status === 'UNDER_REVIEW').length,
    shortlisted: applications.filter((a) => a.status === 'SHORTLISTED').length,
    selected: applications.filter((a) => a.status === 'SELECTED').length,
    rejected: applications.filter((a) => a.status === 'REJECTED').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              UI-04 Job Seeker Overview &amp; Tracking
            </h1>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase bg-blue-100 text-blue-800">
              FR-20 ~ FR-21
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track live recruitment pipeline statuses, review audit trail history, and manage saved vacancies.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={fetchData}
            disabled={isLoading}
            className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 cursor-pointer disabled:opacity-50"
            title="Refresh application status"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-blue-600' : ''}`} />
          </button>
          <button
            onClick={() => onNavigate('ui06')}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 text-white shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search 40+ Vacancies</span>
          </button>
        </div>
      </div>

      {/* Recruitment Funnel Visualizer */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
            Live Recruitment Pipeline Status
          </h3>
          <span className="text-[11px] text-slate-400">
            {applications.length} Total Applications Active
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
          <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-100">
            <span className="text-xs font-bold text-blue-700 block">Submitted</span>
            <span className="text-2xl font-black text-slate-900 mt-1 block">{stageCounts.submitted}</span>
            <span className="text-[10px] text-slate-400">Initial intake</span>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-100">
            <span className="text-xs font-bold text-amber-800 block">Under Review</span>
            <span className="text-2xl font-black text-slate-900 mt-1 block">{stageCounts.underReview}</span>
            <span className="text-[10px] text-slate-400">Engineering screening</span>
          </div>

          <div className="p-3.5 rounded-xl bg-purple-50/60 border border-purple-100">
            <span className="text-xs font-bold text-purple-700 block">Shortlisted</span>
            <span className="text-2xl font-black text-slate-900 mt-1 block">{stageCounts.shortlisted}</span>
            <span className="text-[10px] text-slate-400">Interview stage</span>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-100">
            <span className="text-xs font-bold text-emerald-700 block">Selected</span>
            <span className="text-2xl font-black text-slate-900 mt-1 block">{stageCounts.selected}</span>
            <span className="text-[10px] text-slate-400">Offer extended</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-100/70 border border-slate-200 col-span-2 sm:col-span-1">
            <span className="text-xs font-bold text-slate-600 block">Rejected</span>
            <span className="text-2xl font-black text-slate-900 mt-1 block">{stageCounts.rejected}</span>
            <span className="text-[10px] text-slate-400">Not selected</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-2">
        <button
          onClick={() => setActiveTab('applications')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
            activeTab === 'applications'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          <span>Active Applications ({applications.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('bookmarks')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
            activeTab === 'bookmarks'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Bookmark className="w-4 h-4" />
          <span>Saved Vacancies ({bookmarks.length})</span>
        </button>
      </div>

      {/* Error state */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center justify-between">
          <span>{errorMsg}</span>
          <button onClick={fetchData} className="font-bold underline cursor-pointer">
            Retry
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-white rounded-xl border border-slate-200 p-5 space-y-2 animate-pulse">
              <div className="h-4 bg-slate-200 rounded w-1/3" />
              <div className="h-3 bg-slate-100 rounded w-1/4" />
            </div>
          ))}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 1: APPLICATIONS LIST WITH STATUS HISTORY TRIGGER                     */}
      {/* ========================================================================= */}
      {!isLoading && activeTab === 'applications' && (
        <div className="space-y-3">
          {applications.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-xl border border-slate-200 space-y-3">
              <Briefcase className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-sm font-bold text-slate-900">No applications submitted yet</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Discover positions matched to your profile and apply with a verified CV snapshot.
              </p>
              <button
                onClick={() => onNavigate('ui06')}
                className="mt-2 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer"
              >
                Browse Open Positions
              </button>
            </div>
          ) : (
            applications.map((app) => (
              <div
                key={app.id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  {app.job?.companyLogo ? (
                    <img
                      src={app.job.companyLogo}
                      alt={app.job.companyName}
                      className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 shrink-0">
                      <Building2 className="w-6 h-6" />
                    </div>
                  )}

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                        {app.job?.title || 'Engineering Role'}
                      </h3>
                      {app.matchScore !== undefined && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-50 text-emerald-800 border border-emerald-200">
                          {app.matchScore}% Match
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                      <span className="font-medium text-slate-700">{app.job?.companyName || 'Enterprise Partner'}</span>
                      <span>·</span>
                      <span className="flex items-center gap-0.5">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        {app.job?.location || 'Remote'}
                      </span>
                      <span>·</span>
                      <span className="flex items-center gap-0.5 text-slate-400">
                        <Calendar className="w-3 h-3" />
                        Applied {new Date(app.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    {app.coverLetter && (
                      <p className="text-[11px] text-slate-500 line-clamp-1 italic pt-0.5">
                        "{app.coverLetter}"
                      </p>
                    )}
                  </div>
                </div>

                {/* Right Status Badge & History Trigger */}
                <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
                  <ApplicationStatusBadge status={app.status as any} />

                  <button
                    onClick={() => setSelectedAppForHistory(app)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <History className="w-3.5 h-3.5 text-blue-600" />
                    <span>Status History ({app.statusHistory?.length || 1})</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: BOOKMARKS LIST                                                    */}
      {/* ========================================================================= */}
      {!isLoading && activeTab === 'bookmarks' && (
        <div className="space-y-3">
          {bookmarks.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-xl border border-slate-200 space-y-3">
              <Bookmark className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-sm font-bold text-slate-900">No saved vacancies yet</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Bookmark interesting job postings while searching to review or apply later.
              </p>
              <button
                onClick={() => onNavigate('ui06')}
                className="mt-2 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer"
              >
                Browse Job Vacancies
              </button>
            </div>
          ) : (
            bookmarks.map((job) => (
              <div
                key={job.id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  {job.companyLogo ? (
                    <img
                      src={job.companyLogo}
                      alt={job.companyName}
                      className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 shrink-0">
                      <Building2 className="w-6 h-6" />
                    </div>
                  )}

                  <div className="space-y-1">
                    <h3 className="font-bold text-slate-900 text-sm sm:text-base">{job.title}</h3>
                    <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                      <span className="font-medium text-slate-700">{job.companyName}</span>
                      <span>·</span>
                      <span>{job.location}</span>
                      <span>·</span>
                      <span className="font-semibold text-emerald-700">
                        ${(job.salaryMin! / 1000).toFixed(0)}k - ${(job.salaryMax! / 1000).toFixed(0)}k/yr
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    onClick={() => handleRemoveBookmark(job.id)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 hover:bg-red-50 text-xs font-semibold cursor-pointer"
                  >
                    Remove
                  </button>
                  <button
                    onClick={() => onNavigate('ui06')}
                    className="px-4 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer shadow-2xs"
                  >
                    View &amp; Apply
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* STATUS HISTORY AUDIT TRAIL MODAL (FR-21)                                 */}
      {/* ========================================================================= */}
      {selectedAppForHistory && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto shadow-2xl">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider block">
                  Application Audit Trail (FR-21)
                </span>
                <h3 className="text-base font-black text-slate-900 mt-0.5">
                  {selectedAppForHistory.job?.title || 'Software Engineering Role'}
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  {selectedAppForHistory.job?.companyName} · Current Status:{' '}
                  <strong className="text-slate-800">{selectedAppForHistory.status}</strong>
                </p>
              </div>

              <button
                onClick={() => setSelectedAppForHistory(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Timeline */}
            <div className="space-y-4 text-xs">
              <h4 className="font-bold text-slate-900 uppercase tracking-wide text-[11px]">
                Chronological Status Transitions
              </h4>

              <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                {(selectedAppForHistory.statusHistory || []).map((step, idx) => (
                  <div key={idx} className="relative">
                    <div className="absolute -left-6 top-0.5 w-5 h-5 rounded-full bg-blue-700 text-white flex items-center justify-center text-[10px] shadow-xs">
                      <Check className="w-3 h-3" />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900">
                          Transition to {step.newStatus}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(step.createdAt).toLocaleString([], {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>

                      <p className="text-slate-600 leading-relaxed text-[11px]">
                        {step.notes || `Status changed from ${step.previousStatus} to ${step.newStatus}`}
                      </p>

                      <div className="text-[10px] text-slate-400 font-medium pt-0.5">
                        Actor ID: {step.changedByUserId || 'System'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-[11px] text-slate-400">
                Immutable audit trail logged pursuant to FR-21 specifications
              </span>
              <button
                onClick={() => setSelectedAppForHistory(null)}
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer"
              >
                Close Audit Trail
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
