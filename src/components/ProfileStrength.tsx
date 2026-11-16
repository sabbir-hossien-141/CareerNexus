import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  ArrowRight,
  Sparkles,
  Info,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface Props {
  onNavigateToSection?: (section: string) => void;
  compact?: boolean;
}

export const ProfileStrength: React.FC<Props> = ({ onNavigateToSection, compact = false }) => {
  const { profileStrength } = useApp();
  const [expanded, setExpanded] = useState(false);
  const [showFormula, setShowFormula] = useState(false);

  const getBarColor = (pct: number) => {
    if (pct >= 90) return 'bg-emerald-600';
    if (pct >= 75) return 'bg-blue-600';
    if (pct >= 50) return 'bg-indigo-600';
    return 'bg-amber-500';
  };

  const getLevelBadge = (level: string) => {
    switch (level) {
      case 'All-Star':
        return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      case 'Strong':
        return 'text-blue-700 bg-blue-50 border-blue-200';
      case 'Good':
        return 'text-indigo-700 bg-indigo-50 border-indigo-200';
      case 'Fair':
        return 'text-amber-700 bg-amber-50 border-amber-200';
      default:
        return 'text-slate-700 bg-slate-100 border-slate-200';
    }
  };

  if (compact) {
    return (
      <div className="bg-slate-900 text-white p-3.5 rounded-xl border border-slate-800">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="font-semibold text-slate-200">Profile Completeness</span>
          <span className="font-bold text-blue-400">{profileStrength.percentage}%</span>
        </div>
        <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${getBarColor(profileStrength.percentage)}`}
            style={{ width: `${profileStrength.percentage}%` }}
          />
        </div>
        <div className="text-[11px] text-slate-400 mt-1.5 flex items-center justify-between">
          <span className="text-slate-300 font-medium">{profileStrength.level}</span>
          <button
            onClick={() => onNavigateToSection?.('profile')}
            className="text-blue-400 hover:text-blue-300 font-medium inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Details</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
      {/* Header & Overall Score */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-slate-900 text-sm">Profile Completeness Score</h3>
            <span
              className={`text-xs font-semibold px-2 py-0.5 rounded-md border ${getLevelBadge(
                profileStrength.level
              )}`}
            >
              {profileStrength.level} Candidate
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Deterministic weighted benchmark evaluating your profile across 6 core university capstone sections.
          </p>
        </div>

        <div className="text-right shrink-0">
          <div className="text-2xl font-black text-slate-900 tracking-tight">
            {profileStrength.percentage}%
          </div>
          <button
            onClick={() => setShowFormula(!showFormula)}
            className="text-[11px] text-slate-500 hover:text-slate-800 inline-flex items-center gap-1 mt-0.5 cursor-pointer"
          >
            <Info className="w-3 h-3" />
            <span>{showFormula ? 'Hide Scoring Model' : 'View Scoring Model'}</span>
          </button>
        </div>
      </div>

      {/* Main Progress Bar */}
      <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-500 ${getBarColor(profileStrength.percentage)}`}
          style={{ width: `${profileStrength.percentage}%` }}
        />
      </div>

      {/* Mathematical Breakdown Formula Disclosure */}
      {showFormula && (
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-xs space-y-2 text-slate-700">
          <p className="font-bold text-slate-900 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>Documented Completeness Formula (Total: 100 Points):</span>
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 text-[11px]">
            <div className="bg-white p-2 rounded border border-slate-200">
              <span className="font-semibold text-slate-900 block">Personal & Academic (20 pts)</span>
              <span className="text-slate-500">Headline, bio, contact, university & major</span>
            </div>
            <div className="bg-white p-2 rounded border border-slate-200">
              <span className="font-semibold text-slate-900 block">Education (20 pts)</span>
              <span className="text-slate-500">Degree, institution, timeline & GPA</span>
            </div>
            <div className="bg-white p-2 rounded border border-slate-200">
              <span className="font-semibold text-slate-900 block">Skills Inventory (20 pts)</span>
              <span className="text-slate-500">1 skill = 8pts, 3 = 15pts, 5+ = 20pts</span>
            </div>
            <div className="bg-white p-2 rounded border border-slate-200">
              <span className="font-semibold text-slate-900 block">Portfolio Projects (20 pts)</span>
              <span className="text-slate-500">1 proj = 10pts, 2+ = 16pts, links = +4pts</span>
            </div>
            <div className="bg-white p-2 rounded border border-slate-200">
              <span className="font-semibold text-slate-900 block">Certifications (10 pts)</span>
              <span className="text-slate-500">Verified licenses & accredited completions</span>
            </div>
            <div className="bg-white p-2 rounded border border-slate-200">
              <span className="font-semibold text-slate-900 block">Career Goals (10 pts)</span>
              <span className="text-slate-500">Target role, target industry & timeline</span>
            </div>
          </div>
        </div>
      )}

      {/* Category Matrix */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
        {profileStrength.categories.map((cat) => (
          <div
            key={cat.id}
            className="p-2.5 rounded-lg border border-slate-100 bg-slate-50/60 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-semibold text-slate-800 truncate" title={cat.name}>
                {cat.name.split('&')[0]}
              </span>
              <span className="font-bold text-slate-900 ml-1">
                {cat.earned}/{cat.weight}
              </span>
            </div>
            <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
              <div
                className={`h-full ${
                  cat.status === 'complete'
                    ? 'bg-emerald-600'
                    : cat.status === 'partial'
                    ? 'bg-blue-600'
                    : 'bg-slate-300'
                }`}
                style={{ width: `${(cat.earned / cat.weight) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Toggle View Recommendations / Checklist */}
      <div className="pt-2 flex items-center justify-between text-xs border-t border-slate-100">
        <span className="text-slate-500">
          {profileStrength.completedItems.length} achievements recorded · {profileStrength.missingItems.length} opportunities remaining
        </span>
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-blue-700 hover:text-blue-900 font-semibold inline-flex items-center gap-1 cursor-pointer"
        >
          <span>{expanded ? 'Hide Next Steps' : 'View Actionable Next Steps'}</span>
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Expanded Checklist */}
      {expanded && (
        <div className="pt-2 space-y-3">
          {profileStrength.missingItems.length > 0 && (
            <div className="bg-amber-50/50 border border-amber-200/60 rounded-lg p-3">
              <p className="text-xs font-bold text-amber-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                <span>Actionable Steps to Reach 100%:</span>
              </p>
              <ul className="space-y-1.5">
                {profileStrength.missingItems.map((item, idx) => (
                  <li key={idx} className="text-xs text-slate-700 flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <p className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Verified Completeness Criteria:</span>
            </p>
            <ul className="space-y-1.5">
              {profileStrength.completedItems.map((item, idx) => (
                <li key={idx} className="text-xs text-slate-600 flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
