import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  Plus,
  Users,
  Clock,
  CheckCircle2,
  AlertCircle,
  Eye,
  Sliders,
  Edit2,
  Trash2,
  Loader2,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { companyService } from '../../services/companyService';
import { JobItemDto } from '../../services/jobService';
import { Modal } from '../../components/Modal';
import { FormField } from '../../components/FormField';

interface Props {
  onNavigate: (screen: string) => void;
}

export const ManageJobs: React.FC<Props> = ({ onNavigate }) => {
  const { jobs: contextJobs, updateJobStatus: updateContextJobStatus } = useApp();
  const [jobs, setJobs] = useState<any[]>(contextJobs);
  const [isLoading, setIsLoading] = useState(false);
  const [editingJob, setEditingJob] = useState<any | null>(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const fetchJobs = async () => {
    try {
      setIsLoading(true);
      const apiJobs = await companyService.getJobs();
      if (apiJobs && apiJobs.length > 0) {
        // Map to display structure
        setJobs(
          apiJobs.map((j) => ({
            id: j.id,
            title: j.title,
            companyName: j.companyName,
            location: j.location,
            type: j.employmentType,
            salaryMin: j.salaryMin,
            salaryMax: j.salaryMax,
            currency: j.currency || 'USD',
            description: j.description,
            responsibilities: j.responsibilities ? j.responsibilities.split('\n') : [],
            requirements: j.requirements ? j.requirements.split('\n') : [],
            requiredSkills: j.requiredSkills ? j.requiredSkills.map((s) => s.name) : [],
            deadline: j.deadline,
            status: j.status,
            applicantsCount: (j as any)._count?.applications || 0,
          }))
        );
      }
    } catch (err) {
      console.warn('Backend jobs fetch warning, using local state:', err);
      setJobs(contextJobs);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleStatusChange = async (jobId: string, newStatus: 'PUBLISHED' | 'CLOSED' | 'DRAFT') => {
    try {
      await companyService.updateJobStatus(jobId, newStatus);
      setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, status: newStatus } : j)));
      updateContextJobStatus(jobId, newStatus);
    } catch (err) {
      console.warn('Status change warning:', err);
      setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, status: newStatus } : j)));
      updateContextJobStatus(jobId, newStatus);
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    try {
      await companyService.deleteJob(jobId);
      setJobs((prev) => prev.filter((j) => j.id !== jobId));
      setDeleteConfirmId(null);
    } catch (err) {
      console.warn('Job deletion warning:', err);
      setJobs((prev) => prev.filter((j) => j.id !== jobId));
      setDeleteConfirmId(null);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingJob) return;
    try {
      setIsSavingEdit(true);
      await companyService.updateJob(editingJob.id, {
        title: editingJob.title,
        location: editingJob.location,
        employmentType: editingJob.type,
        salaryMin: editingJob.salaryMin,
        salaryMax: editingJob.salaryMax,
        deadline: editingJob.deadline,
        description: editingJob.description,
      });

      setJobs((prev) =>
        prev.map((j) => (j.id === editingJob.id ? { ...j, ...editingJob } : j))
      );
      setEditingJob(null);
    } catch (err) {
      console.warn('Job edit warning:', err);
      setJobs((prev) =>
        prev.map((j) => (j.id === editingJob.id ? { ...j, ...editingJob } : j))
      );
      setEditingJob(null);
    } finally {
      setIsSavingEdit(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Manage Job Vacancies</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Publish, edit, close, or remove engineering positions for your organization (FR-22).
          </p>
        </div>

        <button
          onClick={() => onNavigate('create_job')}
          className="px-4 py-2 text-xs font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 text-white shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Post New Job</span>
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-slate-500 text-xs flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
            <span>Loading company vacancies...</span>
          </div>
        ) : jobs.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs space-y-2">
            <Briefcase className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="font-semibold text-slate-700">No active job listings found.</p>
            <p className="text-slate-400">Create your first vacancy to start receiving qualified student applications.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Position Title</th>
                  <th className="px-5 py-3">Type &amp; Workplace</th>
                  <th className="px-5 py-3">Applicants</th>
                  <th className="px-5 py-3">Compensation</th>
                  <th className="px-5 py-3">Deadline</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.map((job) => (
                  <tr key={job.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-4">
                      <span className="font-bold text-slate-900 block text-xs sm:text-sm">{job.title}</span>
                      <span className="text-[11px] text-slate-400 font-mono">ID: {job.id}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-medium text-slate-800 block">{job.type}</span>
                      <span className="text-[11px] text-slate-500 block">{job.location}</span>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() => onNavigate('applicant_list')}
                        className="inline-flex items-center gap-1 text-blue-700 hover:text-blue-800 font-bold cursor-pointer"
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>{job.applicantsCount || 0} candidates</span>
                      </button>
                    </td>
                    <td className="px-5 py-4 font-medium text-slate-700">
                      {job.salaryMin && job.salaryMax
                        ? `$${job.salaryMin.toLocaleString()} - $${job.salaryMax.toLocaleString()}`
                        : 'Competitive'}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {new Date(job.deadline).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                          job.status === 'PUBLISHED'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : job.status === 'DRAFT'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            job.status === 'PUBLISHED'
                              ? 'bg-emerald-500'
                              : job.status === 'DRAFT'
                              ? 'bg-amber-500'
                              : 'bg-slate-400'
                          }`}
                        />
                        <span>{job.status}</span>
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setEditingJob({ ...job })}
                          title="Edit Job"
                          className="p-1.5 rounded text-slate-600 hover:text-blue-700 hover:bg-slate-100 cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        {job.status === 'PUBLISHED' ? (
                          <button
                            onClick={() => handleStatusChange(job.id, 'CLOSED')}
                            className="px-2.5 py-1 text-xs font-semibold rounded text-slate-600 hover:text-rose-600 hover:bg-slate-100 cursor-pointer"
                          >
                            Close
                          </button>
                        ) : (
                          <button
                            onClick={() => handleStatusChange(job.id, 'PUBLISHED')}
                            className="px-2.5 py-1 text-xs font-semibold rounded text-blue-700 hover:bg-blue-50 cursor-pointer"
                          >
                            Publish
                          </button>
                        )}

                        <button
                          onClick={() => setDeleteConfirmId(job.id)}
                          title="Remove Vacancy"
                          className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Job Modal */}
      {editingJob && (
        <Modal
          isOpen={Boolean(editingJob)}
          onClose={() => setEditingJob(null)}
          title="Edit Job Vacancy"
          subtitle={`Update details for ${editingJob.title}`}
          maxWidth="lg"
        >
          <form onSubmit={handleSaveEdit} className="space-y-3.5 text-xs">
            <FormField label="Job Title" id="editTitle" required>
              <input
                id="editTitle"
                type="text"
                required
                value={editingJob.title}
                onChange={(e) => setEditingJob({ ...editingJob, title: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-600"
              />
            </FormField>

            <div className="grid grid-cols-2 gap-3">
              <FormField label="Workplace Location" id="editLoc" required>
                <input
                  id="editLoc"
                  type="text"
                  required
                  value={editingJob.location}
                  onChange={(e) => setEditingJob({ ...editingJob, location: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-600"
                />
              </FormField>

              <FormField label="Employment Type" id="editType" required>
                <select
                  id="editType"
                  value={editingJob.type}
                  onChange={(e) => setEditingJob({ ...editingJob, type: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-600"
                >
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Internship">Internship</option>
                  <option value="Contract">Contract</option>
                  <option value="Remote">Remote</option>
                </select>
              </FormField>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FormField label="Min Salary (USD)" id="editMinSal">
                <input
                  id="editMinSal"
                  type="number"
                  value={editingJob.salaryMin || 0}
                  onChange={(e) => setEditingJob({ ...editingJob, salaryMin: parseInt(e.target.value, 10) || 0 })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-600"
                />
              </FormField>

              <FormField label="Max Salary (USD)" id="editMaxSal">
                <input
                  id="editMaxSal"
                  type="number"
                  value={editingJob.salaryMax || 0}
                  onChange={(e) => setEditingJob({ ...editingJob, salaryMax: parseInt(e.target.value, 10) || 0 })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-600"
                />
              </FormField>
            </div>

            <FormField label="Application Deadline" id="editDeadline" required>
              <input
                id="editDeadline"
                type="date"
                required
                value={editingJob.deadline ? editingJob.deadline.substring(0, 10) : ''}
                onChange={(e) => setEditingJob({ ...editingJob, deadline: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-600"
              />
            </FormField>

            <FormField label="Job Overview & Responsibilities" id="editDesc" required>
              <textarea
                id="editDesc"
                rows={3}
                required
                value={editingJob.description}
                onChange={(e) => setEditingJob({ ...editingJob, description: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-600"
              />
            </FormField>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingJob(null)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingEdit}
                className="px-4 py-1.5 rounded-lg bg-blue-700 text-white font-semibold hover:bg-blue-800 flex items-center gap-1.5"
              >
                {isSavingEdit && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <Modal
          isOpen={Boolean(deleteConfirmId)}
          onClose={() => setDeleteConfirmId(null)}
          title="Remove Job Vacancy"
          subtitle="Are you sure you want to permanently delete this job posting?"
          maxWidth="sm"
        >
          <div className="space-y-4 text-xs">
            <p className="text-slate-600">
              This action cannot be undone. All pending candidate applications for this posting will be archived.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteJob(deleteConfirmId)}
                className="px-4 py-1.5 rounded-lg bg-rose-600 text-white hover:bg-rose-700 font-semibold"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
