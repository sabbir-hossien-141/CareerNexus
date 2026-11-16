import api from './api';
import { ProfileStrengthResult } from '../utils/profileStrength';

export interface EducationPayload {
  institution: string;
  degree: string;
  fieldOfStudy?: string;
  startDate: string;
  endDate?: string;
  grade?: string;
  activities?: string;
}

export interface SkillPayload {
  name: string;
  category?: string;
  proficiency: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';
  yearsExperience?: number;
}

export interface ProjectPayload {
  title: string;
  role?: string;
  description: string;
  techStack: string[] | string;
  projectUrl?: string;
  githubUrl?: string;
  startDate?: string;
  endDate?: string;
}

export interface CertificationPayload {
  name: string;
  issuingOrganization: string;
  issueDate: string;
  expirationDate?: string;
  credentialId?: string;
  credentialUrl?: string;
}

export interface CareerGoalPayload {
  targetRole: string;
  targetIndustry?: string;
  preferredLocations?: string[];
  targetSalaryMin?: number;
  targetSalaryMax?: number;
  timeline?: string;
}

export interface BackendProfileResponse {
  id: string;
  userId: string;
  email: string;
  fullName: string;
  phone?: string;
  headline?: string;
  bio?: string;
  avatarUrl?: string;
  university?: string;
  major?: string;
  graduationYear?: number;
  gpa?: number;
  targetRole?: string;
  targetSalary?: string;
  location?: string;
  summaryText?: string;
  education: any[];
  skills: any[];
  projects: any[];
  certifications: any[];
  careerGoals: any[];
  profileStrength: ProfileStrengthResult;
}

export const profileService = {
  /**
   * Fetch authenticated user's complete profile
   */
  async getProfile(): Promise<BackendProfileResponse> {
    const res = await api.get('/profile');
    return (res as any).data;
  },

  /**
   * Update personal profile info
   */
  async updateProfile(data: any): Promise<BackendProfileResponse> {
    const res = await api.put('/profile', data);
    return (res as any).data;
  },

  // Education CRUD
  async addEducation(data: EducationPayload) {
    const res = await api.post('/profile/education', data);
    return (res as any).data;
  },

  async updateEducation(id: string, data: Partial<EducationPayload>) {
    const res = await api.put(`/profile/education/${id}`, data);
    return (res as any).data;
  },

  async deleteEducation(id: string) {
    const res = await api.delete(`/profile/education/${id}`);
    return (res as any).data;
  },

  // Skills CRUD
  async addSkill(data: SkillPayload) {
    const res = await api.post('/profile/skills', data);
    return (res as any).data;
  },

  async updateSkill(id: string, data: Partial<SkillPayload>) {
    const res = await api.put(`/profile/skills/${id}`, data);
    return (res as any).data;
  },

  async deleteSkill(id: string) {
    const res = await api.delete(`/profile/skills/${id}`);
    return (res as any).data;
  },

  // Projects CRUD
  async addProject(data: ProjectPayload) {
    const res = await api.post('/profile/projects', data);
    return (res as any).data;
  },

  async updateProject(id: string, data: Partial<ProjectPayload>) {
    const res = await api.put(`/profile/projects/${id}`, data);
    return (res as any).data;
  },

  async deleteProject(id: string) {
    const res = await api.delete(`/profile/projects/${id}`);
    return (res as any).data;
  },

  // Certifications CRUD
  async addCertification(data: CertificationPayload) {
    const res = await api.post('/profile/certifications', data);
    return (res as any).data;
  },

  async updateCertification(id: string, data: Partial<CertificationPayload>) {
    const res = await api.put(`/profile/certifications/${id}`, data);
    return (res as any).data;
  },

  async deleteCertification(id: string) {
    const res = await api.delete(`/profile/certifications/${id}`);
    return (res as any).data;
  },

  // Career Goals CRUD
  async addCareerGoal(data: CareerGoalPayload) {
    const res = await api.post('/profile/career-goals', data);
    return (res as any).data;
  },

  async updateCareerGoal(id: string, data: Partial<CareerGoalPayload>) {
    const res = await api.put(`/profile/career-goals/${id}`, data);
    return (res as any).data;
  },

  async deleteCareerGoal(id: string) {
    const res = await api.delete(`/profile/career-goals/${id}`);
    return (res as any).data;
  },

  // Taxonomy
  async getSkillsTaxonomy() {
    const res = await api.get('/profile/taxonomy');
    return (res as any).data;
  },
};
