import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';
import {
  UserProfile,
  EducationItem,
  SkillItem,
  ProjectItem,
  CertificationItem,
  CareerGoalItem,
  JobItem,
  JobApplicationItem,
  CourseItem,
  INITIAL_STUDENT_PROFILE,
  INITIAL_EDUCATION,
  INITIAL_SKILLS,
  INITIAL_PROJECTS,
  INITIAL_CERTIFICATIONS,
  INITIAL_CAREER_GOALS,
  INITIAL_JOBS,
  INITIAL_APPLICATIONS,
  INITIAL_COURSES,
  INITIAL_USERS_MANAGEMENT,
} from '../data/mockData';
import { calculateProfileStrength, ProfileStrengthResult } from '../utils/profileStrength';
import { profileService } from '../services/profileService';
import { isJwtExpired, refreshDemoSessionToken } from '../services/api';

export type UserRole = 'STUDENT' | 'COMPANY' | 'ADMIN' | 'OWNER' | 'GATEWAY';
export type StudentMode = 'self_development' | 'job_seeker';

interface AppContextType {
  currentUser: UserProfile;
  currentRole: UserRole;
  studentMode: StudentMode;
  setStudentMode: (mode: StudentMode) => void;
  switchRole: (role: UserRole) => void;

  // Student Profile Data
  studentProfile: UserProfile;
  updateStudentProfile: (fields: Partial<UserProfile>) => Promise<void>;

  education: EducationItem[];
  addEducation: (item: Omit<EducationItem, 'id'>) => Promise<void>;
  updateEducation: (id: string, item: Partial<EducationItem>) => Promise<void>;
  deleteEducation: (id: string) => Promise<void>;

  skills: SkillItem[];
  addSkill: (item: Omit<SkillItem, 'id'>) => Promise<void>;
  updateSkill: (id: string, item: Partial<SkillItem>) => Promise<void>;
  deleteSkill: (id: string) => Promise<void>;

  projects: ProjectItem[];
  addProject: (item: Omit<ProjectItem, 'id'>) => Promise<void>;
  updateProject: (id: string, item: Partial<ProjectItem>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;

  certifications: CertificationItem[];
  addCertification: (item: Omit<CertificationItem, 'id'>) => Promise<void>;
  updateCertification: (id: string, item: Partial<CertificationItem>) => Promise<void>;
  deleteCertification: (id: string) => Promise<void>;

  careerGoals: CareerGoalItem[];
  addCareerGoal: (item: Omit<CareerGoalItem, 'id'>) => Promise<void>;
  updateCareerGoal: (id: string, item: Partial<CareerGoalItem>) => Promise<void>;
  deleteCareerGoal: (id: string) => Promise<void>;

  // Jobs & Applications
  jobs: JobItem[];
  addJob: (job: Omit<JobItem, 'id' | 'postedAt' | 'applicantsCount'>) => void;
  updateJobStatus: (id: string, status: JobItem['status']) => void;
  savedJobIds: string[];
  toggleSaveJob: (jobId: string) => void;
  applications: JobApplicationItem[];
  submitApplication: (jobId: string, coverLetter: string) => { success: boolean; message: string };
  updateApplicationStatus: (appId: string, status: JobApplicationItem['status'], notes?: string) => void;

  // Courses
  courses: CourseItem[];
  enrollCourse: (courseId: string) => void;
  updateCourseProgress: (courseId: string, progress: number) => void;

  // Administration
  users: typeof INITIAL_USERS_MANAGEMENT;
  toggleUserStatus: (userId: string) => void;

  // Metrics & Calculated values
  profileStrength: ProfileStrengthResult;
  activeJobToApply: JobItem | null;
  setActiveJobToApply: (job: JobItem | null) => void;
  isLoadingProfile: boolean;
  refreshProfile: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentRole, setCurrentRole] = useState<UserRole>('STUDENT');
  const [studentMode, setStudentMode] = useState<StudentMode>('self_development');

