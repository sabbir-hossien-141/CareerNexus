import React, { useState } from 'react';
import {
  Briefcase,
  MapPin,
  DollarSign,
  Calendar,
  CheckCircle2,
  AlertCircle,
  FileText,
  Sparkles,
  ShieldCheck,
  Send,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { jobService, JobItemDto } from '../../services/jobService';

interface Props {
  job: JobItemDto | any;
  isOpen: boolean;
  onClose: () => void;
  onSuccessSubmit?: () => void;
}

export const JobApplyModal: React.FC<Props> = ({
  job,
  isOpen,
  onClose,
  onSuccessSubmit,
}) => {
  const { studentProfile, skills } = useApp();

  const [coverLetter, setCoverLetter] = useState(
    `Dear Hiring Squad at ${job?.companyName || 'the employer'},\n\nI am writing to express my enthusiastic interest in the ${job?.title || 'open engineering role'}. With my academic grounding in Software Engineering and proven competencies in ${skills.slice(0, 3).map((s) => s.name).join(', ')}, I am eager to contribute to your platform engineering initiatives.\n\nThank you for reviewing my application and attached verified profile CV.\n\nSincerely,\n${studentProfile?.name || 'Alex Morgan'}`
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  if (!isOpen || !job) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (coverLetter.trim().length < 30) {
      setErrorMsg('Please write at least 30 characters in your cover letter.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      await jobService.applyToJob(job.id, {
        coverLetter: coverLetter.trim(),
        cvSnapshot: {
          candidateName: studentProfile?.name || 'Candidate',
          headline: studentProfile?.headline,
          targetRole: studentProfile?.targetRole,
          gpa: studentProfile?.gpa,
          skills: skills.map((s) => s.name),
        },
      });

      setSubmitSuccess(true);
      setTimeout(() => {
        setSubmitSuccess(false);
        onClose();
        onSuccessSubmit?.();
      }, 1500);
    } catch (err: any) {
      console.error('Application submission error:', err);
      const backendMessage = err?.response?.data?.message || err.message;
      setErrorMsg(backendMessage || 'Failed to submit application. Please verify job status and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider block">
              Official Job Application (FR-20)
            </span>
            <h2 className="text-lg font-black text-slate-900 mt-0.5">{job.title}</h2>
            <p className="text-xs text-slate-500 font-medium">
              {job.companyName} · {job.location}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitSuccess ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Application Submitted!</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
              Your profile snapshot, verified skills, and customized cover letter have been submitted to{' '}
              <strong className="text-slate-800">{job.companyName}</strong>.
            </p>
            <div className="pt-2 text-[11px] text-blue-700 font-medium">
              Initial status: SUBMITTED · Track in Job Seeker Overview
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {/* Match Snapshot Banner */}
            {job.matchScore !== undefined && (
              <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-blue-700" />
                  <div>
                    <span className="font-bold text-blue-950 block">
                      Deterministic Match Score: {job.matchScore}%
                    </span>
                    <span className="text-[11px] text-blue-800">
                      Calculated from your verified profile skills and academic major
                    </span>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-black bg-blue-100 text-blue-800">
                  FR-18 Algorithm
                </span>
              </div>
            )}

            {/* Attached Candidate Profile Snapshot */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">
                Attached Verified Profile Snapshot:
              </span>
              <div className="flex items-center justify-between font-bold text-slate-900">
                <span>{studentProfile?.name || 'Alex Morgan'}</span>
                <span className="text-blue-700 font-semibold">{studentProfile?.targetRole || 'Full-Stack Engineer'}</span>
              </div>
              <div className="text-[11px] text-slate-500 flex flex-wrap gap-x-3 gap-y-1">
                <span>GPA: {studentProfile?.gpa || '3.88'}/4.00</span>
                <span>·</span>
                <span>{skills.length} Technical Skills</span>
                <span>·</span>
                <span>Primary CV Attached</span>
              </div>
            </div>

            {/* Cover Letter Input */}
            <div className="space-y-1.5">
              <label className="font-bold text-slate-900 block">
                Customized Cover Letter:
              </label>
              <textarea
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                rows={6}
                disabled={isSubmitting}
                className="w-full p-3 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-hidden text-slate-900 leading-relaxed font-sans"
              />
              <span className="text-[11px] text-slate-400">
                Minimum 30 characters. Clearly articulates your motivation and relevant technical skills.
              </span>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Modal Actions */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSubmitting ? 'Submitting...' : 'Confirm & Submit Application'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
