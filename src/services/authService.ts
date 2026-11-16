import api from './api';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterJobSeekerRequest {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  university?: string;
  major?: string;
}

export interface RegisterCompanyRequest {
  email: string;
  password: string;
  fullName: string;
  companyName: string;
  industry?: string;
  location?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: {
      id: string;
      email: string;
      fullName: string;
      role: 'JOB_SEEKER' | 'COMPANY' | 'ADMIN' | 'OWNER' | 'STUDENT';
      status: string;
      profile?: any;
      company?: any;
    };
    token: string;
  };
}

export const authService = {
  async login(payload: LoginRequest): Promise<AuthResponse> {
    const res = await api.post<any, AuthResponse>('/auth/login', payload);
    if (res.data?.token) {
      localStorage.setItem('careernexus_token', res.data.token);
    }
    return res;
  },

  async registerJobSeeker(payload: RegisterJobSeekerRequest): Promise<AuthResponse> {
    const res = await api.post<any, AuthResponse>('/auth/register/job-seeker', payload);
    if (res.data?.token) {
      localStorage.setItem('careernexus_token', res.data.token);
    }
    return res;
  },

  async registerCompany(payload: RegisterCompanyRequest): Promise<AuthResponse> {
    const res = await api.post<any, AuthResponse>('/auth/register/company', payload);
    if (res.data?.token) {
      localStorage.setItem('careernexus_token', res.data.token);
    }
    return res;
  },

  async getMe(): Promise<any> {
    return api.get('/auth/me');
  },

  async logout(): Promise<void> {
    try {
      await api.post('/auth/logout');
    } finally {
      localStorage.removeItem('careernexus_token');
    }
  },

  getToken(): string | null {
    return localStorage.getItem('careernexus_token');
  },
};
