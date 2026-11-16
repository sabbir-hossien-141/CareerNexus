import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  Eye,
  Sliders,
  ArrowUp,
  ArrowDown,
  Check,
  Printer,
  Sparkles,
  RotateCcw,
  Save,
  AlertTriangle,
  GraduationCap,
  Code2,
  FolderGit2,
  Award,
  Target,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { cvService, CVConfig } from '../../services/cvService';

interface SectionMeta {
  id: string;
  name: string;
  icon: React.ElementType;
  count: number;
}

export const CVBuilder: React.FC = () => {
  const {
    studentProfile,
    education,
    skills,
    projects,
    certifications,
    careerGoals,
    profileStrength,
  } = useApp();

  // State for CV Configuration
  const [cvTitle, setCvTitle] = useState('Primary Capstone Resume');
  const [summary, setSummary] = useState(
    studentProfile.summaryText || studentProfile.bio || ''
  );
  const [template, setTemplate] = useState<'modern' | 'classic' | 'compact' | 'minimal'>('modern');
  const [includePhone, setIncludePhone] = useState(true);
  const [includeGpa, setIncludeGpa] = useState(true);

  // Available sections list
  const availableSections: SectionMeta[] = [
    { id: 'summary', name: 'Professional Summary', icon: Sparkles, count: summary ? 1 : 0 },
    { id: 'education', name: 'Education Background', icon: GraduationCap, count: education.length },
    { id: 'skills', name: 'Technical & Soft Skills', icon: Code2, count: skills.length },
    { id: 'projects', name: 'Portfolio Projects', icon: FolderGit2, count: projects.length },
    { id: 'certifications', name: 'Certifications & Licenses', icon: Award, count: certifications.length },
    { id: 'goals', name: 'Career Trajectory & Goals', icon: Target, count: careerGoals.length },
  ];

  // Active section ordering
  const [sectionsOrder, setSectionsOrder] = useState<string[]>([
    'summary',
    'education',
    'skills',
    'projects',
    'certifications',
  ]);

  // Selected (visible) sections
  const [selectedSections, setSelectedSections] = useState<string[]>([
    'summary',
    'education',
    'skills',
    'projects',
    'certifications',
  ]);

  // UI state
  const [isExporting, setIsExporting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Load saved CV configuration from backend on mount
  useEffect(() => {
    let isMounted = true;
    const loadSavedCV = async () => {
      try {
        const data = await cvService.getCV();
        if (data && data.cv && isMounted) {
          if (data.cv.title) setCvTitle(data.cv.title);
          if (data.cv.summaryText) setSummary(data.cv.summaryText);
          if (data.cv.theme) setTemplate(data.cv.theme);
          if (data.cv.includePhone !== undefined) setIncludePhone(data.cv.includePhone);
          if (data.cv.includeGpa !== undefined) setIncludeGpa(data.cv.includeGpa);
          if (Array.isArray(data.cv.sectionOrder) && data.cv.sectionOrder.length > 0) {
            setSectionsOrder(data.cv.sectionOrder);
          }
          if (Array.isArray(data.cv.selectedSections) && data.cv.selectedSections.length > 0) {
            setSelectedSections(data.cv.selectedSections);
          }
        }
      } catch (err) {
        // Fallback gracefully to default state
        console.warn('Could not load CV configuration from server:', err);
      }
    };

    loadSavedCV();
    return () => {
      isMounted = false;
    };
  }, []);

  // Section Reordering
  const moveSection = (index: number, direction: 'up' | 'down') => {
    const newOrder = [...sectionsOrder];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newOrder.length) return;
    const temp = newOrder[index];
    newOrder[index] = newOrder[targetIndex];
    newOrder[targetIndex] = temp;
    setSectionsOrder(newOrder);
  };

  // Section Visibility Toggle
  const toggleSection = (sectionId: string) => {
    setSelectedSections((prev) => {
      if (prev.includes(sectionId)) {
        return prev.filter((id) => id !== sectionId);
      } else {
        const next = [...prev, sectionId];
        // Ensure it is in sectionsOrder
        if (!sectionsOrder.includes(sectionId)) {
          setSectionsOrder((order) => [...order, sectionId]);
        }
        return next;
      }
    });
  };

  // Save CV Configuration to Backend
  const handleSaveCV = async () => {
    try {
      setIsSaving(true);
      await cvService.saveCV({
        title: cvTitle,
        summaryText: summary,
        sectionOrder: sectionsOrder,
        selectedSections: selectedSections,
        theme: template,
        includePhone,
        includeGpa,
      });
      showToast('CV configuration saved successfully!');
    } catch (err: any) {
      showToast(err.message || 'Failed to save CV configuration.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // PDF Export via Backend API
  const handleExportPDF = async () => {
    try {
      setIsExporting(true);
      await cvService.downloadPDF({
        title: cvTitle,
        summaryText: summary,
        sectionOrder: sectionsOrder,
        selectedSections: selectedSections,
        theme: template,
        includePhone,
        includeGpa,
      });
      showToast('CV PDF generated and downloaded successfully!');
    } catch (err: any) {
      showToast(err.message || 'PDF generation failed. Your CV draft has been preserved.', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  // Incomplete profile detection
  const isProfileIncomplete = education.length === 0 || skills.length === 0;

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-2.5 rounded-lg text-xs font-semibold shadow-lg flex items-center gap-2 border transition-all ${
            toastMessage.type === 'success'
              ? 'bg-emerald-600 text-white border-emerald-700'
              : 'bg-rose-600 text-white border-rose-700'
          }`}
        >
          {toastMessage.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              UI-03 Dynamic CV Builder
            </h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
              FR-07 ~ FR-08
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Tailor modular sections, adjust typography themes, customize your summary, and export an A4 PDF resume.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleSaveCV}
            disabled={isSaving}
            className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 shadow-xs transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? 'Saving...' : 'Save Configuration'}</span>
          </button>

          <button
            onClick={() => window.print()}
            className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors cursor-pointer hidden sm:flex items-center gap-1.5"
            title="Open browser print preview"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>

          <button
            onClick={handleExportPDF}
            disabled={isExporting}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 text-white shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isExporting ? 'Generating PDF...' : 'Download PDF'}</span>
          </button>
        </div>
      </div>

      {/* Incomplete Profile Guidance Banner */}
      {isProfileIncomplete && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-xs font-bold text-amber-900 uppercase tracking-wider">
              Profile Incomplete — Add Details for a Stronger CV
            </h4>
            <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
              Your resume currently has {education.length} education records and {skills.length} skills. We recommend
              adding at least 1 degree and 3-5 technical skills in Self-Development so recruiters can evaluate your
              candidacy.
            </p>
          </div>
        </div>
      )}

      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* ==================================================== */}
        {/* LEFT COLUMN (4 Cols): Controls, Toggles & Editor */}
        {/* ==================================================== */}
        <div className="lg:col-span-5 space-y-5">
          {/* Section 1: Template and Layout Toggle */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-blue-700" />
              <span>Layout &amp; Styling Options</span>
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Visual Template
              </label>
              <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg text-xs font-semibold">
                <button
                  onClick={() => setTemplate('modern')}
                  className={`py-1.5 rounded-md transition-colors cursor-pointer text-center ${
                    template === 'modern' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Modern
                </button>
                <button
                  onClick={() => setTemplate('classic')}
                  className={`py-1.5 rounded-md transition-colors cursor-pointer text-center ${
                    template === 'classic' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Classic
                </button>
                <button
                  onClick={() => setTemplate('compact')}
                  className={`py-1.5 rounded-md transition-colors cursor-pointer text-center ${
                    template === 'compact' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Compact
                </button>
                <button
                  onClick={() => setTemplate('minimal')}
                  className={`py-1.5 rounded-md transition-colors cursor-pointer text-center ${
                    template === 'minimal' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Minimal
                </button>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeGpa}
                  onChange={(e) => setIncludeGpa(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-slate-700 font-medium">Include Academic GPA on Resume</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includePhone}
                  onChange={(e) => setIncludePhone(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-slate-700 font-medium">Display Phone Contact Details</span>
              </label>
            </div>
          </div>

          {/* Section 2: Section Selection & Ordering */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-blue-700" />
                <span>Section Selection &amp; Ordering</span>
              </h3>
              <span className="text-[11px] text-slate-400">
                {selectedSections.length} of {availableSections.length} enabled
              </span>
            </div>

            <p className="text-xs text-slate-500">
              Toggle sections to show on the resume and click the arrows to reorder their hierarchy.
            </p>

            <div className="space-y-2">
              {sectionsOrder.map((sectionId, idx) => {
                const meta = availableSections.find((s) => s.id === sectionId);
                if (!meta) return null;
                const IconComponent = meta.icon;
                const isSelected = selectedSections.includes(sectionId);

                return (
                  <div
                    key={sectionId}
                    className={`p-2.5 rounded-lg border transition-all flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-slate-50/70 border-slate-200'
                        : 'bg-white border-dashed border-slate-200 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSection(sectionId)}
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                        id={`check-${sectionId}`}
                      />
                      <IconComponent className={`w-4 h-4 shrink-0 ${isSelected ? 'text-blue-700' : 'text-slate-400'}`} />
                      <label
                        htmlFor={`check-${sectionId}`}
                        className="text-xs font-semibold text-slate-800 cursor-pointer truncate"
                      >
                        {meta.name}
                      </label>
                      <span className="text-[10px] text-slate-400">({meta.count})</span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => moveSection(idx, 'up')}
                        disabled={idx === 0}
                        className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-200 disabled:opacity-20 cursor-pointer"
                        title="Move section up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => moveSection(idx, 'down')}
                        disabled={idx === sectionsOrder.length - 1}
                        className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-200 disabled:opacity-20 cursor-pointer"
                        title="Move section down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 3: Professional Summary Editor */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-blue-700" />
                <span>Custom Professional Summary</span>
              </h3>
              <button
                onClick={() => setSummary(studentProfile.bio || '')}
                className="text-[11px] text-blue-700 hover:text-blue-800 font-semibold cursor-pointer flex items-center gap-1"
                title="Reset to your profile bio"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset to Bio</span>
              </button>
            </div>

            <textarea
              rows={4}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full p-2.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none leading-relaxed"
              placeholder="Tailor a 2-3 sentence overview of your technical background, capstone projects, and career focus..."
            />

            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>{summary.length} characters</span>
              <span>Updates live in the preview</span>
            </div>
          </div>
        </div>

        {/* ==================================================== */}
        {/* RIGHT COLUMN (7 Cols): A4 Live Document Preview */}
        {/* ==================================================== */}
        <div className="lg:col-span-7">
          <div className="bg-slate-100 p-4 sm:p-6 rounded-2xl border border-slate-300 flex flex-col items-center">
            {/* Sheet Sub-Header */}
            <div className="w-full max-w-2xl flex items-center justify-between text-xs text-slate-500 mb-3 px-1">
              <span className="font-semibold text-slate-700">Live Preview — A4 Standard Document</span>
              <span className="bg-slate-200 px-2 py-0.5 rounded text-[11px] font-mono">
                Theme: {template.toUpperCase()}
              </span>
            </div>

            {/* The A4 Resume Sheet */}
            <div
              id="printable-cv"
              className={`w-full max-w-2xl bg-white text-slate-900 shadow-xl border border-slate-300 p-8 sm:p-10 font-sans space-y-5 text-xs leading-relaxed transition-all ${
                template === 'compact' ? 'space-y-3.5 p-6 text-[11px]' : ''
              }`}
            >
              {/* CV Header */}
              <div
                className={`border-b-2 pb-3.5 ${
                  template === 'classic'
                    ? 'border-slate-800'
                    : template === 'compact'
                    ? 'border-slate-900'
                    : 'border-blue-700'
                }`}
              >
                <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tight">
                  {studentProfile.name || 'Candidate Name'}
                </h1>
                <p
                  className={`text-xs font-bold uppercase tracking-wider mt-0.5 ${
                    template === 'classic' ? 'text-slate-700' : 'text-blue-800'
                  }`}
                >
                  {studentProfile.headline || 'Full-Stack Software Engineer'}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600">
                  <span>{studentProfile.email}</span>
                  {includePhone && studentProfile.phone && (
                    <>
                      <span>·</span>
                      <span>{studentProfile.phone}</span>
                    </>
                  )}
                  {studentProfile.location && (
                    <>
                      <span>·</span>
                      <span>{studentProfile.location}</span>
                    </>
                  )}
                </div>
              </div>

              {/* Dynamic Ordered Sections */}
              {sectionsOrder.map((sectionKey) => {
                if (!selectedSections.includes(sectionKey)) return null;

                // 1. Professional Summary
                if (sectionKey === 'summary' && summary) {
                  return (
                    <div key="summary" className="space-y-1">
                      <h2
                        className={`text-xs font-bold uppercase tracking-wider border-b pb-1 ${
                          template === 'classic'
                            ? 'text-slate-900 border-slate-300'
                            : 'text-blue-900 border-blue-200'
                        }`}
                      >
                        Professional Summary
                      </h2>
                      <p className="text-slate-700 leading-normal pt-0.5">{summary}</p>
                    </div>
                  );
                }

                // 2. Education Background
                if (sectionKey === 'education') {
                  return (
                    <div key="education" className="space-y-2.5">
                      <h2
                        className={`text-xs font-bold uppercase tracking-wider border-b pb-1 ${
                          template === 'classic'
                            ? 'text-slate-900 border-slate-300'
                            : 'text-blue-900 border-blue-200'
                        }`}
                      >
                        Education Background
                      </h2>
                      {education.length === 0 ? (
                        <p className="text-[11px] text-slate-400 italic">No education recorded in profile.</p>
                      ) : (
                        <div className="space-y-3">
                          {education.map((edu) => (
                            <div key={edu.id} className="space-y-0.5">
                              <div className="flex items-baseline justify-between">
                                <span className="font-bold text-slate-900">{edu.institution}</span>
                                <span className="text-[11px] text-slate-500">
                                  {edu.startDate} – {edu.endDate || 'Present'}
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-slate-700">
                                <span>
                                  {edu.degree} {edu.fieldOfStudy ? `in ${edu.fieldOfStudy}` : ''}
                                </span>
                                {includeGpa && edu.grade && (
                                  <span className="font-semibold text-slate-900 text-[11px]">
                                    {edu.grade}
                                  </span>
                                )}
                              </div>
                              {edu.activities && (
                                <p className="text-[11px] text-slate-500 mt-0.5 leading-tight">
                                  Activities &amp; Honors: {edu.activities}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }

                // 3. Technical & Professional Skills
                if (sectionKey === 'skills') {
                  return (
                    <div key="skills" className="space-y-2">
                      <h2
                        className={`text-xs font-bold uppercase tracking-wider border-b pb-1 ${
                          template === 'classic'
                            ? 'text-slate-900 border-slate-300'
                            : 'text-blue-900 border-blue-200'
                        }`}
                      >
                        Technical &amp; Professional Skills
                      </h2>
                      {skills.length === 0 ? (
                        <p className="text-[11px] text-slate-400 italic">No skills listed in profile.</p>
                      ) : (
                        <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-slate-800 pt-0.5">
                          {skills.map((s) => (
                            <div key={s.id} className="flex items-center gap-1.5">
                              <span className="font-semibold">{s.name}</span>
                              <span className="text-[10px] text-slate-400">({s.level})</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }

                // 4. Projects & Engineering Portfolio
                if (sectionKey === 'projects') {
                  return (
                    <div key="projects" className="space-y-3">
                      <h2
                        className={`text-xs font-bold uppercase tracking-wider border-b pb-1 ${
                          template === 'classic'
                            ? 'text-slate-900 border-slate-300'
                            : 'text-blue-900 border-blue-200'
                        }`}
                      >
                        Key Projects &amp; Software Architecture
                      </h2>
                      {projects.length === 0 ? (
                        <p className="text-[11px] text-slate-400 italic">No portfolio projects added.</p>
                      ) : (
                        <div className="space-y-3">
                          {projects.map((p) => (
                            <div key={p.id} className="space-y-1">
                              <div className="flex items-baseline justify-between">
                                <span className="font-bold text-slate-900">{p.title}</span>
                                <span className="text-[11px] text-slate-500">
                                  {p.startDate} – {p.endDate || 'Ongoing'}
                                </span>
                              </div>
                              {p.role && <p className="font-medium text-blue-900 text-[11px]">{p.role}</p>}
                              <p className="text-slate-700 leading-normal">{p.description}</p>
                              {p.techStack && p.techStack.length > 0 && (
                                <p className="text-[10px] text-slate-500 font-mono">
                                  Technologies: {Array.isArray(p.techStack) ? p.techStack.join(', ') : p.techStack}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }

                // 5. Certifications & Credentials
                if (sectionKey === 'certifications') {
                  return (
                    <div key="certifications" className="space-y-2">
                      <h2
                        className={`text-xs font-bold uppercase tracking-wider border-b pb-1 ${
                          template === 'classic'
                            ? 'text-slate-900 border-slate-300'
                            : 'text-blue-900 border-blue-200'
                        }`}
                      >
                        Certifications &amp; Credentials
                      </h2>
                      {certifications.length === 0 ? (
                        <p className="text-[11px] text-slate-400 italic">No certifications listed.</p>
                      ) : (
                        <div className="space-y-2 pt-0.5">
                          {certifications.map((c) => (
                            <div key={c.id} className="flex items-baseline justify-between">
                              <div>
                                <span className="font-bold text-slate-900">{c.name}</span>
                                <span className="text-[11px] text-slate-600 block">
                                  {c.issuingOrganization}
                                  {c.credentialId ? ` · ID: ${c.credentialId}` : ''}
                                </span>
                              </div>
                              <span className="text-[11px] text-slate-500 shrink-0">
                                Issued {c.issueDate}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }

                // 6. Career Goals (Optional)
                if (sectionKey === 'goals' && careerGoals.length > 0) {
                  return (
                    <div key="goals" className="space-y-2">
                      <h2
                        className={`text-xs font-bold uppercase tracking-wider border-b pb-1 ${
                          template === 'classic'
                            ? 'text-slate-900 border-slate-300'
                            : 'text-blue-900 border-blue-200'
                        }`}
                      >
                        Target Career Trajectory
                      </h2>
                      <div className="space-y-1.5 pt-0.5">
                        {careerGoals.map((g) => (
                          <div key={g.id}>
                            <span className="font-bold text-slate-900">{g.targetRole}</span>
                            <span className="text-[11px] text-slate-600 block">
                              {g.targetIndustry} · Timeline: {g.timeline}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                }

                return null;
              })}

              {/* Resume Sheet Footer */}
              <div className="pt-4 border-t border-slate-200 text-center text-[10px] text-slate-400">
                <span>{studentProfile.name} · Curriculum Vitae · Generated via CareerNexus</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
