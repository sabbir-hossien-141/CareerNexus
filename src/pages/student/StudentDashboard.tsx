import React from 'react';
import {
  Briefcase,
  GraduationCap,
  FileText,
  Bookmark,
  TrendingUp,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Clock,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DashboardCard } from '../../components/DashboardCard';
import { ProfileStrength } from '../../components/ProfileStrength';
import { JobCard } from '../../components/JobCard';
import { ApplicationStatusBadge } from '../../components/ApplicationStatusBadge';

interface Props {
  onNavigate: (screen: string) => void;
  onApplyJob: (job: any) => void;
}

export const StudentDashboard: React.FC<Props> = ({ onNavigate, onApplyJob }) => {
  const {
    studentProfile,
    applications,
    courses,
    jobs,
    savedJobIds,
    setStudentMode,
  } = useApp();

  const enrolledCourses = courses.filter((c) => c.enrolled);
  const activeApplications = applications.filter((a) => a.status !== 'REJECTED');
  const recommendedJobs = jobs.slice(0, 2);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 rounded-2xl p-6 sm:p-8 text-white border border-slate-800 shadow-sm relative overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-500/20 text-blue-300 text-xs font-semibold border border-blue-500/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Welcome back, {studentProfile.name.split(' ')[0]}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            {studentProfile.headline || 'Student Career Hub'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Your centralized command center connecting skill growth, dynamic CV generation,
            and company recruitment pipelines.
          </p>

          <div className="pt-2 flex flex-wrap gap-2.5">
            <button
              onClick={() => {
                setStudentMode('self_development');
                onNavigate('ui02');
              }}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <span>Build Portfolio &amp; Skills</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => {
                setStudentMode('job_seeker');
                onNavigate('ui06');
              }}
              className="px-4 py-2 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Briefcase className="w-3.5 h-3.5 text-blue-400" />
              <span>Browse 40+ Open Roles</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <DashboardCard
          title="Active Applications"
          value={activeApplications.length}
          subtitle={`${applications.length} total submitted`}
          icon={Briefcase}
          trend={{ value: '+1 this week', isPositive: true }}
          onClick={() => {
            setStudentMode('job_seeker');
            onNavigate('ui04');
          }}
        />
        <DashboardCard
          title="Enrolled Courses"
          value={enrolledCourses.length}
          subtitle="Skill development active"
          icon={GraduationCap}
          trend={{ value: '1 completed', isPositive: true }}
          onClick={() => {
            setStudentMode('self_development');
            onNavigate('courses');
          }}
        />
        <DashboardCard
          title="Saved Bookmarks"
          value={savedJobIds.length}
          subtitle="Jobs pinned for review"
          icon={Bookmark}
          onClick={() => {
            setStudentMode('job_seeker');
            onNavigate('saved_jobs');
          }}
        />
        <DashboardCard
          title="CV Version"
          value="v2.4 Active"
          subtitle="Ready for 1-click apply"
          icon={FileText}
          onClick={() => {
            setStudentMode('self_development');
            onNavigate('ui03');
          }}
        />
      </div>

      {/* Main Grid: Profile Strength + Recommended Jobs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols): Profile Strength & Application Status */}
        <div className="lg:col-span-2 space-y-6">
          <ProfileStrength
            onNavigateToSection={() => {
              setStudentMode('self_development');
              onNavigate('ui02');
            }}
          />

          {/* Recent Applications Pipeline Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Application Pipeline Tracker</h3>
                <p className="text-xs text-slate-500">Live recruitment status across applied positions</p>
              </div>
              <button
                onClick={() => {
                  setStudentMode('job_seeker');
                  onNavigate('ui04');
                }}
                className="text-xs font-semibold text-blue-700 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
              >
                <span>View all</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {applications.slice(0, 3).map((app) => (
                <div key={app.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 text-xs sm:text-sm truncate">
                      {app.jobTitle}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {app.companyName} <span aria-hidden="true">·</span> Applied {app.appliedDate}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-bold text-slate-700 hidden sm:inline">
                      {app.matchScore}% Match
                    </span>
                    <ApplicationStatusBadge status={app.status} size="sm" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (1 Col): AI Career Assistant Teaser & Recommended Courses */}
        <div className="space-y-6">
          {/* AI Career Assistant Card */}
          <div className="bg-gradient-to-b from-blue-50 to-white rounded-xl border border-blue-200 p-5 shadow-xs space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm">AI Career Assistant</h4>
                <span className="text-[10px] text-blue-700 font-semibold uppercase">Powered by Gemini</span>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Based on your profile, adding <span className="font-semibold text-slate-800">Docker &amp; Kubernetes</span> will qualify you for 12 additional Cloud positions.
            </p>

            <button
              onClick={() => {
                setStudentMode('job_seeker');
                onNavigate('ui07');
              }}
              className="w-full py-2 px-3 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Consult AI Career Assistant</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Current In-Progress Course */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider text-slate-500">
                In-Progress Course
              </h4>
              <span className="text-xs font-bold text-blue-700">75%</span>
            </div>

            <div className="text-xs">
              <p className="font-bold text-slate-900">
                Modern Full-Stack Development with React &amp; Node.js
              </p>
              <p className="text-slate-500 text-[11px] mt-0.5">Lesson 18 of 24: Relational Database Modeling</p>
            </div>

            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div className="bg-blue-600 h-full rounded-full" style={{ width: '75%' }} />
            </div>

            <button
              onClick={() => {
                setStudentMode('self_development');
                onNavigate('courses');
              }}
              className="w-full py-1.5 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
            >
              Continue Lesson
            </button>
          </div>
        </div>
      </div>

      {/* Featured Recommended Jobs Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Top Job Matches for Your Profile</h3>
            <p className="text-xs text-slate-500">
              Filtered for your target role: {studentProfile.targetRole || 'Full-Stack Software Engineer'}
            </p>
          </div>
          <button
            onClick={() => {
              setStudentMode('job_seeker');
              onNavigate('ui06');
            }}
            className="text-xs font-semibold text-blue-700 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
          >
            <span>Explore all positions</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recommendedJobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onApplyClick={onApplyJob}
              onViewDetails={onApplyJob}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
