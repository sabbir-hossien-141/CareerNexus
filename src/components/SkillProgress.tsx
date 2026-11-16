import React from 'react';
import { Trash2 } from 'lucide-react';
import { SkillItem } from '../data/mockData';

interface Props {
  skill: SkillItem;
  onDelete?: (id: string) => void;
  readOnly?: boolean;
}

export const SkillProgress: React.FC<Props> = ({ skill, onDelete, readOnly = false }) => {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-3.5 hover:border-slate-300 transition-colors">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-800 text-xs sm:text-sm">{skill.name}</span>
          <span className="text-[11px] text-slate-400">·</span>
          <span className="text-[11px] font-medium text-slate-500">{skill.category}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
            {skill.level}
          </span>
          {!readOnly && onDelete && (
            <button
              onClick={() => onDelete(skill.id)}
              className="text-slate-400 hover:text-rose-600 p-1 rounded transition-colors cursor-pointer"
              title="Remove skill"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
        <div
          className="bg-blue-600 h-full rounded-full transition-all duration-300"
          style={{ width: `${skill.proficiency}%` }}
        />
      </div>

      <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
        <span>{skill.yearsExperience} {skill.yearsExperience === 1 ? 'yr' : 'yrs'} practical experience</span>
        <span>{skill.proficiency}% mastery</span>
      </div>
    </div>
  );
};
