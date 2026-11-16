import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  Search,
  AlertCircle,
  RefreshCw,
  Trash2,
  Lock,
  Globe,
  Building,
  Calendar,
  Users,
} from 'lucide-react';
import { adminService, AdminJobDto } from '../../services/adminService';
import { ConfirmationDialog } from '../../components/ConfirmationDialog';
import { Modal } from '../../components/Modal';
import { FormField } from '../../components/FormField';

export const JobManagement: React.FC = () => {
  const [jobs, setJobs] = useState<AdminJobDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  // Status toggle state
  const [statusJob, setStatusJob] = useState<AdminJobDto | null>(null);
  const [newStatus, setNewStatus] = useState<'PUBLISHED' | 'CLOSED'>('PUBLISHED');

  // Deletion modal state
  const [deleteJobTarget, setDeleteJobTarget] = useState<AdminJobDto | null>(null);
  const [deleteReason, setDeleteReason] = useState('');

  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminService.getJobs();
      setJobs(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to fetch job postings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleStatusChange = async () => {
    if (!statusJob) return;
    try {
      await adminService.updateJobStatus(
        statusJob.id,
        newStatus,
        `Admin override to ${newStatus}`
      );
      setStatusJob(null);
      fetchJobs();
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to update job status');
    }
  };

  const handleDeleteJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deleteJobTarget) return;
    try {
      await adminService.deleteJob(
        deleteJobTarget.id,
        deleteReason || 'Administrative content compliance policy enforcement'
      );
      setDeleteJobTarget(null);
      setDeleteReason('');
      fetchJobs();
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to delete job posting');
    }
  };

  const filteredJobs = jobs.filter((j) => {
    const matchesSearch =
      !searchTerm ||
      j.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      j.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      j.location.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = filterStatus === 'ALL' || j.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
              FR-25 Job Moderation
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-1">
            Platform Job Vacancy Moderation
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Oversee employer vacancies, force close expired postings, moderate non-compliant descriptions, and manage candidate pipelines.
          </p>
        </div>

        <button
          onClick={fetchJobs}
          disabled={loading}
          className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-xs flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Jobs</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search title, company, location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:ring-2 focus:ring-indigo-600 w-64 text-xs"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-500">Status:</span>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-medium text-xs"
            >
              <option value="ALL">All Statuses</option>
              <option value="PUBLISHED">Published Only</option>
              <option value="CLOSED">Closed Only</option>
              <option value="DRAFT">Drafts</option>
            </select>
          </div>
        </div>

        <span className="font-semibold text-slate-500">
          Showing {filteredJobs.length} of {jobs.length} postings
        </span>
      </div>

      {/* Jobs Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Role &amp; Company</th>
                <th className="px-5 py-3">Location</th>
                <th className="px-5 py-3">Deadline</th>
                <th className="px-5 py-3">Applicants</th>
                <th className="px-5 py-3">Posting Status</th>
                <th className="px-5 py-3 text-right">Administrative Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredJobs.map((job) => (
                <tr key={job.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-5 py-4">
                    <span className="font-bold text-slate-900 block text-xs sm:text-sm">
                      {job.title}
                    </span>
                    <span className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                      <Building className="w-3 h-3 text-slate-400" />
                      <span>{job.companyName}</span>
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-700">
                    <div className="flex items-center gap-1">
                      <Globe className="w-3 h-3 text-slate-400" />
                      <span>{job.location}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      <span>{new Date(job.deadline).toLocaleDateString()}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">
                      <Users className="w-3 h-3 text-slate-500" />
                      <span>{job.applicantsCount ?? 0}</span>
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        job.status === 'PUBLISHED'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : job.status === 'CLOSED'
                          ? 'bg-slate-100 text-slate-700 border-slate-300'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      {job.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {job.status === 'PUBLISHED' ? (
                        <button
                          onClick={() => {
                            setStatusJob(job);
                            setNewStatus('CLOSED');
                          }}
                          className="px-2.5 py-1 rounded text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 cursor-pointer"
                        >
                          Close Job
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            setStatusJob(job);
                            setNewStatus('PUBLISHED');
                          }}
                          className="px-2.5 py-1 rounded text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 cursor-pointer"
                        >
                          Publish
                        </button>
                      )}

                      <button
                        onClick={() => {
                          setDeleteJobTarget(job);
                          setDeleteReason('');
                        }}
                        className="p-1 rounded text-slate-400 hover:text-rose-600 cursor-pointer"
                        title="Force Delete Job Posting"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredJobs.length === 0 && !loading && (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-400 text-xs">
                    No job vacancy postings match the filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Dialog for Status Change */}
      {statusJob && (
        <ConfirmationDialog
          isOpen={Boolean(statusJob)}
          onClose={() => setStatusJob(null)}
          onConfirm={handleStatusChange}
          title={newStatus === 'CLOSED' ? 'Force Close Job Vacancy' : 'Publish Job Vacancy'}
          message={`Are you sure you want to change the status of "${statusJob.title}" (${statusJob.companyName}) to ${newStatus}?`}
          confirmLabel={newStatus === 'CLOSED' ? 'Close Job' : 'Publish Job'}
          isDestructive={newStatus === 'CLOSED'}
        />
      )}

      {/* Deletion Modal with Reason */}
      <Modal
        isOpen={Boolean(deleteJobTarget)}
        onClose={() => setDeleteJobTarget(null)}
        title="Administrative Job Removal"
        subtitle="Force delete job posting from platform"
        maxWidth="md"
      >
        {deleteJobTarget && (
          <form onSubmit={handleDeleteJob} className="space-y-4 text-xs">
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-800">
              <span className="font-bold block">Permanent Deletion Warning:</span>
              <p className="mt-0.5 text-[11px]">
                Deleting &quot;{deleteJobTarget.title}&quot; from {deleteJobTarget.companyName} will permanently remove the listing and unlink applications.
              </p>
            </div>

            <FormField label="Administrative Reason for Removal" id="delReason" required>
              <textarea
                id="delReason"
                rows={3}
                required
                placeholder="e.g. Non-compliant salary disclosures, duplicate listing, or employer request..."
                value={deleteReason}
                onChange={(e) => setDeleteReason(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-rose-500"
              />
            </FormField>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDeleteJobTarget(null)}
                className="px-4 py-2 text-xs font-semibold rounded-lg text-slate-700 hover:bg-slate-100 border border-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-rose-600 hover:bg-rose-500 text-white shadow-xs cursor-pointer"
              >
                Confirm Removal
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
