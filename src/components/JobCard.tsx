import React from 'react';
import { Bookmark, MapPin, DollarSign, Clock, Building2, CheckCircle2 } from 'lucide-react';
import { JobItem } from '../data/mockData';
import { useApp } from '../context/AppContext';

interface Props {
  job: JobItem;
  onApplyClick?: (job: JobItem) => void;
  onViewDetails?: (job: JobItem) => void;
  compact?: boolean;
}

export const JobCard: React.FC<Props> = ({ job, onApplyClick, onViewDetails, compact = false }) => {
  const { savedJobIds, toggleSaveJob, applications, currentRole } = useApp();
  const isSaved = savedJobIds.includes(job.id);
  const alreadyApplied = applications.some((app) => app.jobId === job.id);

  const formatSalary = (min: number, max: number, currency: string) => {
    return `${currency === 'USD' ? '$' : ''}${(min / 1000).toFixed(0)}k - ${(max / 1000).toFixed(0)}k/yr`;
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            {job.companyLogo ? (
              <img
                src={job.companyLogo}
                alt={job.companyName}
                className="w-11 h-11 rounded-lg object-cover border border-slate-200"
              />
            ) : (
              <div className="w-11 h-11 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500">
                <Building2 className="w-5 h-5" />
              </div>
            )}
            <div>
              <h3
                onClick={() => onViewDetails?.(job)}
                className="font-bold text-slate-900 text-sm sm:text-base hover:text-blue-700 cursor-pointer transition-colors"
              >
                {job.title}
              </h3>
              <p className="text-xs text-slate-600 font-medium mt-0.5">{job.companyName}</p>
            </div>
          </div>

          <button
            onClick={() => toggleSaveJob(job.id)}
            className={`p-2 rounded-lg border transition-colors cursor-pointer ${
              isSaved
                ? 'bg-blue-50 border-blue-200 text-blue-700'
                : 'border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-50'
            }`}
            title={isSaved ? 'Remove from saved' : 'Save job'}
          >
            <Bookmark className="w-4 h-4 fill-current" />
          </button>
        </div>

        {/* Unboxed Metadata Line with typographic separators */}
        <div className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
          <span className="flex items-center gap-1 font-medium text-slate-700">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            {job.location}
          </span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="font-medium text-slate-700">{job.type}</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="font-semibold text-emerald-700">
            {formatSalary(job.salaryMin, job.salaryMax, job.currency)}
          </span>
        </div>

        {!compact && (
          <p className="mt-3 text-xs text-slate-600 line-clamp-2 leading-relaxed">
            {job.description}
          </p>
        )}

        {/* Skills Tags */}
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {job.requiredSkills.slice(0, 4).map((skill, idx) => (
            <span
              key={idx}
              className="px-2 py-0.5 rounded bg-slate-100 text-[11px] font-medium text-slate-600"
            >
              {skill}
            </span>
          ))}
          {job.requiredSkills.length > 4 && (
            <span className="px-1.5 py-0.5 text-[11px] text-slate-400">
              +{job.requiredSkills.length - 4} more
            </span>
          )}
        </div>
      </div>

      <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between">
        <span className="text-[11px] text-slate-400 flex items-center gap-1">
          <Clock className="w-3.5 h-3.5" />
          <span>Deadline: {new Date(job.deadline).toLocaleDateString()}</span>
        </span>

        <div className="flex items-center gap-2">
          {onViewDetails && (
            <button
              onClick={() => onViewDetails(job)}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
            >
              Details
            </button>
          )}

          {currentRole === 'STUDENT' && (
            alreadyApplied ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Applied</span>
              </span>
            ) : (
              <button
                onClick={() => onApplyClick?.(job)}
                className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 text-white shadow-xs transition-all cursor-pointer"
              >
                Apply Now
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
};