  // Data State
  const [studentProfile, setStudentProfile] = useState<UserProfile>(INITIAL_STUDENT_PROFILE);
  const [education, setEducation] = useState<EducationItem[]>(INITIAL_EDUCATION);
  const [skills, setSkills] = useState<SkillItem[]>(INITIAL_SKILLS);
  const [projects, setProjects] = useState<ProjectItem[]>(INITIAL_PROJECTS);
  const [certifications, setCertifications] = useState<CertificationItem[]>(INITIAL_CERTIFICATIONS);
  const [careerGoals, setCareerGoals] = useState<CareerGoalItem[]>(INITIAL_CAREER_GOALS);
  const [jobs, setJobs] = useState<JobItem[]>(INITIAL_JOBS);
  const [savedJobIds, setSavedJobIds] = useState<string[]>(['job_1', 'job_4']);
  const [applications, setApplications] = useState<JobApplicationItem[]>(INITIAL_APPLICATIONS);
  const [courses, setCourses] = useState<CourseItem[]>(INITIAL_COURSES);
  const [users, setUsers] = useState(INITIAL_USERS_MANAGEMENT);
  const [activeJobToApply, setActiveJobToApply] = useState<JobItem | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState<boolean>(false);

  // Sync with backend API if token is present
  const refreshProfile = async () => {
    if (currentRole !== 'STUDENT') return;
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;

    // Ensure active token is present and not an expired JWT
    localStorage.setItem('careernexus_role', currentRole);
    let token = localStorage.getItem('careernexus_token');
    if (token && isJwtExpired(token)) {
      localStorage.removeItem('careernexus_token');
      token = null;
    }
    if (!token) {
      token = await refreshDemoSessionToken();
    }
    if (!token) return;
    try {
      setIsLoadingProfile(true);
      const data = await profileService.getProfile();
      if (data) {
        setStudentProfile((prev) => ({
          ...prev,
          name: data.fullName || prev.name,
          headline: data.headline || prev.headline,
          bio: data.bio || prev.bio,
          phone: data.phone || prev.phone,
          location: data.location || prev.location,
          university: data.university || prev.university,
          major: data.major || prev.major,
          graduationYear: data.graduationYear || prev.graduationYear,
          gpa: data.gpa || prev.gpa,
          targetRole: data.targetRole || prev.targetRole,
          targetSalary: data.targetSalary || prev.targetSalary,
          summaryText: data.summaryText || prev.summaryText,
        }));

        if (Array.isArray(data.education) && data.education.length > 0) {
          setEducation(
            data.education.map((e) => ({
              id: e.id,
              institution: e.institution,
              degree: e.degree,
              fieldOfStudy: e.fieldOfStudy || '',
              startDate: e.startDate ? String(e.startDate).substring(0, 10) : '',
              endDate: e.endDate ? String(e.endDate).substring(0, 10) : '',
              grade: e.grade || '',
              activities: e.activities || '',
            }))
          );
        }

        if (Array.isArray(data.skills) && data.skills.length > 0) {
          setSkills(
            data.skills.map((s) => ({
              id: s.id,
              name: s.name,
              category: (s.category || 'Technical') as any,
              proficiency: s.proficiency === 'EXPERT' ? 95 : s.proficiency === 'ADVANCED' ? 85 : s.proficiency === 'INTERMEDIATE' ? 65 : 45,
              level: (s.proficiency ? s.proficiency.charAt(0) + s.proficiency.slice(1).toLowerCase() : 'Intermediate') as any,
              yearsExperience: s.yearsExperience || 1,
            }))
          );
        }

        if (Array.isArray(data.projects) && data.projects.length > 0) {
          setProjects(
            data.projects.map((p) => ({
              id: p.id,
              title: p.title,
              role: p.role || 'Contributor',
              description: p.description || '',
              techStack: Array.isArray(p.techStack) ? p.techStack : [],
              projectUrl: p.projectUrl || '',
              githubUrl: p.githubUrl || '',
              startDate: p.startDate ? String(p.startDate).substring(0, 10) : '',
              endDate: p.endDate ? String(p.endDate).substring(0, 10) : '',
            }))
          );
        }

        if (Array.isArray(data.certifications) && data.certifications.length > 0) {
          setCertifications(
            data.certifications.map((c) => ({
              id: c.id,
              name: c.name,
              issuingOrganization: c.issuingOrganization,
              issueDate: c.issueDate ? String(c.issueDate).substring(0, 10) : '',
              expirationDate: c.expirationDate ? String(c.expirationDate).substring(0, 10) : undefined,
              credentialId: c.credentialId || '',
              credentialUrl: c.credentialUrl || '',
            }))
          );
        }

        if (Array.isArray(data.careerGoals) && data.careerGoals.length > 0) {
          setCareerGoals(
            data.careerGoals.map((g) => ({
              id: g.id,
              targetRole: g.targetRole,
              targetIndustry: g.targetIndustry || '',
              preferredLocations: Array.isArray(g.preferredLocations) ? g.preferredLocations : [],
              targetSalaryMin: g.targetSalaryMin,
              targetSalaryMax: g.targetSalaryMax,
              timeline: g.timeline || '',
            }))
          );
        }
      }
    } catch (err) {
      // In development fallback, mock state is preserved
      console.warn('Profile sync warning:', err);
    } finally {
      setIsLoadingProfile(false);
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      localStorage.setItem('careernexus_role', currentRole);
    }
    if (currentRole === 'STUDENT') {
      refreshProfile();
    }
  }, [currentRole]);

  // Derive current user based on active role
  const currentUser = useMemo<UserProfile>(() => {
    switch (currentRole) {
      case 'COMPANY':
        return {
          id: 'usr_company_01',
          name: 'Sarah Jenkins',
          email: 'recruiter@techcorp.com',
          role: 'COMPANY',
          headline: 'Senior Technical Talent Partner at TechCorp Solutions',
          avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
          location: 'Seattle, WA',
        };
      case 'ADMIN':
        return {
          id: 'usr_admin_01',
          name: 'Prof. David Vance',
          email: 'admin@careernexus.edu',
          role: 'ADMIN',
          headline: 'Dean of Computing & Academic Industry Liaison',
          avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80',
          location: 'Career Services Center',
        };
      case 'OWNER':
        return {
          id: 'usr_owner_01',
          name: 'Elena Rostova',
          email: 'owner@careernexus.edu',
          role: 'OWNER',
          headline: 'Platform Chancellor & CareerNexus Executive Director',
          avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
          location: 'Executive Boardroom',
        };
      case 'GATEWAY':
        return {
          id: 'usr_gateway_01',
          name: 'NexusPay Sandbox Gateway',
          email: 'gateway@nexuspay.network',
          role: 'GATEWAY',
          headline: 'Automated Payment Settlement Protocol',
          avatar: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=150&auto=format&fit=crop&q=80',
          location: 'Payment Network Bridge',
        };
      case 'STUDENT':
      default:
        return studentProfile;
    }
  }, [currentRole, studentProfile]);

  // Deterministic profile strength calculation
  const profileStrength = useMemo<ProfileStrengthResult>(() => {
    return calculateProfileStrength({
      personalProfile: {
        fullName: studentProfile.name,
        headline: studentProfile.headline,
        bio: studentProfile.bio,
        phone: studentProfile.phone,
        location: studentProfile.location,
        university: studentProfile.university,
        major: studentProfile.major,
        gpa: studentProfile.gpa,
        graduationYear: studentProfile.graduationYear,
        targetRole: studentProfile.targetRole,
        targetSalary: studentProfile.targetSalary,
      },
      education,
      skills,
      projects,
      certifications,
      careerGoals,
    });
  }, [studentProfile, education, skills, projects, certifications, careerGoals]);

  const switchRole = (role: UserRole) => {
    setCurrentRole(role);
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
    localStorage.setItem('careernexus_role', role);
    if (role === 'COMPANY') {
      localStorage.setItem('careernexus_token', 'demo-jwt-company-token');
    } else if (role === 'STUDENT') {
      localStorage.setItem('careernexus_token', 'demo-jwt-student-token');
    } else if (role === 'ADMIN') {
      localStorage.setItem('careernexus_token', 'demo-jwt-admin-token');
    } else if (role === 'OWNER') {
      localStorage.setItem('careernexus_token', 'demo-jwt-owner-token');
    }
  };

  // ----------------------------------------------------
  // Profile CRUD Actions
  // ----------------------------------------------------
  const updateStudentProfile = async (fields: Partial<UserProfile>) => {
    setStudentProfile((prev) => ({ ...prev, ...fields }));
    try {
      await profileService.updateProfile({
        fullName: fields.name,
        phone: fields.phone,
        headline: fields.headline,
        bio: fields.bio,
        university: fields.university,
        major: fields.major,
        gpa: fields.gpa,
        graduationYear: fields.graduationYear,
        targetRole: fields.targetRole,
        targetSalary: fields.targetSalary,
        location: fields.location,
        summaryText: fields.summaryText,
      });
    } catch (err) {
      console.warn('Backend updateProfile sync:', err);
    }
  };

  const addEducation = async (item: Omit<EducationItem, 'id'>) => {
    const tempId = `edu_${Date.now()}`;
    const newItem: EducationItem = { ...item, id: tempId };
    setEducation((prev) => [newItem, ...prev]);
    try {
      const created = await profileService.addEducation({
        institution: item.institution,
        degree: item.degree,
        fieldOfStudy: item.fieldOfStudy,
        startDate: item.startDate,
        endDate: item.endDate || undefined,
        grade: item.grade,
        activities: item.activities,
      });
      if (created && created.id) {
        setEducation((prev) => prev.map((e) => (e.id === tempId ? { ...e, id: created.id } : e)));
      }
    } catch (err) {
      console.warn('Backend addEducation sync:', err);
    }
  };

  const updateEducation = async (id: string, item: Partial<EducationItem>) => {
    setEducation((prev) => prev.map((e) => (e.id === id ? { ...e, ...item } : e)));
    try {
      await profileService.updateEducation(id, item as any);
    } catch (err) {
      console.warn('Backend updateEducation sync:', err);
    }
  };

  const deleteEducation = async (id: string) => {
    setEducation((prev) => prev.filter((e) => e.id !== id));
    try {
      await profileService.deleteEducation(id);
    } catch (err) {
      console.warn('Backend deleteEducation sync:', err);
    }
  };

  const addSkill = async (item: Omit<SkillItem, 'id'>) => {
    const tempId = `sk_${Date.now()}`;
    const newItem: SkillItem = { ...item, id: tempId };
    setSkills((prev) => [...prev, newItem]);
    try {
      const created = await profileService.addSkill({
        name: item.name,
        category: item.category,
        proficiency: (item.level?.toUpperCase() as any) || 'ADVANCED',
        yearsExperience: item.yearsExperience,
      });
      if (created && created.id) {
        setSkills((prev) => prev.map((s) => (s.id === tempId ? { ...s, id: created.id } : s)));
      }
    } catch (err) {
      console.warn('Backend addSkill sync:', err);
    }
  };

  const updateSkill = async (id: string, item: Partial<SkillItem>) => {
    setSkills((prev) => prev.map((s) => (s.id === id ? { ...s, ...item } : s)));
    try {
      await profileService.updateSkill(id, {
        ...(item.name && { name: item.name }),
        ...(item.category && { category: item.category }),
        ...(item.level && { proficiency: item.level.toUpperCase() as any }),
        ...(item.yearsExperience !== undefined && { yearsExperience: item.yearsExperience }),
      });
    } catch (err) {
      console.warn('Backend updateSkill sync:', err);
    }
  };

  const deleteSkill = async (id: string) => {
    setSkills((prev) => prev.filter((s) => s.id !== id));
    try {
      await profileService.deleteSkill(id);
    } catch (err) {
      console.warn('Backend deleteSkill sync:', err);
    }
  };

  const addProject = async (item: Omit<ProjectItem, 'id'>) => {
    const tempId = `proj_${Date.now()}`;
    const newItem: ProjectItem = { ...item, id: tempId };
    setProjects((prev) => [newItem, ...prev]);
    try {
      const created = await profileService.addProject({
        title: item.title,
        role: item.role,
        description: item.description,
        techStack: item.techStack,
        projectUrl: item.projectUrl,
        githubUrl: item.githubUrl,
        startDate: item.startDate,
        endDate: item.endDate,
      });
      if (created && created.id) {
        setProjects((prev) => prev.map((p) => (p.id === tempId ? { ...p, id: created.id } : p)));
      }
    } catch (err) {
      console.warn('Backend addProject sync:', err);
    }
  };

  const updateProject = async (id: string, item: Partial<ProjectItem>) => {
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, ...item } : p)));
    try {
      await profileService.updateProject(id, item as any);
    } catch (err) {
      console.warn('Backend updateProject sync:', err);
    }
  };

  const deleteProject = async (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    try {
      await profileService.deleteProject(id);
    } catch (err) {
      console.warn('Backend deleteProject sync:', err);
    }
  };

  const addCertification = async (item: Omit<CertificationItem, 'id'>) => {
    const tempId = `cert_${Date.now()}`;
    const newItem: CertificationItem = { ...item, id: tempId };
    setCertifications((prev) => [newItem, ...prev]);
    try {
      const created = await profileService.addCertification({
        name: item.name,
        issuingOrganization: item.issuingOrganization,
        issueDate: item.issueDate,
        expirationDate: item.expirationDate,
        credentialId: item.credentialId,
        credentialUrl: item.credentialUrl,
      });
      if (created && created.id) {
        setCertifications((prev) => prev.map((c) => (c.id === tempId ? { ...c, id: created.id } : c)));
      }
    } catch (err) {
      console.warn('Backend addCertification sync:', err);
    }
  };

  const updateCertification = async (id: string, item: Partial<CertificationItem>) => {
    setCertifications((prev) => prev.map((c) => (c.id === id ? { ...c, ...item } : c)));
    try {
      await profileService.updateCertification(id, item as any);
    } catch (err) {
      console.warn('Backend updateCertification sync:', err);
    }
  };

  const deleteCertification = async (id: string) => {
    setCertifications((prev) => prev.filter((c) => c.id !== id));
    try {
      await profileService.deleteCertification(id);
    } catch (err) {
      console.warn('Backend deleteCertification sync:', err);
    }
  };

  const addCareerGoal = async (item: Omit<CareerGoalItem, 'id'>) => {
    const tempId = `goal_${Date.now()}`;
    const newItem: CareerGoalItem = { ...item, id: tempId };
    setCareerGoals((prev) => [newItem, ...prev]);
    try {
      const created = await profileService.addCareerGoal({
        targetRole: item.targetRole,
        targetIndustry: item.targetIndustry,
        preferredLocations: item.preferredLocations,
        targetSalaryMin: item.targetSalaryMin,
        targetSalaryMax: item.targetSalaryMax,
        timeline: item.timeline,
      });
      if (created && created.id) {
        setCareerGoals((prev) => prev.map((g) => (g.id === tempId ? { ...g, id: created.id } : g)));
      }
    } catch (err) {
      console.warn('Backend addCareerGoal sync:', err);
    }
  };

  const updateCareerGoal = async (id: string, item: Partial<CareerGoalItem>) => {
    setCareerGoals((prev) => prev.map((g) => (g.id === id ? { ...g, ...item } : g)));
    try {
      await profileService.updateCareerGoal(id, item as any);
    } catch (err) {
      console.warn('Backend updateCareerGoal sync:', err);
    }
  };

  const deleteCareerGoal = async (id: string) => {
    setCareerGoals((prev) => prev.filter((g) => g.id !== id));
    try {
      await profileService.deleteCareerGoal(id);
    } catch (err) {
      console.warn('Backend deleteCareerGoal sync:', err);
    }
  };

  // ----------------------------------------------------
  // Jobs & Applications Actions
  // ----------------------------------------------------
  const addJob = (jobData: Omit<JobItem, 'id' | 'postedAt' | 'applicantsCount'>) => {
    const newJob: JobItem = {
      ...jobData,
      id: `job_${Date.now()}`,
      postedAt: new Date().toISOString().split('T')[0],
      applicantsCount: 0,
    };
    setJobs((prev) => [newJob, ...prev]);
  };

  const updateJobStatus = (id: string, status: JobItem['status']) => {
    setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, status } : j)));
  };

  const toggleSaveJob = (jobId: string) => {
    setSavedJobIds((prev) =>
      prev.includes(jobId) ? prev.filter((id) => id !== jobId) : [...prev, jobId]
    );
  };

  const submitApplication = (jobId: string, coverLetter: string) => {
    const alreadyApplied = applications.some((app) => app.jobId === jobId && app.studentId === studentProfile.id);
    if (alreadyApplied) {
      return { success: false, message: 'You have already applied to this position. Duplicate applications are prohibited.' };
    }

    const targetJob = jobs.find((j) => j.id === jobId);
    if (!targetJob) {
      return { success: false, message: 'The specified job was not found.' };
    }

    if (targetJob.status !== 'PUBLISHED') {
      return { success: false, message: 'This vacancy is no longer accepting new candidate submissions.' };
    }

    const newApplication: JobApplicationItem = {
      id: `app_${Date.now()}`,
      jobId,
      jobTitle: targetJob.title,
      companyName: targetJob.companyName,
      studentId: studentProfile.id,
      studentName: studentProfile.name,
      studentEmail: studentProfile.email,
      studentHeadline: studentProfile.headline || '',
      appliedDate: new Date().toISOString().split('T')[0],
      status: 'SUBMITTED',
      matchScore: Math.floor(Math.random() * 15) + 85,
      coverLetter,
      cvSnapshot: {
        name: studentProfile.name,
        email: studentProfile.email,
        summary: studentProfile.summaryText || studentProfile.bio || '',
        skills: skills.map((s) => s.name),
        education: education[0] ? `${education[0].degree} - ${education[0].institution}` : 'Current Student',
        projectsCount: projects.length,
      },
    };

    setApplications((prev) => [newApplication, ...prev]);
    setJobs((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, applicantsCount: j.applicantsCount + 1 } : j))
    );

    return { success: true, message: 'Application submitted successfully to ' + targetJob.companyName };
  };

  const updateApplicationStatus = (
    appId: string,
    status: JobApplicationItem['status'],
    notes?: string
  ) => {
    setApplications((prev) =>
      prev.map((app) => (app.id === appId ? { ...app, status, notes: notes || app.notes } : app))
    );
  };

  const enrollCourse = (courseId: string) => {
    setCourses((prev) =>
      prev.map((c) => (c.id === courseId ? { ...c, enrolled: true, progress: 0 } : c))
    );
  };

  const updateCourseProgress = (courseId: string, progress: number) => {
    setCourses((prev) =>
      prev.map((c) => (c.id === courseId ? { ...c, progress: Math.min(progress, 100) } : c))
    );
  };

  const toggleUserStatus = (userId: string) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? { ...u, status: u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE' }
          : u
      )
    );
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        currentRole,
        studentMode,
        setStudentMode,
        switchRole,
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
        jobs,
        addJob,
        updateJobStatus,
        savedJobIds,
        toggleSaveJob,
        applications,
        submitApplication,
        updateApplicationStatus,
        courses,
        enrollCourse,
        updateCourseProgress,
        users,
        toggleUserStatus,
        profileStrength,
        activeJobToApply,
        setActiveJobToApply,
        isLoadingProfile,
        refreshProfile,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
