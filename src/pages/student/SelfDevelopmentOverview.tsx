import React, { useState } from 'react';
import {
  User,
  GraduationCap,
  Code2,
  FolderGit2,
  Award,
  Target,
  Plus,
  Trash2,
  Edit2,
  Check,
  ExternalLink,
  Github,
  Calendar,
  MapPin,
  Phone,
  Mail,
  DollarSign,
  BookOpen,
  Briefcase,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EducationItem, SkillItem, ProjectItem, CertificationItem, CareerGoalItem } from '../../data/mockData';
import { Modal } from '../../components/Modal';
import { FormField } from '../../components/FormField';
import { ProfileStrength } from '../../components/ProfileStrength';
import { ConfirmationDialog } from '../../components/ConfirmationDialog';

export const SelfDevelopmentOverview: React.FC = () => {
  const {
    studentProfile,
    updateStudentProfile,
    education,
    addEducation,
    updateEducation,
    deleteEducation,
    skills,
    addSkill,
    updateSkill,
    deleteSkill,
    projects,
    addProject,
    updateProject,
    deleteProject,
    certifications,
    addCertification,
    updateCertification,
    deleteCertification,
    careerGoals,
    addCareerGoal,
    updateCareerGoal,
    deleteCareerGoal,
  } = useApp();

  // Active section tab
  const [activeTab, setActiveTab] = useState<'all' | 'personal' | 'education' | 'skills' | 'projects' | 'certifications' | 'goals'>('all');

  // Feedback Notification Toast
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 3500);
  };

  // ----------------------------------------------------
  // 1. Personal Profile State
  // ----------------------------------------------------
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: studentProfile.name || '',
    headline: studentProfile.headline || '',
    bio: studentProfile.bio || '',
    phone: studentProfile.phone || '',
    location: studentProfile.location || '',
    university: studentProfile.university || '',
    major: studentProfile.major || '',
    gpa: studentProfile.gpa !== undefined ? String(studentProfile.gpa) : '3.88',
    graduationYear: studentProfile.graduationYear !== undefined ? String(studentProfile.graduationYear) : '2026',
    targetRole: studentProfile.targetRole || '',
    targetSalary: studentProfile.targetSalary || '',
  });

  const handleOpenEditProfile = () => {
    setProfileForm({
      name: studentProfile.name || '',
      headline: studentProfile.headline || '',
      bio: studentProfile.bio || '',
      phone: studentProfile.phone || '',
      location: studentProfile.location || '',
      university: studentProfile.university || '',
      major: studentProfile.major || '',
      gpa: studentProfile.gpa !== undefined ? String(studentProfile.gpa) : '3.88',
      graduationYear: studentProfile.graduationYear !== undefined ? String(studentProfile.graduationYear) : '2026',
      targetRole: studentProfile.targetRole || '',
      targetSalary: studentProfile.targetSalary || '',
    });
    setIsEditingProfile(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileForm.name.trim()) {
      showToast('Full name is required.', 'error');
      return;
    }
    const gpaNum = profileForm.gpa ? parseFloat(profileForm.gpa) : undefined;
    if (gpaNum !== undefined && (isNaN(gpaNum) || gpaNum < 0 || gpaNum > 4.0)) {
      showToast('GPA must be between 0.00 and 4.00', 'error');
      return;
    }

    await updateStudentProfile({
      name: profileForm.name,
      headline: profileForm.headline,
      bio: profileForm.bio,
      phone: profileForm.phone,
      location: profileForm.location,
      university: profileForm.university,
      major: profileForm.major,
      gpa: gpaNum,
      graduationYear: profileForm.graduationYear ? parseInt(profileForm.graduationYear, 10) : undefined,
      targetRole: profileForm.targetRole,
      targetSalary: profileForm.targetSalary,
    });

    setIsEditingProfile(false);
    showToast('Personal profile updated successfully!');
  };

  // ----------------------------------------------------
  // 2. Education Modal State
  // ----------------------------------------------------
  const [isEduModalOpen, setIsEduModalOpen] = useState(false);
  const [editingEduId, setEditingEduId] = useState<string | null>(null);
  const [eduForm, setEduForm] = useState({
    institution: '',
    degree: '',
    fieldOfStudy: '',
    startDate: '',
    endDate: '',
    grade: '',
    activities: '',
  });

  const handleOpenAddEdu = () => {
    setEditingEduId(null);
    setEduForm({
      institution: '',
      degree: '',
      fieldOfStudy: '',
      startDate: '',
      endDate: '',
      grade: '',
      activities: '',
    });
    setIsEduModalOpen(true);
  };

  const handleOpenEditEdu = (item: EducationItem) => {
    setEditingEduId(item.id);
    setEduForm({
      institution: item.institution,
      degree: item.degree,
      fieldOfStudy: item.fieldOfStudy || '',
      startDate: item.startDate || '',
      endDate: item.endDate || '',
      grade: item.grade || '',
      activities: item.activities || '',
    });
    setIsEduModalOpen(true);
  };

  const handleSaveEdu = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eduForm.institution.trim()) {
      showToast('Institution name is required.', 'error');
      return;
    }
    if (!eduForm.degree.trim()) {
      showToast('Degree is required (e.g. B.S. in Computer Science).', 'error');
      return;
    }
    if (!eduForm.startDate) {
      showToast('Start date is required.', 'error');
      return;
    }

    if (editingEduId) {
      await updateEducation(editingEduId, eduForm);
      showToast('Education record updated!');
    } else {
      await addEducation(eduForm);
      showToast('Education record added!');
    }
    setIsEduModalOpen(false);
  };

  // ----------------------------------------------------
  // 3. Skills Modal State
  // ----------------------------------------------------
  const [isSkillModalOpen, setIsSkillModalOpen] = useState(false);
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);
  const [skillForm, setSkillForm] = useState({
    name: '',
    category: 'Frontend' as 'Frontend' | 'Backend' | 'Database' | 'DevOps' | 'Soft Skills' | 'AI / Data',
    level: 'Advanced' as 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert',
    yearsExperience: 2,
  });

  const handleOpenAddSkill = (presetName?: string, presetCat?: any) => {
    setEditingSkillId(null);
    setSkillForm({
      name: presetName || '',
      category: presetCat || 'Frontend',
      level: 'Advanced',
      yearsExperience: 2,
    });
    setIsSkillModalOpen(true);
  };

  const handleOpenEditSkill = (item: SkillItem) => {
    setEditingSkillId(item.id);
    setSkillForm({
      name: item.name,
      category: item.category,
      level: item.level,
      yearsExperience: item.yearsExperience,
    });
    setIsSkillModalOpen(true);
  };

  const handleSaveSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillForm.name.trim()) {
      showToast('Skill name is required.', 'error');
      return;
    }

    const pctMap = { Beginner: 45, Intermediate: 65, Advanced: 85, Expert: 95 };

    if (editingSkillId) {
      await updateSkill(editingSkillId, {
        name: skillForm.name.trim(),
        category: skillForm.category,
        level: skillForm.level,
        proficiency: pctMap[skillForm.level],
        yearsExperience: Number(skillForm.yearsExperience) || 1,
      });
      showToast('Skill updated!');
    } else {
      await addSkill({
        name: skillForm.name.trim(),
        category: skillForm.category,
        level: skillForm.level,
        proficiency: pctMap[skillForm.level],
        yearsExperience: Number(skillForm.yearsExperience) || 1,
      });
      showToast('Skill added to profile!');
    }
    setIsSkillModalOpen(false);
  };

  // ----------------------------------------------------
  // 4. Projects Modal State
  // ----------------------------------------------------
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [editingProjId, setEditingProjId] = useState<string | null>(null);
  const [projectForm, setProjectForm] = useState({
    title: '',
    role: '',
    description: '',
    techStack: '',
    projectUrl: '',
    githubUrl: '',
    startDate: '',
    endDate: '',
  });

  const handleOpenAddProject = () => {
    setEditingProjId(null);
    setProjectForm({
      title: '',
      role: '',
      description: '',
      techStack: '',
      projectUrl: '',
      githubUrl: '',
      startDate: '',
      endDate: '',
    });
    setIsProjectModalOpen(true);
  };

  const handleOpenEditProject = (item: ProjectItem) => {
    setEditingProjId(item.id);
    setProjectForm({
      title: item.title,
      role: item.role || '',
      description: item.description,
      techStack: Array.isArray(item.techStack) ? item.techStack.join(', ') : '',
      projectUrl: item.projectUrl || '',
      githubUrl: item.githubUrl || '',
      startDate: item.startDate || '',
      endDate: item.endDate || '',
    });
    setIsProjectModalOpen(true);
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectForm.title.trim()) {
      showToast('Project title is required.', 'error');
      return;
    }
    if (!projectForm.description.trim() || projectForm.description.length < 5) {
      showToast('Project description is required (min 5 characters).', 'error');
      return;
    }

    const tags = projectForm.techStack.split(',').map((t) => t.trim()).filter(Boolean);

    if (editingProjId) {
      await updateProject(editingProjId, {
        title: projectForm.title.trim(),
        role: projectForm.role.trim() || 'Contributor',
        description: projectForm.description.trim(),
        techStack: tags,
        projectUrl: projectForm.projectUrl.trim() || undefined,
        githubUrl: projectForm.githubUrl.trim() || undefined,
        startDate: projectForm.startDate || '',
        endDate: projectForm.endDate || '',
      });
      showToast('Project updated!');
    } else {
      await addProject({
        title: projectForm.title.trim(),
        role: projectForm.role.trim() || 'Contributor',
        description: projectForm.description.trim(),
        techStack: tags,
        projectUrl: projectForm.projectUrl.trim() || undefined,
        githubUrl: projectForm.githubUrl.trim() || undefined,
        startDate: projectForm.startDate || '',
        endDate: projectForm.endDate || '',
      });
      showToast('Project added to portfolio!');
    }
    setIsProjectModalOpen(false);
  };

  // ----------------------------------------------------
  // 5. Certifications Modal State
  // ----------------------------------------------------
  const [isCertModalOpen, setIsCertModalOpen] = useState(false);
  const [editingCertId, setEditingCertId] = useState<string | null>(null);
  const [certForm, setCertForm] = useState({
    name: '',
    issuingOrganization: '',
    issueDate: '',
    expirationDate: '',
    credentialId: '',
    credentialUrl: '',
  });

  const handleOpenAddCert = () => {
    setEditingCertId(null);
    setCertForm({
      name: '',
      issuingOrganization: '',
      issueDate: '',
      expirationDate: '',
      credentialId: '',
      credentialUrl: '',
    });
    setIsCertModalOpen(true);
  };

  const handleOpenEditCert = (item: CertificationItem) => {
    setEditingCertId(item.id);
    setCertForm({
      name: item.name,
      issuingOrganization: item.issuingOrganization,
      issueDate: item.issueDate,
      expirationDate: item.expirationDate || '',
      credentialId: item.credentialId || '',
      credentialUrl: item.credentialUrl || '',
    });
    setIsCertModalOpen(true);
  };

  const handleSaveCert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certForm.name.trim()) {
      showToast('Certification name is required.', 'error');
      return;
    }
    if (!certForm.issuingOrganization.trim()) {
      showToast('Issuing organization is required.', 'error');
      return;
    }
    if (!certForm.issueDate) {
      showToast('Issue date is required.', 'error');
      return;
    }

    if (editingCertId) {
      await updateCertification(editingCertId, {
        name: certForm.name.trim(),
        issuingOrganization: certForm.issuingOrganization.trim(),
        issueDate: certForm.issueDate,
        expirationDate: certForm.expirationDate || undefined,
        credentialId: certForm.credentialId.trim() || undefined,
        credentialUrl: certForm.credentialUrl.trim() || undefined,
      });
      showToast('Certification updated!');
    } else {
      await addCertification({
        name: certForm.name.trim(),
        issuingOrganization: certForm.issuingOrganization.trim(),
        issueDate: certForm.issueDate,
        expirationDate: certForm.expirationDate || undefined,
        credentialId: certForm.credentialId.trim() || undefined,
        credentialUrl: certForm.credentialUrl.trim() || undefined,
      });
      showToast('Certification added!');
    }
    setIsCertModalOpen(false);
  };

  // ----------------------------------------------------
  // 6. Career Goals Modal State
  // ----------------------------------------------------
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [goalForm, setGoalForm] = useState({
    targetRole: '',
    targetIndustry: '',
    preferredLocations: '',
    targetSalaryMin: '',
    targetSalaryMax: '',
    timeline: '',
  });

  const handleOpenAddGoal = () => {
    setEditingGoalId(null);
    setGoalForm({
      targetRole: '',
      targetIndustry: '',
      preferredLocations: '',
      targetSalaryMin: '',
      targetSalaryMax: '',
      timeline: '',
    });
    setIsGoalModalOpen(true);
  };

  const handleOpenEditGoal = (item: CareerGoalItem) => {
    setEditingGoalId(item.id);
    setGoalForm({
      targetRole: item.targetRole,
      targetIndustry: item.targetIndustry,
      preferredLocations: item.preferredLocations.join(', '),
      targetSalaryMin: item.targetSalaryMin !== undefined ? String(item.targetSalaryMin) : '',
      targetSalaryMax: item.targetSalaryMax !== undefined ? String(item.targetSalaryMax) : '',
      timeline: item.timeline || '',
    });
    setIsGoalModalOpen(true);
  };

  const handleSaveGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalForm.targetRole.trim()) {
      showToast('Target role is required.', 'error');
      return;
    }

    const locs = goalForm.preferredLocations.split(',').map((l) => l.trim()).filter(Boolean);

    if (editingGoalId) {
      await updateCareerGoal(editingGoalId, {
        targetRole: goalForm.targetRole.trim(),
        targetIndustry: goalForm.targetIndustry.trim() || 'Software & Tech',
        preferredLocations: locs,
        targetSalaryMin: goalForm.targetSalaryMin ? Number(goalForm.targetSalaryMin) : undefined,
        targetSalaryMax: goalForm.targetSalaryMax ? Number(goalForm.targetSalaryMax) : undefined,
        timeline: goalForm.timeline.trim() || '1-2 years',
      });
      showToast('Career trajectory updated!');
    } else {
      await addCareerGoal({
        targetRole: goalForm.targetRole.trim(),
        targetIndustry: goalForm.targetIndustry.trim() || 'Software & Tech',
        preferredLocations: locs,
        targetSalaryMin: goalForm.targetSalaryMin ? Number(goalForm.targetSalaryMin) : undefined,
        targetSalaryMax: goalForm.targetSalaryMax ? Number(goalForm.targetSalaryMax) : undefined,
        timeline: goalForm.timeline.trim() || '1-2 years',
      });
      showToast('Career goal added!');
    }
    setIsGoalModalOpen(false);
  };

  // ----------------------------------------------------
  // Deletion Confirmation Modal State
  // ----------------------------------------------------
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  const confirmDelete = (title: string, message: string, onConfirmAction: () => void) => {
    setDeleteConfirmation({
      isOpen: true,
      title,
      message,
      onConfirm: async () => {
        await onConfirmAction();
        showToast('Record deleted successfully.');
      },
    });
  };

  // Quick skills taxonomy suggestions
  const SUGGESTED_SKILLS = [
    { name: 'React', cat: 'Frontend' },
    { name: 'TypeScript', cat: 'Frontend' },
    { name: 'Node.js', cat: 'Backend' },
    { name: 'PostgreSQL', cat: 'Database' },
    { name: 'Docker', cat: 'DevOps' },
    { name: 'Python', cat: 'Backend' },
    { name: 'REST APIs', cat: 'Backend' },
    { name: 'Team Leadership', cat: 'Soft Skills' },
  ];

  return (
    <div className="space-y-8">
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
              UI-02 Career Profile &amp; Self-Development
            </h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
              FR-02 ~ FR-06
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Build your comprehensive academic, technical, and extracurricular records to power your CV and AI Job Bot.
          </p>
        </div>

        {/* Section Filter Tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto text-xs">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1.5 font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Sections
          </button>
          <button
            onClick={() => setActiveTab('personal')}
            className={`px-3 py-1.5 font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'personal' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Personal
          </button>
          <button
            onClick={() => setActiveTab('education')}
            className={`px-3 py-1.5 font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'education' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Education
          </button>
          <button
            onClick={() => setActiveTab('skills')}
            className={`px-3 py-1.5 font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'skills' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Skills
          </button>
          <button
            onClick={() => setActiveTab('projects')}
            className={`px-3 py-1.5 font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'projects' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Projects
          </button>
          <button
            onClick={() => setActiveTab('certifications')}
            className={`px-3 py-1.5 font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'certifications' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Certs
          </button>
          <button
            onClick={() => setActiveTab('goals')}
            className={`px-3 py-1.5 font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'goals' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Goals
          </button>
        </div>
      </div>

      {/* Profile Strength Card */}
      <ProfileStrength />

      {/* ==================================================== */}
      {/* 1. PERSONAL PROFILE SECTION */}
      {/* ==================================================== */}
      {(activeTab === 'all' || activeTab === 'personal') && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Personal &amp; Contact Profile</h2>
                <p className="text-xs text-slate-500">Contact information, university status, and headline</p>
              </div>
            </div>
            <button
              onClick={handleOpenEditProfile}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-700 hover:bg-blue-50 border border-blue-200 transition-colors cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Edit Details</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">Candidate</span>
              <p className="text-sm font-bold text-slate-900 mt-1">{studentProfile.name}</p>
              <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span>{studentProfile.email}</span>
              </p>
              {studentProfile.phone && (
                <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>{studentProfile.phone}</span>
                </p>
              )}
              {studentProfile.location && (
                <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{studentProfile.location}</span>
                </p>
              )}
            </div>

            <div>
              <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">Academic Record</span>
              <p className="text-sm font-bold text-slate-900 mt-1">{studentProfile.university || 'Not set'}</p>
              <p className="text-xs text-slate-600 mt-0.5">{studentProfile.major || 'Computer Science'}</p>
              <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-500">
                <span>Class of {studentProfile.graduationYear || '2026'}</span>
                <span>·</span>
                <span className="font-semibold text-slate-700">GPA: {studentProfile.gpa?.toFixed(2) || '3.88'}</span>
              </div>
            </div>

            <div>
              <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">Target Direction</span>
              <p className="text-sm font-bold text-slate-900 mt-1">{studentProfile.targetRole || 'Software Engineer'}</p>
              <p className="text-xs text-slate-600 mt-0.5 flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                <span>Target: {studentProfile.targetSalary || '$95,000 - $120,000'}</span>
              </p>
            </div>
          </div>

          <div>
            <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">Professional Headline</span>
            <p className="text-sm text-slate-800 font-medium mt-1">
              {studentProfile.headline || 'Senior Computer Science Student & Aspiring Full-Stack Engineer'}
            </p>
          </div>

          <div>
            <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">Biography &amp; Summary</span>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-1">
              {studentProfile.bio ||
                'Enthusiastic software engineering senior with a solid foundation in modern full-stack web development, clean API architecture, and database design. Looking for a Summer 2026 software engineer role.'}
            </p>
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* 2. EDUCATION SECTION */}
      {/* ==================================================== */}
      {(activeTab === 'all' || activeTab === 'education') && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Academic Education History</h2>
                <p className="text-xs text-slate-500">Degree programs, university credentials, and academic honors</p>
              </div>
            </div>
            <button
              onClick={handleOpenAddEdu}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Education</span>
            </button>
          </div>

          {education.length === 0 ? (
            <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-lg">
              <GraduationCap className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700">No education entries recorded</p>
              <p className="text-xs text-slate-500 mt-1">Add your degree details to earn +20% on profile strength.</p>
              <button
                onClick={handleOpenAddEdu}
                className="mt-3 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 border border-blue-200 rounded-md cursor-pointer"
              >
                Add Your Degree
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {education.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-900 text-sm">{item.degree}</h3>
                      {item.grade && (
                        <span className="text-xs px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                          {item.grade}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-slate-700">{item.institution}</p>
                    {item.fieldOfStudy && <p className="text-xs text-slate-500">Major: {item.fieldOfStudy}</p>}
                    <p className="text-xs text-slate-400 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>
                        {item.startDate} — {item.endDate || 'Present'}
                      </span>
                    </p>
                    {item.activities && (
                      <p className="text-xs text-slate-600 mt-1 pt-1 border-t border-slate-200/60">
                        <span className="font-semibold text-slate-700">Activities &amp; Honors:</span> {item.activities}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleOpenEditEdu(item)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50 border border-slate-200 transition-colors cursor-pointer"
                      title="Edit education"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() =>
                        confirmDelete(
                          'Delete Education Entry',
                          `Are you sure you want to delete ${item.degree} from ${item.institution}?`,
                          () => deleteEducation(item.id)
                        )
                      }
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-700 hover:bg-rose-50 border border-slate-200 transition-colors cursor-pointer"
                      title="Delete education"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================================================== */}
      {/* 3. SKILLS INVENTORY SECTION */}
      {/* ==================================================== */}
      {(activeTab === 'all' || activeTab === 'skills') && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <Code2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Technical &amp; Soft Skills Inventory</h2>
                <p className="text-xs text-slate-500">Proficiency benchmarks evaluated by employer matching bots</p>
              </div>
            </div>
            <button
              onClick={() => handleOpenAddSkill()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 transition-colors cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Skill</span>
            </button>
          </div>

          {/* Quick-add taxonomy chips */}
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-2">
              Standard Taxonomy Quick-Add:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_SKILLS.filter((s) => !skills.some((sk) => sk.name.toLowerCase() === s.name.toLowerCase())).map(
                (rec) => (
                  <button
                    key={rec.name}
                    onClick={() => handleOpenAddSkill(rec.name, rec.cat)}
                    className="text-xs bg-white text-slate-700 hover:text-blue-700 hover:border-blue-300 border border-slate-200 px-2.5 py-1 rounded-md transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3 text-slate-400" />
                    <span>{rec.name}</span>
                    <span className="text-[10px] text-slate-400">({rec.cat})</span>
                  </button>
                )
              )}
            </div>
          </div>

          {skills.length === 0 ? (
            <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-lg">
              <Code2 className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700">No skills added yet</p>
              <p className="text-xs text-slate-500 mt-1">List at least 5 skills to earn +20% on profile strength.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {skills.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-slate-300 transition-all flex items-start justify-between gap-3"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm truncate">{item.name}</span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 shrink-0">
                        {item.level}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span>{item.category}</span>
                      <span>·</span>
                      <span>{item.yearsExperience} yr{item.yearsExperience > 1 ? 's' : ''} exp</span>
                    </div>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden mt-1">
                      <div
                        className="bg-blue-600 h-full rounded-full transition-all"
                        style={{ width: `${item.proficiency}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0 ml-2">
                    <button
                      onClick={() => handleOpenEditSkill(item)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50 border border-slate-200 transition-colors cursor-pointer"
                      title="Edit skill"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() =>
                        confirmDelete(
                          'Remove Skill',
                          `Are you sure you want to remove ${item.name} from your profile?`,
                          () => deleteSkill(item.id)
                        )
                      }
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-700 hover:bg-rose-50 border border-slate-200 transition-colors cursor-pointer"
                      title="Remove skill"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================================================== */}
      {/* 4. PROJECTS PORTFOLIO SECTION */}
      {/* ==================================================== */}
      {(activeTab === 'all' || activeTab === 'projects') && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center">
                <FolderGit2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Engineering Portfolio &amp; Projects</h2>
                <p className="text-xs text-slate-500">Capstone projects, open source contributions, and web applications</p>
              </div>
            </div>
            <button
              onClick={handleOpenAddProject}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Project</span>
            </button>
          </div>

          {projects.length === 0 ? (
            <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-lg">
              <FolderGit2 className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700">No projects in portfolio</p>
              <p className="text-xs text-slate-500 mt-1">Showcase 1-2 capstone projects to earn +20% on profile strength.</p>
              <button
                onClick={handleOpenAddProject}
                className="mt-3 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 border border-blue-200 rounded-md cursor-pointer"
              >
                Add Your First Project
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {projects.map((item) => (
                <div
                  key={item.id}
                  className="p-5 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-slate-300 transition-all space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-slate-900 text-sm">{item.title}</h3>
                        {item.role && (
                          <span className="text-xs px-2 py-0.5 rounded bg-slate-200 text-slate-700 font-medium">
                            {item.role}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {item.startDate && `${item.startDate} — `}
                        {item.endDate || 'Ongoing'}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {item.githubUrl && (
                        <a
                          href={item.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-colors inline-flex items-center gap-1 text-xs"
                          title="View Repository"
                        >
                          <Github className="w-3.5 h-3.5" />
                          <span>Code</span>
                        </a>
                      )}
                      {item.projectUrl && (
                        <a
                          href={item.projectUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg text-blue-700 hover:text-blue-800 hover:bg-blue-50 border border-blue-200 transition-colors inline-flex items-center gap-1 text-xs font-semibold"
                          title="Live Demo"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Demo</span>
                        </a>
                      )}
                      <button
                        onClick={() => handleOpenEditProject(item)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50 border border-slate-200 transition-colors cursor-pointer"
                        title="Edit project"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() =>
                          confirmDelete(
                            'Delete Project',
                            `Are you sure you want to remove "${item.title}" from your portfolio?`,
                            () => deleteProject(item.id)
                          )
                        }
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-700 hover:bg-rose-50 border border-slate-200 transition-colors cursor-pointer"
                        title="Delete project"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.description}</p>

                  {item.techStack && item.techStack.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {item.techStack.map((tech, idx) => (
                        <span
                          key={idx}
                          className="text-[11px] font-medium bg-white text-slate-700 px-2 py-0.5 rounded border border-slate-200"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================================================== */}
      {/* 5. CERTIFICATIONS SECTION */}
      {/* ==================================================== */}
      {(activeTab === 'all' || activeTab === 'certifications') && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Certifications &amp; Credentials</h2>
                <p className="text-xs text-slate-500">Accredited course licenses and verified technical assessments</p>
              </div>
            </div>
            <button
              onClick={handleOpenAddCert}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Certification</span>
            </button>
          </div>

          {certifications.length === 0 ? (
            <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-lg">
              <Award className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700">No certifications recorded</p>
              <p className="text-xs text-slate-500 mt-1">Add a cloud certification or accredited badge to earn +10%.</p>
              <button
                onClick={handleOpenAddCert}
                className="mt-3 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 border border-blue-200 rounded-md cursor-pointer"
              >
                Add Certification
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {certifications.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                >
                  <div className="space-y-1">
                    <h3 className="font-bold text-slate-900 text-sm">{item.name}</h3>
                    <p className="text-xs font-semibold text-slate-700">{item.issuingOrganization}</p>
                    <p className="text-xs text-slate-500">
                      Issued: {item.issueDate} {item.expirationDate ? `· Expires: ${item.expirationDate}` : '· No Expiration'}
                    </p>
                    {item.credentialId && (
                      <p className="text-[11px] text-slate-400 font-mono">Credential ID: {item.credentialId}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {item.credentialUrl && (
                      <a
                        href={item.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg text-blue-700 hover:text-blue-800 hover:bg-blue-50 border border-blue-200 transition-colors inline-flex items-center gap-1 text-xs font-medium"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Verify</span>
                      </a>
                    )}
                    <button
                      onClick={() => handleOpenEditCert(item)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50 border border-slate-200 transition-colors cursor-pointer"
                      title="Edit certification"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() =>
                        confirmDelete(
                          'Delete Certification',
                          `Are you sure you want to remove ${item.name}?`,
                          () => deleteCertification(item.id)
                        )
                      }
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-700 hover:bg-rose-50 border border-slate-200 transition-colors cursor-pointer"
                      title="Delete certification"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================================================== */}
      {/* 6. CAREER GOALS & TRAJECTORY SECTION */}
      {/* ==================================================== */}
      {(activeTab === 'all' || activeTab === 'goals') && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-700 flex items-center justify-center">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Career Goals &amp; Trajectory</h2>
                <p className="text-xs text-slate-500">Target role, target industry, preferred locations, and development milestones</p>
              </div>
            </div>
            <button
              onClick={handleOpenAddGoal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Goal</span>
            </button>
          </div>

          {careerGoals.length === 0 ? (
            <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-lg">
              <Target className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700">No career goals set</p>
              <p className="text-xs text-slate-500 mt-1">Specify your target role and industry to earn +10%.</p>
              <button
                onClick={handleOpenAddGoal}
                className="mt-3 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 border border-blue-200 rounded-md cursor-pointer"
              >
                Set Your Career Goal
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {careerGoals.map((item) => (
                <div
                  key={item.id}
                  className="p-5 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-900 text-sm">{item.targetRole}</h3>
                      <span className="text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 font-semibold">
                        {item.targetIndustry}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-xs text-slate-600">
                      <p>
                        <span className="font-semibold text-slate-700">Timeline:</span> {item.timeline}
                      </p>
                      {(item.targetSalaryMin || item.targetSalaryMax) && (
                        <p>
                          <span className="font-semibold text-slate-700">Compensation:</span>{' '}
                          ${item.targetSalaryMin?.toLocaleString()} - ${item.targetSalaryMax?.toLocaleString()}
                        </p>
                      )}
                    </div>

                    {item.preferredLocations && item.preferredLocations.length > 0 && (
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 pt-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>Preferred Locations: {item.preferredLocations.join(' · ')}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleOpenEditGoal(item)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50 border border-slate-200 transition-colors cursor-pointer"
                      title="Edit goal"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() =>
                        confirmDelete(
                          'Delete Career Goal',
                          `Are you sure you want to delete this career goal?`,
                          () => deleteCareerGoal(item.id)
                        )
                      }
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-700 hover:bg-rose-50 border border-slate-200 transition-colors cursor-pointer"
                      title="Delete goal"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================================================== */}
      {/* MODAL 1: EDIT PERSONAL PROFILE */}
      {/* ==================================================== */}
      <Modal
        isOpen={isEditingProfile}
        onClose={() => setIsEditingProfile(false)}
        title="Edit Personal & Contact Profile"
        maxWidth="lg"
      >
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Full Name" required>
              <input
                type="text"
                required
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </FormField>
            <FormField label="Email Address">
              <input
                type="email"
                disabled
                value={studentProfile.email}
                className="w-full px-3 py-2 text-xs border border-slate-200 bg-slate-100 text-slate-500 rounded-lg"
              />
            </FormField>
            <FormField label="Phone Number">
              <input
                type="text"
                placeholder="+1 (555) 000-0000"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </FormField>
            <FormField label="Location (City, State / Remote)">
              <input
                type="text"
                placeholder="e.g. San Francisco, CA"
                value={profileForm.location}
                onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </FormField>
            <FormField label="University">
              <input
                type="text"
                value={profileForm.university}
                onChange={(e) => setProfileForm({ ...profileForm, university: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </FormField>
            <FormField label="Degree Major">
              <input
                type="text"
                value={profileForm.major}
                onChange={(e) => setProfileForm({ ...profileForm, major: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </FormField>
            <FormField label="Cumulative GPA (0.00 - 4.00)">
              <input
                type="number"
                step="0.01"
                min="0"
                max="4.0"
                value={profileForm.gpa}
                onChange={(e) => setProfileForm({ ...profileForm, gpa: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </FormField>
            <FormField label="Graduation Year">
              <input
                type="number"
                value={profileForm.graduationYear}
                onChange={(e) => setProfileForm({ ...profileForm, graduationYear: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </FormField>
            <FormField label="Target Career Role">
              <input
                type="text"
                placeholder="e.g. Full-Stack Software Engineer"
                value={profileForm.targetRole}
                onChange={(e) => setProfileForm({ ...profileForm, targetRole: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </FormField>
            <FormField label="Target Salary Range">
              <input
                type="text"
                placeholder="e.g. $95,000 - $120,000"
                value={profileForm.targetSalary}
                onChange={(e) => setProfileForm({ ...profileForm, targetSalary: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </FormField>
          </div>

          <FormField label="Professional Headline" required>
            <input
              type="text"
              required
              placeholder="e.g. Senior CS Student & Aspiring Full-Stack Software Engineer"
              value={profileForm.headline}
              onChange={(e) => setProfileForm({ ...profileForm, headline: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </FormField>

          <FormField label="Professional Bio / Personal Summary" required>
            <textarea
              rows={3}
              required
              placeholder="Detail your engineering background, academic focus, and career aspirations..."
              value={profileForm.bio}
              onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </FormField>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsEditingProfile(false)}
              className="px-4 py-2 text-xs font-semibold rounded-lg text-slate-700 hover:bg-slate-100 border border-slate-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold rounded-lg text-white bg-blue-700 hover:bg-blue-800 shadow-xs cursor-pointer"
            >
              Save Profile Changes
            </button>
          </div>
        </form>
      </Modal>

      {/* ==================================================== */}
      {/* MODAL 2: ADD / EDIT EDUCATION */}
      {/* ==================================================== */}
      <Modal
        isOpen={isEduModalOpen}
        onClose={() => setIsEduModalOpen(false)}
        title={editingEduId ? 'Edit Education Record' : 'Add Academic Education Record'}
        maxWidth="md"
      >
        <form onSubmit={handleSaveEdu} className="space-y-4">
          <FormField label="Institution / University Name" required>
            <input
              type="text"
              required
              placeholder="e.g. State University of Technology"
              value={eduForm.institution}
              onChange={(e) => setEduForm({ ...eduForm, institution: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Degree Awarded" required>
              <input
                type="text"
                required
                placeholder="e.g. B.S. in Computer Science"
                value={eduForm.degree}
                onChange={(e) => setEduForm({ ...eduForm, degree: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </FormField>
            <FormField label="Major / Field of Study">
              <input
                type="text"
                placeholder="e.g. Software Engineering"
                value={eduForm.fieldOfStudy}
                onChange={(e) => setEduForm({ ...eduForm, fieldOfStudy: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </FormField>
            <FormField label="Start Date" required>
              <input
                type="date"
                required
                value={eduForm.startDate}
                onChange={(e) => setEduForm({ ...eduForm, startDate: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </FormField>
            <FormField label="End Date (Leave blank if current)">
              <input
                type="date"
                value={eduForm.endDate}
                onChange={(e) => setEduForm({ ...eduForm, endDate: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </FormField>
          </div>

          <FormField label="Academic Result / GPA / Honors">
            <input
              type="text"
              placeholder="e.g. 3.88 / 4.00 (Dean's Honor List)"
              value={eduForm.grade}
              onChange={(e) => setEduForm({ ...eduForm, grade: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </FormField>

          <FormField label="Campus Activities & Societies">
            <textarea
              rows={2}
              placeholder="e.g. ACM Student Chapter Officer, Robotics Club Lead"
              value={eduForm.activities}
              onChange={(e) => setEduForm({ ...eduForm, activities: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </FormField>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsEduModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold rounded-lg text-slate-700 hover:bg-slate-100 border border-slate-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold rounded-lg text-white bg-blue-700 hover:bg-blue-800 shadow-xs cursor-pointer"
            >
              {editingEduId ? 'Save Changes' : 'Add Education Record'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ==================================================== */}
      {/* MODAL 3: ADD / EDIT SKILL */}
      {/* ==================================================== */}
      <Modal
        isOpen={isSkillModalOpen}
        onClose={() => setIsSkillModalOpen(false)}
        title={editingSkillId ? 'Edit Skill Record' : 'Add Technical or Soft Skill'}
        maxWidth="sm"
      >
        <form onSubmit={handleSaveSkill} className="space-y-4">
          <FormField label="Skill Name" required>
            <input
              type="text"
              required
              placeholder="e.g. React, PostgreSQL, Docker"
              value={skillForm.name}
              onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </FormField>

          <FormField label="Category">
            <select
              value={skillForm.category}
              onChange={(e) => setSkillForm({ ...skillForm, category: e.target.value as any })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              <option value="Frontend">Frontend Development</option>
              <option value="Backend">Backend Engineering</option>
              <option value="Database">Database &amp; Storage</option>
              <option value="DevOps">Cloud &amp; DevOps</option>
              <option value="AI / Data">AI &amp; Data Science</option>
              <option value="Soft Skills">Soft Skills &amp; Leadership</option>
            </select>
          </FormField>

          <FormField label="Proficiency Level">
            <select
              value={skillForm.level}
              onChange={(e) => setSkillForm({ ...skillForm, level: e.target.value as any })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              <option value="Beginner">Beginner (Foundational Knowledge)</option>
              <option value="Intermediate">Intermediate (Project Application)</option>
              <option value="Advanced">Advanced (Production Experience)</option>
              <option value="Expert">Expert (Subject Authority)</option>
            </select>
          </FormField>

          <FormField label="Years of Experience">
            <input
              type="number"
              min="0"
              max="20"
              value={skillForm.yearsExperience}
              onChange={(e) => setSkillForm({ ...skillForm, yearsExperience: parseInt(e.target.value, 10) || 0 })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </FormField>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsSkillModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold rounded-lg text-slate-700 hover:bg-slate-100 border border-slate-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold rounded-lg text-white bg-blue-700 hover:bg-blue-800 shadow-xs cursor-pointer"
            >
              {editingSkillId ? 'Update Skill' : 'Save Skill'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ==================================================== */}
      {/* MODAL 4: ADD / EDIT PROJECT */}
      {/* ==================================================== */}
      <Modal
        isOpen={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
        title={editingProjId ? 'Edit Project' : 'Add Portfolio Project'}
        maxWidth="lg"
      >
        <form onSubmit={handleSaveProject} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Project Title" required>
              <input
                type="text"
                required
                placeholder="e.g. Distributed Task Queue"
                value={projectForm.title}
                onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </FormField>
            <FormField label="Your Role">
              <input
                type="text"
                placeholder="e.g. Full-Stack Lead, Backend Developer"
                value={projectForm.role}
                onChange={(e) => setProjectForm({ ...projectForm, role: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </FormField>
          </div>

          <FormField label="Technologies & Stack (Comma-separated)" required>
            <input
              type="text"
              required
              placeholder="e.g. React, Node.js, PostgreSQL, Docker, Redis"
              value={projectForm.techStack}
              onChange={(e) => setProjectForm({ ...projectForm, techStack: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </FormField>

          <FormField label="Project Description" required>
            <textarea
              rows={3}
              required
              placeholder="Describe the architecture, engineering challenges solved, and business/academic outcomes..."
              value={projectForm.description}
              onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="GitHub Repository URL">
              <input
                type="url"
                placeholder="https://github.com/..."
                value={projectForm.githubUrl}
                onChange={(e) => setProjectForm({ ...projectForm, githubUrl: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </FormField>
            <FormField label="Live Demo URL">
              <input
                type="url"
                placeholder="https://myproject.dev"
                value={projectForm.projectUrl}
                onChange={(e) => setProjectForm({ ...projectForm, projectUrl: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </FormField>
            <FormField label="Start Date">
              <input
                type="date"
                value={projectForm.startDate}
                onChange={(e) => setProjectForm({ ...projectForm, startDate: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </FormField>
            <FormField label="End Date (Blank if ongoing)">
              <input
                type="date"
                value={projectForm.endDate}
                onChange={(e) => setProjectForm({ ...projectForm, endDate: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </FormField>
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsProjectModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold rounded-lg text-slate-700 hover:bg-slate-100 border border-slate-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold rounded-lg text-white bg-blue-700 hover:bg-blue-800 shadow-xs cursor-pointer"
            >
              {editingProjId ? 'Save Project' : 'Add Project to Portfolio'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ==================================================== */}
      {/* MODAL 5: ADD / EDIT CERTIFICATION */}
      {/* ==================================================== */}
      <Modal
        isOpen={isCertModalOpen}
        onClose={() => setIsCertModalOpen(false)}
        title={editingCertId ? 'Edit Certification' : 'Add Professional Certification'}
        maxWidth="md"
      >
        <form onSubmit={handleSaveCert} className="space-y-4">
          <FormField label="Certification Title" required>
            <input
              type="text"
              required
              placeholder="e.g. AWS Certified Solutions Architect - Associate"
              value={certForm.name}
              onChange={(e) => setCertForm({ ...certForm, name: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </FormField>

          <FormField label="Issuing Organization" required>
            <input
              type="text"
              required
              placeholder="e.g. Amazon Web Services, Cisco, Google Cloud, Meta"
              value={certForm.issuingOrganization}
              onChange={(e) => setCertForm({ ...certForm, issuingOrganization: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Issue Date" required>
              <input
                type="date"
                required
                value={certForm.issueDate}
                onChange={(e) => setCertForm({ ...certForm, issueDate: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </FormField>
            <FormField label="Expiration Date (Optional)">
              <input
                type="date"
                value={certForm.expirationDate}
                onChange={(e) => setCertForm({ ...certForm, expirationDate: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Credential ID">
              <input
                type="text"
                placeholder="e.g. AWS-SAA-90210"
                value={certForm.credentialId}
                onChange={(e) => setCertForm({ ...certForm, credentialId: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </FormField>
            <FormField label="Verification URL">
              <input
                type="url"
                placeholder="https://..."
                value={certForm.credentialUrl}
                onChange={(e) => setCertForm({ ...certForm, credentialUrl: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </FormField>
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsCertModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold rounded-lg text-slate-700 hover:bg-slate-100 border border-slate-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold rounded-lg text-white bg-blue-700 hover:bg-blue-800 shadow-xs cursor-pointer"
            >
              {editingCertId ? 'Save Certification' : 'Add Certification'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ==================================================== */}
      {/* MODAL 6: ADD / EDIT CAREER GOAL */}
      {/* ==================================================== */}
      <Modal
        isOpen={isGoalModalOpen}
        onClose={() => setIsGoalModalOpen(false)}
        title={editingGoalId ? 'Edit Career Goal' : 'Define Target Career Trajectory'}
        maxWidth="md"
      >
        <form onSubmit={handleSaveGoal} className="space-y-4">
          <FormField label="Target Job Role / Title" required>
            <input
              type="text"
              required
              placeholder="e.g. Full-Stack Software Engineer"
              value={goalForm.targetRole}
              onChange={(e) => setGoalForm({ ...goalForm, targetRole: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </FormField>

          <FormField label="Preferred Industry">
            <input
              type="text"
              placeholder="e.g. Enterprise SaaS, Cloud Computing, Fintech"
              value={goalForm.targetIndustry}
              onChange={(e) => setGoalForm({ ...goalForm, targetIndustry: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </FormField>

          <FormField label="Preferred Locations (Comma-separated)">
            <input
              type="text"
              placeholder="e.g. San Francisco, CA, Seattle, WA, Remote"
              value={goalForm.preferredLocations}
              onChange={(e) => setGoalForm({ ...goalForm, preferredLocations: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Target Min Annual Salary ($)">
              <input
                type="number"
                placeholder="95000"
                value={goalForm.targetSalaryMin}
                onChange={(e) => setGoalForm({ ...goalForm, targetSalaryMin: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </FormField>
            <FormField label="Target Max Annual Salary ($)">
              <input
                type="number"
                placeholder="120000"
                value={goalForm.targetSalaryMax}
                onChange={(e) => setGoalForm({ ...goalForm, targetSalaryMax: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </FormField>
          </div>

          <FormField label="Planned Timeline / Milestones">
            <input
              type="text"
              placeholder="e.g. Immediate post-graduation (Summer 2026)"
              value={goalForm.timeline}
              onChange={(e) => setGoalForm({ ...goalForm, timeline: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </FormField>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsGoalModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold rounded-lg text-slate-700 hover:bg-slate-100 border border-slate-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold rounded-lg text-white bg-blue-700 hover:bg-blue-800 shadow-xs cursor-pointer"
            >
              {editingGoalId ? 'Save Goal' : 'Save Career Goal'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ==================================================== */}
      {/* CONFIRMATION DIALOG FOR RECORD DELETION */}
      {/* ==================================================== */}
      <ConfirmationDialog
        isOpen={deleteConfirmation.isOpen}
        onClose={() => setDeleteConfirmation({ ...deleteConfirmation, isOpen: false })}
        onConfirm={deleteConfirmation.onConfirm}
        title={deleteConfirmation.title}
        message={deleteConfirmation.message}
        confirmLabel="Delete Record"
        isDestructive={true}
      />
    </div>
  );
};
