import axios from 'axios';

const API_OWNER = '/api/owner';

const getAuthHeaders = () => {
  const token = localStorage.getItem('careernexus_token') || 'demo-jwt-owner-token';
  return {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  };
};

export interface PlatformOverviewStatsDto {
  totalUsers: number;
  totalStudents: number;
  totalCompanies: number;
  totalAdmins: number;
  totalJobs: number;
  activeJobs: number;
  totalApplications: number;
  totalCourses: number;
  totalRevenueUSD: number;
  settledTransactions: number;
}

export interface AdminAccountDto {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  department: string;
  role: 'ADMIN';
  status: 'ACTIVE' | 'SUSPENDED';
  permissions: string[];
  grantedByUserId: string;
  createdAt: string;
}

export interface PaymentReportDto {
  totalSettledVolumeUSD: number;
  settledTransactionsCount: number;
  failedTransactionsCount: number;
  pendingSettlementsCount: number;
  platformFeeTakeRatePercent: number;
  netPlatformRevenueUSD: number;
  gatewayHealth: string;
  recentTransactions: any[];
}

export const ownerService = {
  // Platform Overview
  async getOverview(): Promise<PlatformOverviewStatsDto> {
    const res = await axios.get(`${API_OWNER}/overview`, getAuthHeaders());
    return res.data?.data?.overview;
  },

  // Reports
  async getUserReport(): Promise<any> {
    const res = await axios.get(`${API_OWNER}/reports/users`, getAuthHeaders());
    return res.data?.data?.report;
  },

  async getCompanyReport(): Promise<any> {
    const res = await axios.get(`${API_OWNER}/reports/companies`, getAuthHeaders());
    return res.data?.data?.report;
  },

  async getJobReport(): Promise<any> {
    const res = await axios.get(`${API_OWNER}/reports/jobs`, getAuthHeaders());
    return res.data?.data?.report;
  },

  async getCourseReport(): Promise<any> {
    const res = await axios.get(`${API_OWNER}/reports/courses`, getAuthHeaders());
    return res.data?.data?.report;
  },

  async getPaymentReport(): Promise<PaymentReportDto> {
    const res = await axios.get(`${API_OWNER}/reports/payments`, getAuthHeaders());
    return res.data?.data?.report;
  },

  // Admin Account Governance
  async listAdmins(): Promise<AdminAccountDto[]> {
    const res = await axios.get(`${API_OWNER}/admins`, getAuthHeaders());
    return res.data?.data?.admins || [];
  },

  async createAdmin(data: {
    fullName: string;
    email: string;
    department?: string;
    permissions?: string[];
  }): Promise<AdminAccountDto> {
    const res = await axios.post(`${API_OWNER}/admins`, data, getAuthHeaders());
    return res.data?.data?.admin;
  },

  async updateAdminPermissions(id: string, permissions: string[]): Promise<AdminAccountDto> {
    const res = await axios.put(`${API_OWNER}/admins/${id}/permissions`, { permissions }, getAuthHeaders());
    return res.data?.data?.admin;
  },

  async suspendAdmin(id: string, suspend: boolean, reason?: string): Promise<AdminAccountDto> {
    const res = await axios.patch(`${API_OWNER}/admins/${id}/status`, { suspend, reason }, getAuthHeaders());
    return res.data?.data?.admin;
  },

  async deleteAdmin(id: string, reason?: string): Promise<boolean> {
    const res = await axios.delete(`${API_OWNER}/admins/${id}`, { ...getAuthHeaders(), data: { reason } });
    return res.data?.data?.deleted || false;
  },
};
