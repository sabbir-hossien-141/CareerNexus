import axios from 'axios';

const API_ADMIN = '/api/admin';

const getAuthHeaders = () => {
  const token = localStorage.getItem('careernexus_token') || 'demo-jwt-admin-token';
  return {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  };
};

export interface AdminUserDto {
  id: string;
  email: string;
  fullName: string;
  role: string;
  status: 'ACTIVE' | 'SUSPENDED';
  createdAt: string;
}

export interface AdminCompanyDto {
  id: string;
  companyName: string;
  industry?: string;
  companySize?: string;
  location?: string;
  websiteUrl?: string;
  verified: boolean;
  createdAt: string;
}

export interface AdminJobDto {
  id: string;
  companyId: string;
  companyName: string;
  title: string;
  location: string;
  status: 'DRAFT' | 'PUBLISHED' | 'CLOSED';
  deadline: string;
  applicantsCount?: number;
}

export interface AdminCourseDto {
  id: string;
  title: string;
  category: string;
  level: string;
  instructor: string;
  price: number;
  isFree: boolean;
  rating: number;
  studentsCount: number;
}

export interface AuditLogDto {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetId?: string;
  details?: Record<string, any>;
  ipAddress?: string;
  createdAt: string;
}

export interface AIConfigDto {
  modelName: string;
  temperature: number;
  maxOutputTokens: number;
  isDemoMode: boolean;
  systemPromptDirectives: string;
  recommendationCacheTtlMinutes: number;
}

export interface ContentSettingsDto {
  bannerAnnouncement: string;
  bannerEnabled: boolean;
  bannerType: 'INFO' | 'WARNING' | 'ALERT';
  maintenanceMode: boolean;
  careerFairDate: string;
  termsVersion: string;
}

export const adminService = {
  // Users
  async getUsers(params: { search?: string; role?: string; status?: string } = {}): Promise<AdminUserDto[]> {
    const res = await axios.get(`${API_ADMIN}/users`, { ...getAuthHeaders(), params });
    return res.data?.data?.users || [];
  },

  async updateUserStatus(id: string, status: 'ACTIVE' | 'SUSPENDED', reason?: string): Promise<AdminUserDto> {
    const res = await axios.patch(`${API_ADMIN}/users/${id}/status`, { status, reason }, getAuthHeaders());
    return res.data?.data?.user;
  },

  async updateUserRole(id: string, role: string, reason?: string): Promise<AdminUserDto> {
    const res = await axios.patch(`${API_ADMIN}/users/${id}/role`, { role, reason }, getAuthHeaders());
    return res.data?.data?.user;
  },

  // Companies
  async getCompanies(params: { search?: string; verified?: boolean } = {}): Promise<AdminCompanyDto[]> {
    const res = await axios.get(`${API_ADMIN}/companies`, { ...getAuthHeaders(), params });
    return res.data?.data?.companies || [];
  },

  async verifyCompany(id: string, verified: boolean, notes?: string): Promise<AdminCompanyDto> {
    const res = await axios.patch(`${API_ADMIN}/companies/${id}/verify`, { verified, notes }, getAuthHeaders());
    return res.data?.data?.company;
  },

  // Jobs
  async getJobs(params: { search?: string; status?: string } = {}): Promise<AdminJobDto[]> {
    const res = await axios.get(`${API_ADMIN}/jobs`, { ...getAuthHeaders(), params });
    return res.data?.data?.jobs || [];
  },

  async updateJobStatus(id: string, status: 'PUBLISHED' | 'CLOSED' | 'DRAFT', reason?: string): Promise<AdminJobDto> {
    const res = await axios.patch(`${API_ADMIN}/jobs/${id}/status`, { status, reason }, getAuthHeaders());
    return res.data?.data?.job;
  },

  async deleteJob(id: string, reason?: string): Promise<boolean> {
    const res = await axios.delete(`${API_ADMIN}/jobs/${id}`, { ...getAuthHeaders(), data: { reason } });
    return res.data?.data?.deleted || false;
  },

  // Courses
  async getCourses(params: { search?: string } = {}): Promise<AdminCourseDto[]> {
    const res = await axios.get(`${API_ADMIN}/courses`, { ...getAuthHeaders(), params });
    return res.data?.data?.courses || [];
  },

  async createCourse(data: Partial<AdminCourseDto>): Promise<AdminCourseDto> {
    const res = await axios.post(`${API_ADMIN}/courses`, data, getAuthHeaders());
    return res.data?.data?.course;
  },

  async updateCourse(id: string, data: Partial<AdminCourseDto>): Promise<AdminCourseDto> {
    const res = await axios.put(`${API_ADMIN}/courses/${id}`, data, getAuthHeaders());
    return res.data?.data?.course;
  },

  // Content
  async getContentSettings(): Promise<ContentSettingsDto> {
    const res = await axios.get(`${API_ADMIN}/content`, getAuthHeaders());
    return res.data?.data?.settings;
  },

  async updateContentSettings(data: Partial<ContentSettingsDto>): Promise<ContentSettingsDto> {
    const res = await axios.put(`${API_ADMIN}/content`, data, getAuthHeaders());
    return res.data?.data?.settings;
  },

  // AI Configuration
  async getAIConfig(): Promise<AIConfigDto> {
    const res = await axios.get(`${API_ADMIN}/ai-config`, getAuthHeaders());
    return res.data?.data?.config;
  },

  async updateAIConfig(data: Partial<AIConfigDto>): Promise<AIConfigDto> {
    const res = await axios.put(`${API_ADMIN}/ai-config`, data, getAuthHeaders());
    return res.data?.data?.config;
  },

  // Audit Logs
  async getAuditLogs(params: { action?: string; targetType?: string; limit?: number } = {}): Promise<AuditLogDto[]> {
    const res = await axios.get(`${API_ADMIN}/audit-logs`, { ...getAuthHeaders(), params });
    return res.data?.data?.logs || [];
  },
};
