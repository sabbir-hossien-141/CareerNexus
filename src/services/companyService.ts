import axios from 'axios';
import { JobItemDto, ApplicationItemDto } from './jobService';

const API_COMPANY = '/api/company';

const getAuthHeaders = () => {
  const token = localStorage.getItem('careernexus_token');
  return {
    headers: {
      Authorization: `Bearer ${token || ''}`,
      'Content-Type': 'application/json',
    },
  };
};

export interface CompanyProfileDto {
  id: string;
  userId: string;
  companyName: string;
  industry?: string;
  companySize?: string;
  websiteUrl?: string;
  location?: string;
  description?: string;
  logoUrl?: string;
  verified?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateJobInput {
  title: string;
  description: string;
  requirements?: string;
  responsibilities?: string;
  employmentType?: string;
  location?: string;
  salaryMin?: number;
  salaryMax?: number;
  currency?: string;
  deadline?: string;
  status?: 'DRAFT' | 'PUBLISHED' | 'CLOSED';
  category?: string;
  requiredSkills?: Array<{
    name: string;
    minProficiency: string;
    isRequired?: boolean;
  }>;
}

export interface CompanyApplicantDto extends ApplicationItemDto {
  applicantName?: string;
  applicantEmail?: string;
  applicantRole?: string;
  applicantSkills?: Array<{
    name: string;
    level: string;
    yearsOfExperience?: number;
  }>;
  applicantEducation?: Array<{
    degree: string;
    institution: string;
    graduationYear?: number;
  }>;
}

export const companyService = {
  /**
   * Get company profile for authenticated recruiter
   */
  async getProfile(): Promise<CompanyProfileDto> {
    const res = await axios.get(`${API_COMPANY}/profile`, getAuthHeaders());
    return res.data?.data?.profile;
  },

  /**
   * Update company profile
   */
  async updateProfile(payload: Partial<CompanyProfileDto>): Promise<CompanyProfileDto> {
    const res = await axios.put(`${API_COMPANY}/profile`, payload, getAuthHeaders());
    return res.data?.data?.profile;
  },

  /**
   * Get jobs owned by the company
   */
  async getJobs(): Promise<JobItemDto[]> {
    const res = await axios.get(`${API_COMPANY}/jobs`, getAuthHeaders());
    return res.data?.data?.jobs || [];
  },

  /**
   * Create a new job vacancy
   */
  async createJob(payload: CreateJobInput): Promise<JobItemDto> {
    const res = await axios.post(`${API_COMPANY}/jobs`, payload, getAuthHeaders());
    return res.data?.data?.job;
  },

  /**
   * Update an existing job vacancy
   */
  async updateJob(id: string, payload: Partial<CreateJobInput>): Promise<JobItemDto> {
    const res = await axios.put(`${API_COMPANY}/jobs/${id}`, payload, getAuthHeaders());
    return res.data?.data?.job;
  },

  /**
   * Change job status (PUBLISHED, CLOSED, DRAFT)
   */
  async updateJobStatus(id: string, status: 'PUBLISHED' | 'CLOSED' | 'DRAFT'): Promise<JobItemDto> {
    const res = await axios.patch(
      `${API_COMPANY}/jobs/${id}/status`,
      { status },
      getAuthHeaders()
    );
    return res.data?.data?.job;
  },

  /**
   * Delete a job vacancy
   */
  async deleteJob(id: string): Promise<boolean> {
    const res = await axios.delete(`${API_COMPANY}/jobs/${id}`, getAuthHeaders());
    return res.data?.data?.deleted || false;
  },

  /**
   * Get applications for company's jobs
   */
  async getApplications(params?: {
    jobId?: string;
    status?: string;
  }): Promise<CompanyApplicantDto[]> {
    const res = await axios.get(`${API_COMPANY}/applications`, {
      ...getAuthHeaders(),
      params,
    });
    return res.data?.data?.applications || [];
  },

  /**
   * Get single application by ID with full details
   */
  async getApplicationById(id: string): Promise<CompanyApplicantDto> {
    const res = await axios.get(`${API_COMPANY}/applications/${id}`, getAuthHeaders());
    return res.data?.data?.application;
  },

  /**
   * Update application status with selection decision notes
   */
  async updateApplicationStatus(
    id: string,
    status: 'SUBMITTED' | 'UNDER_REVIEW' | 'SHORTLISTED' | 'SELECTED' | 'REJECTED',
    notes?: string
  ): Promise<CompanyApplicantDto> {
    const res = await axios.patch(
      `${API_COMPANY}/applications/${id}/status`,
      { status, notes },
      getAuthHeaders()
    );
    return res.data?.data?.application;
  },
};
