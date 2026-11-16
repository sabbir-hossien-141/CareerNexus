import React, { useState, useEffect } from 'react';
import { BookOpen, Plus, Star, Users, CheckCircle2, Clock, RefreshCw, AlertCircle } from 'lucide-react';
import { adminService, AdminCourseDto } from '../../services/adminService';
import { Modal } from '../../components/Modal';
import { FormField } from '../../components/FormField';

export const CourseManagement: React.FC = () => {
  const [courseList, setCourseList] = useState<AdminCourseDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    category: 'Software Engineering',
    instructor: '',
    description: '',
    price: 0,
    isFree: true,
    level: 'Beginner',
  });

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminService.getCourses();
      setCourseList(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.instructor) return;
    try {
      await adminService.createCourse({
        title: form.title,
        category: form.category,
        instructor: form.instructor,
        price: form.isFree ? 0 : form.price || 29.99,
        isFree: form.isFree,
        level: form.level,
      });
      setIsModalOpen(false);
      setForm({
        title: '',
        category: 'Software Engineering',
        instructor: '',
        description: '',
        price: 0,
        isFree: true,
        level: 'Beginner',
      });
      fetchCourses();
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to create course');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
              FR-25 Curriculum Governance
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-1">
            Curriculum &amp; Course Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Author and publish university modules, monitor student enrollments, and configure payment pricing.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={fetchCourses}
            disabled={loading}
            className="px-3 py-2 text-xs font-semibold rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Course Offering</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Course Title</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Instructor</th>
                <th className="px-5 py-3">Level</th>
                <th className="px-5 py-3">Tuition Fee</th>
                <th className="px-5 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {courseList.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-5 py-4">
                    <span className="font-bold text-slate-900 block text-xs sm:text-sm">{c.title}</span>
                    <span className="text-[11px] text-slate-400">ID: {c.id}</span>
                  </td>
                  <td className="px-5 py-4 font-medium text-slate-700">{c.category}</td>
                  <td className="px-5 py-4 font-medium text-slate-900">{c.instructor}</td>
                  <td className="px-5 py-4">
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700">
                      {c.level}
                    </span>
                  </td>
                  <td className="px-5 py-4 font-semibold text-emerald-700">
                    {c.isFree ? 'Free' : `$${(c.price || 0).toFixed(2)}`}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                      Published
                    </span>
                  </td>
                </tr>
              ))}
              {courseList.length === 0 && !loading && (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-400 text-xs">
                    No courses available in catalog.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create New University Course"
        subtitle="Publish course offering into student curriculum catalog"
      >
        <form onSubmit={handleAddCourse} className="space-y-4 text-xs">
          <FormField label="Course Title" id="cTitle" required>
            <input
              id="cTitle"
              type="text"
              required
              placeholder="e.g. Distributed Database Engineering"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-600"
            />
          </FormField>

          <div className="grid grid-cols-2 gap-3">
            <FormField label="Category" id="cat" required>
              <select
                id="cat"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-600"
              >
                <option value="Software Engineering">Software Engineering</option>
                <option value="Cloud Architecture">Cloud Architecture</option>
                <option value="DevOps & Infrastructure">DevOps &amp; Infrastructure</option>
                <option value="Artificial Intelligence">Artificial Intelligence</option>
                <option value="Career Development">Career Development</option>
              </select>
            </FormField>

            <FormField label="Tuition Pricing" id="fee" required>
              <select
                id="fee"
                value={form.isFree ? 'free' : 'paid'}
                onChange={(e) => {
                  const isF = e.target.value === 'free';
                  setForm({ ...form, isFree: isF, price: isF ? 0 : 29.99 });
                }}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-600"
              >
                <option value="free">Free for Students</option>
                <option value="paid">Paid ($29.99)</option>
              </select>
            </FormField>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <FormField label="Lead Faculty Instructor" id="inst" required>
              <input
                id="inst"
                type="text"
                required
                placeholder="Prof. Name"
                value={form.instructor}
                onChange={(e) => setForm({ ...form, instructor: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-600"
              />
            </FormField>

            <FormField label="Skill Level" id="level">
              <select
                id="level"
                value={form.level}
                onChange={(e) => setForm({ ...form, level: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-600"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </FormField>
          </div>

          <FormField label="Course Description" id="desc">
            <textarea
              id="desc"
              rows={3}
              placeholder="Outline learning outcomes, prerequisites, and syllabus..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-600"
            />
          </FormField>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold rounded-lg text-slate-700 hover:bg-slate-100 border border-slate-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white shadow-xs cursor-pointer"
            >
              Publish to Catalog
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
