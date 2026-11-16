import React, { useState } from 'react';
import {
  X,
  BookOpen,
  CheckCircle2,
  Circle,
  PlayCircle,
  Clock,
  Award,
  ChevronRight,
  ArrowLeft,
} from 'lucide-react';
import { Course } from '../services/courseService';

interface Props {
  course: Course | null;
  isOpen: boolean;
  onClose: () => void;
  onProgressUpdate: (courseId: string, progress: number, lessonId?: string) => void;
}

export const CourseLessonPlayerModal: React.FC<Props> = ({
  course,
  isOpen,
  onClose,
  onProgressUpdate,
}) => {
  if (!isOpen || !course) return null;

  const syllabus = course.syllabus && course.syllabus.length > 0
    ? course.syllabus
    : [
        { id: 'l1', title: '1. Foundations & Core Architectural Paradigms', duration: '45 mins', completed: true },
        { id: 'l2', title: '2. Hands-on Component Wiring and State Management', duration: '60 mins', completed: true },
        { id: 'l3', title: '3. Data Validation, Error Handling, and Resilience', duration: '75 mins', completed: false },
        { id: 'l4', title: '4. Capstone Project Integration and Production Launch', duration: '90 mins', completed: false },
      ];

  const [activeLessonIndex, setActiveLessonIndex] = useState(0);
  const [completedLessons, setCompletedLessons] = useState<string[]>(
    course.completedLessons || ['l1', 'l2']
  );

  const activeLesson = syllabus[activeLessonIndex] || syllabus[0];

  const handleToggleLessonComplete = (lessonId: string) => {
    let updated: string[];
    if (completedLessons.includes(lessonId)) {
      updated = completedLessons.filter((id) => id !== lessonId);
    } else {
      updated = [...completedLessons, lessonId];
    }
    setCompletedLessons(updated);

    const calculatedProgress = Math.round((updated.length / syllabus.length) * 100);
    onProgressUpdate(course.id, calculatedProgress, lessonId);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-slate-900 text-white p-4 sm:p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold text-blue-300 tracking-wider">
                  Interactive Classroom
                </span>
                <span className="text-slate-500">·</span>
                <span className="text-xs text-slate-300">
                  {completedLessons.length} of {syllabus.length} lessons completed
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white line-clamp-1">
                {course.title}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <span className="text-xs font-bold text-blue-400">
                {Math.round((completedLessons.length / syllabus.length) * 100)}% Complete
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Workspace Body: Video / Content on Left, Syllabus on Right */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 overflow-hidden">
          {/* Main Lesson Content */}
          <div className="md:col-span-2 p-6 overflow-y-auto border-r border-slate-100 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              {/* Simulated Lecture Media Frame */}
              <div className="aspect-video bg-gradient-to-tr from-slate-900 to-blue-950 rounded-xl overflow-hidden flex flex-col items-center justify-center p-6 text-white text-center shadow-inner relative">
                <PlayCircle className="w-14 h-14 text-blue-400 hover:text-white transition-colors cursor-pointer" />
                <h4 className="font-bold text-sm sm:text-base mt-3 max-w-md">
                  {activeLesson.title}
                </h4>
                <p className="text-xs text-slate-400 mt-1">
                  Video Lecture · {activeLesson.duration} · High-Definition Audio
                </p>
              </div>

              {/* Lesson Description */}
              <div className="space-y-2">
                <h4 className="font-bold text-sm text-slate-900">Module Study Notes</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  In this lesson, we explore foundational principles and real-world implementation requirements. Review the architectural guidelines and ensure you verify each milestone before marking the lesson as completed.
                </p>
              </div>
            </div>

            {/* Bottom Lesson Completion Control */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  Lesson Milestone
                </span>
                <span className="text-xs font-semibold text-slate-800">
                  {completedLessons.includes(activeLesson.id)
                    ? 'Completed & Recorded'
                    : 'Mark as completed to update progress'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleToggleLessonComplete(activeLesson.id)}
                className={`py-2 px-4 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer ${
                  completedLessons.includes(activeLesson.id)
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 hover:bg-emerald-200'
                    : 'bg-blue-700 text-white hover:bg-blue-800 shadow-xs'
                }`}
              >
                {completedLessons.includes(activeLesson.id) ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    <span>Completed</span>
                  </>
                ) : (
                  <>
                    <Circle className="w-4 h-4" />
                    <span>Mark Completed</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Sidebar: Syllabus & Progression */}
          <div className="p-4 bg-slate-50 overflow-y-auto space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Course Syllabus ({syllabus.length} Lessons)
            </h4>
            <div className="space-y-1.5">
              {syllabus.map((lesson: { id: string; title: string; duration: string }, idx: number) => {
                const isCurrent = idx === activeLessonIndex;
                const isDone = completedLessons.includes(lesson.id);

                return (
                  <button
                    key={lesson.id}
                    onClick={() => setActiveLessonIndex(idx)}
                    className={`w-full p-3 rounded-xl text-left text-xs transition-all flex items-start gap-2.5 cursor-pointer border ${
                      isCurrent
                        ? 'bg-white border-blue-500 shadow-xs ring-1 ring-blue-500 text-blue-950 font-bold'
                        : 'bg-white/60 border-slate-200/80 hover:bg-white text-slate-700'
                    }`}
                  >
                    <span className="mt-0.5 shrink-0">
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-300" />
                      )}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="line-clamp-2 leading-snug">{lesson.title}</div>
                      <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{lesson.duration}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
