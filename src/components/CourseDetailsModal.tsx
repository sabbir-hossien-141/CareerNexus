import React from 'react';
import {
  X,
  BookOpen,
  Clock,
  Star,
  Users,
  CheckCircle2,
  Lock,
  GraduationCap,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { Course } from '../services/courseService';

interface Props {
  course: Course | null;
  isOpen: boolean;
  onClose: () => void;
  onEnroll: (course: Course) => void;
  onContinue: (course: Course) => void;
}

export const CourseDetailsModal: React.FC<Props> = ({
  course,
  isOpen,
  onClose,
  onEnroll,
  onContinue,
}) => {
  if (!isOpen || !course) return null;

  const isEnrolled = Boolean(course.enrolled);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 p-6 text-white relative">
          <div className="flex items-center justify-between">
            <span className="font-bold text-blue-300 tracking-wider uppercase text-[10px] bg-blue-900/80 px-2.5 py-0.5 rounded-full border border-blue-700/60">
              {course.category}
            </span>
            <button
              onClick={onClose}
              className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <h3 className="text-xl sm:text-2xl font-black text-white mt-3 leading-snug">
            {course.title}
          </h3>

          <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-slate-300">
            <span>Instructor: <strong className="text-white">{course.instructor}</strong></span>
            <span>·</span>
            <span>Level: <strong className="text-white capitalize">{String(course.level).toLowerCase()}</strong></span>
            <span>·</span>
            <span className="flex items-center gap-1 font-bold text-amber-400">
              <Star className="w-3.5 h-3.5 fill-current" />
              {(course.rating || 4.9).toFixed(1)}
            </span>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          {/* Overview */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Course Overview &amp; Learning Objectives
            </h4>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {course.description}
            </p>
          </div>

          {/* Pricing & Status Banner */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Enrollment Tier
              </span>
              <div className="text-base font-black text-slate-900">
                {course.isFree ? 'Free Academic Access' : `$${course.price.toFixed(2)} USD (One-time)`}
              </div>
            </div>
            <div>
              {isEnrolled ? (
                <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Enrolled
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold border border-blue-200">
                  Ready to Start
                </span>
              )}
            </div>
          </div>

          {/* Syllabus */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Curriculum &amp; Module Lessons
            </h4>
            <div className="space-y-2 border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
              {(course.syllabus || [
                { id: '1', title: 'Foundations & Architectural Core', duration: '45 mins' },
                { id: '2', title: 'Hands-on Implementation with Modern Tools', duration: '60 mins' },
                { id: '3', title: 'Testing, Hardening, and Production Deployment', duration: '75 mins' },
              ]).map((mod: { id: string; title: string; duration: string }, i: number) => (
                <div key={i} className="p-3 bg-white flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-blue-50 text-blue-700 font-bold flex items-center justify-center text-[11px] shrink-0">
                      {i + 1}
                    </span>
                    <span className="font-semibold text-slate-800">{mod.title}</span>
                  </div>
                  <span className="text-slate-400 font-medium">{mod.duration}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="py-2.5 px-4 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Close
          </button>

          {isEnrolled ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onContinue(course);
              }}
              className="py-2.5 px-5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>Continue Learning</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onClose();
                onEnroll(course);
              }}
              className="py-2.5 px-5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              {course.isFree ? (
                <span>Enroll for Free</span>
              ) : (
                <>
                  <Lock className="w-4 h-4 text-amber-300" />
                  <span>Enroll for ${course.price.toFixed(2)}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
