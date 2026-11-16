import React, { useState } from 'react';
import {
  BookOpen,
  Clock,
  Star,
  Users,
  CheckCircle,
  Lock,
  Sparkles,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';
import { Course } from '../services/courseService';

interface Props {
  course: Course;
  onEnroll: (course: Course) => void;
  onContinue: (course: Course) => void;
  onViewDetails?: (course: Course) => void;
}

export const CourseCard: React.FC<Props> = ({
  course,
  onEnroll,
  onContinue,
  onViewDetails,
}) => {
  const isEnrolled = Boolean(course.enrolled);
  const isPaid = !course.isFree && course.price > 0;
  const isLocked = isPaid && !isEnrolled;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:border-slate-300 hover:shadow-md transition-all flex flex-col justify-between group">
      <div>
        {/* Card Header Strip with Topic & Price */}
        <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 p-5 text-white relative overflow-hidden">
          <div className="flex items-center justify-between text-xs relative z-10">
            <span className="font-bold text-blue-300 tracking-wider uppercase text-[10px] bg-blue-900/60 px-2 py-0.5 rounded-full border border-blue-700/50">
              {course.category}
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-black tracking-wide ${
                course.isFree
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              }`}
            >
              {course.isFree ? 'FREE PROGRAM' : `$${course.price.toFixed(2)}`}
            </span>
          </div>

          <h3
            onClick={() => onViewDetails?.(course)}
            className="font-black text-lg mt-3 line-clamp-2 leading-snug hover:text-blue-300 transition-colors cursor-pointer relative z-10"
          >
            {course.title}
          </h3>

          <div className="flex items-center gap-2 mt-2 text-xs text-slate-300 relative z-10">
            <span className="text-slate-400">By</span>
            <span className="font-semibold text-white">{course.instructor}</span>
            <span className="text-slate-500">·</span>
            <span className="text-slate-300 capitalize">{String(course.level).toLowerCase()}</span>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-3.5">
          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
            {course.description}
          </p>

          {/* Tags */}
          {course.tags && course.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {course.tags.slice(0, 3).map((tag, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-semibold text-[10px] border border-slate-200"
                >
                  {tag}
                </span>
              ))}
              {course.tags.length > 3 && (
                <span className="px-1.5 py-0.5 rounded text-[10px] text-slate-400">
                  +{course.tags.length - 3}
                </span>
              )}
            </div>
          )}

          {/* Duration & Rating */}
          <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
            <span className="flex items-center gap-1.5 font-medium">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>{course.durationHours} hrs ({course.lessonsCount || 12} lessons)</span>
            </span>
            <span className="flex items-center gap-1 font-bold text-amber-600">
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>{(course.rating || 4.9).toFixed(1)}</span>
            </span>
          </div>

          {/* If Enrolled: Progress bar */}
          {isEnrolled && (
            <div className="pt-2">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700 mb-1">
                <span className="text-slate-600">Learning Progress</span>
                <span className="font-black text-blue-700">{course.progress || 0}%</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-blue-600 h-full rounded-full transition-all duration-500"
                  style={{ width: `${course.progress || 0}%` }}
                />
              </div>
            </div>
          )}

          {/* Lock notice for paid courses */}
          {isLocked && (
            <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/80 flex items-center gap-2 text-[11px] text-amber-900">
              <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              <span className="font-medium">
                Locked. Requires sandbox checkout to activate.
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Action Footer */}
      <div className="p-5 pt-0 flex gap-2">
        <button
          type="button"
          onClick={() => onViewDetails?.(course)}
          className="py-2.5 px-3 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold text-xs transition-colors cursor-pointer"
        >
          Details
        </button>

        {isEnrolled ? (
          <button
            type="button"
            onClick={() => onContinue(course)}
            className="flex-1 py-2.5 px-4 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {course.progress === 100 ? (
              <>
                <CheckCircle className="w-4 h-4 text-emerald-300" />
                <span>Completed · Review</span>
              </>
            ) : (
              <>
                <BookOpen className="w-4 h-4 text-blue-200" />
                <span>Continue Learning</span>
              </>
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onEnroll(course)}
            className={`flex-1 py-2.5 px-4 rounded-xl font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
              course.isFree
                ? 'bg-blue-700 hover:bg-blue-800 text-white'
                : 'bg-slate-900 hover:bg-blue-900 text-white'
            }`}
          >
            {course.isFree ? (
              <span>Enroll for Free</span>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5 text-amber-300" />
                <span>Enroll for ${course.price.toFixed(2)}</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};
