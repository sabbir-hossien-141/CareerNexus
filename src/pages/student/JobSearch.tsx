import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  MapPin,
  DollarSign,
  Filter,
  Briefcase,
  CheckCircle2,
  Clock,
  Building2,
  Bookmark,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  X,
  AlertCircle,
  Eye,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { jobService, JobItemDto } from '../../services/jobService';
import { JobApplyModal } from './JobApplyModal';

interface Props {
  onApplyJob?: (job: any) => void;
}

export const JobSearch: React.FC<Props> = () => {
  const { currentRole } = useApp();

  const [jobs, setJobs] = useState<JobItemDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('ALL');
  const [selectedLocation, setSelectedLocation] = useState('ALL');
  const [selectedSkill, setSelectedSkill] = useState('ALL');
  const [minSalary, setMinSalary] = useState<number>(0);

  // Active Modals
  const [selectedJobForModal, setSelectedJobForModal] = useState<JobItemDto | null>(null);
  const [jobToApply, setJobToApply] = useState<JobItemDto | null>(null);

  // Fetch jobs from backend
  const fetchJobs = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const data = await jobService.searchJobs({
        keyword: searchTerm || undefined,
        employmentType: selectedType !== 'ALL' ? selectedType : undefined,
        location: selectedLocation !== 'ALL' ? selectedLocation : undefined,
        skill: selectedSkill !== 'ALL' ? selectedSkill : undefined,
        salaryMin: minSalary > 0 ? minSalary : undefined,
      });
      setJobs(data);
    } catch (err: any) {
      console.error('Job fetch error:', err);
      setErrorMsg('Failed to load active job vacancies. Please retry.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [selectedType, selectedLocation, selectedSkill, minSalary]);

  // Handle Search Debounce / Submit
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchJobs();
  };

  // Toggle bookmark via real API
  const handleToggleBookmark = async (job: JobItemDto) => {
    try {
      if (job.isBookmarked) {
        await jobService.removeBookmark(job.id);
        setJobs((prev) =>
          prev.map((j) => (j.id === job.id ? { ...j, isBookmarked: false } : j))
        );
      } else {
        await jobService.addBookmark(job.id);
        setJobs((prev) =>
          prev.map((j) => (j.id === job.id ? { ...j, isBookmarked: true } : j))
        );
      }
    } catch (err) {
      console.error('Bookmark toggle failed:', err);
    }
  };

  const formatSalary = (min?: number, max?: number, currency = 'USD') => {
    if (!min && !max) return 'Competitive';
    const currSym = currency === 'USD' ? '$' : '';
    if (min && max) {
      return `${currSym}${(min / 1000).toFixed(0)}k - ${(max / 1000).toFixed(0)}k/yr`;
    }
    return `${currSym}${((min || max)! / 1000).toFixed(0)}k/yr`;
  };

  const allSkillsList = ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker', 'Gemini AI API', 'Tailwind CSS'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              UI-06 Search &amp; Filter Jobs
            </h1>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase bg-blue-100 text-blue-800">
              FR-16 ~ FR-19
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Explore verified partner vacancies, filter by tech stack and budget, and apply with deterministic profile matching.
          </p>
        </div>

        <button
          onClick={fetchJobs}
          disabled={isLoading}
          className="px-3.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 self-start sm:self-auto shadow-2xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-blue-600' : ''}`} />
          <span>Refresh Listings</span>
        </button>
      </div>

      {/* Multi-faceted Search Bar & Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by job title, company name, or description (e.g., Full-Stack, React)..."
              className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-600 focus:bg-white text-slate-900 placeholder:text-slate-400"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-semibold text-xs transition-colors shadow-2xs cursor-pointer"
          >
            Search
          </button>
        </form>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-3 pt-1 border-t border-slate-100 text-xs">
          {/* Employment Type */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Type:</span>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-2.5 py-1 rounded-md border border-slate-200 text-xs text-slate-700 bg-white font-medium focus:ring-1 focus:ring-blue-600"
            >
              <option value="ALL">All Types</option>
              <option value="FULL_TIME">Full-time</option>
              <option value="INTERNSHIP">Internship</option>
              <option value="CONTRACT">Contract</option>
            </select>
          </div>

          {/* Location */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Location:</span>
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="px-2.5 py-1 rounded-md border border-slate-200 text-xs text-slate-700 bg-white font-medium focus:ring-1 focus:ring-blue-600"
            >
              <option value="ALL">All Locations</option>
              <option value="Remote">Remote Only</option>
              <option value="Seattle">Seattle, WA</option>
              <option value="San Francisco">San Francisco, CA</option>
            </select>
          </div>

          {/* Skill Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Skill:</span>
            <select
              value={selectedSkill}
              onChange={(e) => setSelectedSkill(e.target.value)}
              className="px-2.5 py-1 rounded-md border border-slate-200 text-xs text-slate-700 bg-white font-medium focus:ring-1 focus:ring-blue-600"
            >
              <option value="ALL">Any Skill</option>
              {allSkillsList.map((sk) => (
                <option key={sk} value={sk}>
                  {sk}
                </option>
              ))}
            </select>
          </div>

          {/* Min Budget */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Min Salary:</span>
            <select
              value={minSalary}
              onChange={(e) => setMinSalary(Number(e.target.value))}
              className="px-2.5 py-1 rounded-md border border-slate-200 text-xs text-slate-700 bg-white font-medium focus:ring-1 focus:ring-blue-600"
            >
              <option value={0}>Any Compensation</option>
              <option value={50000}>$50k+/year</option>
              <option value={80000}>$80k+/year</option>
              <option value={100000}>$100k+/year</option>
            </select>
          </div>

          {(searchTerm || selectedType !== 'ALL' || selectedLocation !== 'ALL' || selectedSkill !== 'ALL' || minSalary > 0) && (
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedType('ALL');
                setSelectedLocation('ALL');
                setSelectedSkill('ALL');
                setMinSalary(0);
              }}
              className="text-xs font-bold text-blue-700 hover:text-blue-800 underline ml-auto cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-1">
        <span>
          Showing <strong className="text-slate-900">{jobs.length}</strong> published positions
        </span>
        <span className="text-[11px] text-blue-700 font-medium">
          Deterministic Matching Grounded in Your Profile (FR-18)
        </span>
      </div>

      {/* Error state */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center justify-between">
          <span>{errorMsg}</span>
          <button onClick={fetchJobs} className="font-bold underline cursor-pointer">
            Retry Search
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-white rounded-xl border border-slate-200 p-5 space-y-3 animate-pulse">
              <div className="h-5 bg-slate-200 rounded w-1/3" />
              <div className="h-3 bg-slate-100 rounded w-1/4" />
              <div className="h-10 bg-slate-50 rounded" />
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && jobs.length === 0 && (
        <div className="p-12 text-center bg-white rounded-xl border border-slate-200 space-y-3">
          <Briefcase className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-900">No matching vacancies found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try adjusting your search keywords, lowering the minimum salary, or clearing the location filter.
          </p>
        </div>
      )}

      {/* Jobs Grid */}
      {!isLoading && jobs.length > 0 && (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs hover:border-blue-200 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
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
                    <div>
                      <div className="flex items-center gap-2">
                        <h3
                          onClick={() => setSelectedJobForModal(job)}
                          className="font-bold text-slate-900 text-sm sm:text-base hover:text-blue-700 cursor-pointer transition-colors"
                        >
                          {job.title}
                        </h3>
                        {job.matchScore !== undefined && (
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-black tracking-wide ${
                              job.matchScore >= 85
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                : job.matchScore >= 70
                                ? 'bg-blue-100 text-blue-800 border border-blue-200'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                            title={job.matchAnalysis?.matchExplanation || 'Deterministic match score'}
                          >
                            {job.matchScore}% Match
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-600 font-medium mt-0.5">
                        <span>{job.companyName}</span>
                        {job.companyVerified && (
                          <span className="flex items-center text-[11px] text-blue-600 gap-0.5">
                            <ShieldCheck className="w-3.5 h-3.5 fill-blue-50" />
                            <span>Verified</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Bookmark Button */}
                  <button
                    onClick={() => handleToggleBookmark(job)}
                    className={`p-2 rounded-lg border transition-colors cursor-pointer shrink-0 ${
                      job.isBookmarked
                        ? 'bg-blue-50 border-blue-200 text-blue-700'
                        : 'border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-50'
                    }`}
                    title={job.isBookmarked ? 'Remove from bookmarks' : 'Bookmark job'}
                  >
                    <Bookmark className={`w-4 h-4 ${job.isBookmarked ? 'fill-current' : ''}`} />
                  </button>
                </div>

                {/* Metadata Line */}
                <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                  <span className="flex items-center gap-1 font-medium text-slate-700">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {job.location}
                  </span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="font-medium text-slate-700">{job.employmentType}</span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="font-semibold text-emerald-700">
                    {formatSalary(job.salaryMin, job.salaryMax, job.currency)}
                  </span>
                </div>

                {/* Description Preview */}
                <p className="mt-2.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {job.description}
                </p>

                {/* Required Skills Chips */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {job.requiredSkills.map((sk, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded bg-slate-100 text-[11px] font-medium text-slate-600"
                    >
                      {sk.name}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom Actions Bar */}
              <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Deadline: {new Date(job.deadline).toLocaleDateString()}</span>
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedJobForModal(job)}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
                  >
                    Details
                  </button>

                  {job.hasApplied ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Applied</span>
                    </span>
                  ) : (
                    <button
                      onClick={() => setJobToApply(job)}
                      className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 text-white shadow-2xs transition-all cursor-pointer"
                    >
                      Apply Now
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: JOB DETAILS MODAL WITH DETERMINISTIC MATCH ANALYSIS             */}
      {/* ========================================================================= */}
      {selectedJobForModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-start gap-3.5">
                {selectedJobForModal.companyLogo ? (
                  <img
                    src={selectedJobForModal.companyLogo}
                    alt={selectedJobForModal.companyName}
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 shrink-0">
                    <Building2 className="w-6 h-6" />
                  </div>
                )}
                <div>
                  <h2 className="text-lg font-black text-slate-900">{selectedJobForModal.title}</h2>
                  <p className="text-xs text-slate-600 font-medium">{selectedJobForModal.companyName} · {selectedJobForModal.location}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedJobForModal(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Match Breakdown Card */}
            {selectedJobForModal.matchAnalysis && (
              <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-xs space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-blue-950 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-blue-700" />
                    <span>Candidate Profile Match Score: {selectedJobForModal.matchAnalysis.matchScore}%</span>
                  </span>
                  <span className="text-[10px] font-bold text-blue-800 bg-blue-100 px-2 py-0.5 rounded">
                    FR-18 Algorithm
                  </span>
                </div>
                <p className="text-blue-800 leading-relaxed text-[11px]">
                  {selectedJobForModal.matchAnalysis.matchExplanation}
                </p>

                {/* Matched vs Missing list */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-blue-200/60 text-[11px]">
                  <div>
                    <span className="font-bold text-emerald-800 block">Matched Skills ({selectedJobForModal.matchAnalysis.matchedSkills.length}):</span>
                    <span className="text-slate-600">
                      {selectedJobForModal.matchAnalysis.matchedSkills.map((m) => m.skill).join(', ') || 'None'}
                    </span>
                  </div>
                  <div>
                    <span className="font-bold text-amber-800 block">Missing Skills ({selectedJobForModal.matchAnalysis.missingSkills.length}):</span>
                    <span className="text-slate-600">
                      {selectedJobForModal.matchAnalysis.missingSkills.map((m) => m.skill).join(', ') || 'All matched!'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Job Details Content */}
            <div className="space-y-4 text-xs">
              <div>
                <h4 className="font-bold text-slate-900 uppercase tracking-wide mb-1 text-[11px]">
                  Role Overview
                </h4>
                <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                  {selectedJobForModal.description}
                </p>
              </div>

              {selectedJobForModal.responsibilities && (
                <div>
                  <h4 className="font-bold text-slate-900 uppercase tracking-wide mb-1 text-[11px]">
                    Key Responsibilities
                  </h4>
                  <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                    {selectedJobForModal.responsibilities}
                  </p>
                </div>
              )}

              {selectedJobForModal.requirements && (
                <div>
                  <h4 className="font-bold text-slate-900 uppercase tracking-wide mb-1 text-[11px]">
                    Candidate Requirements
                  </h4>
                  <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                    {selectedJobForModal.requirements}
                  </p>
                </div>
              )}

              <div>
                <h4 className="font-bold text-slate-900 uppercase tracking-wide mb-2 text-[11px]">
                  Required Skills &amp; Proficiencies
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {selectedJobForModal.requiredSkills.map((sk, idx) => (
                    <div key={idx} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <span className="font-bold text-slate-800">{sk.name}</span>
                      <span className="text-[10px] font-semibold text-slate-500 uppercase">{sk.minProficiency}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="font-semibold text-emerald-700">
                Compensation: {formatSalary(selectedJobForModal.salaryMin, selectedJobForModal.salaryMax, selectedJobForModal.currency)}
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedJobForModal(null)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold cursor-pointer"
                >
                  Close
                </button>

                {selectedJobForModal.hasApplied ? (
                  <span className="px-4 py-2 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Already Applied</span>
                  </span>
                ) : (
                  <button
                    onClick={() => {
                      const j = selectedJobForModal;
                      setSelectedJobForModal(null);
                      setJobToApply(j);
                    }}
                    className="px-5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-semibold cursor-pointer shadow-xs"
                  >
                    Apply with Profile
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: APPLICATION SUBMISSION MODAL (FR-20)                             */}
      {/* ========================================================================= */}
      {jobToApply && (
        <JobApplyModal
          job={jobToApply}
          isOpen={Boolean(jobToApply)}
          onClose={() => setJobToApply(null)}
          onSuccessSubmit={() => {
            setJobToApply(null);
            fetchJobs();
          }}
        />
      )}
    </div>
  );
};
