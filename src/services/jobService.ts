import axios from 'axios';

const API_JOBS = '/api/jobs';
const API_APPS = '/api/applications';

const getAuthHeaders = () => {
  const token = localStorage.getItem('careernexus_token');
  return {
    headers: {
      Authorization: `Bearer ${token || ''}`,
      'Content-Type': 'application/json',
    },
  };
};

export interface JobItemDto {
  id: string;
  companyId: string;
  companyName: string;
  companyLogo?: string;
  companyIndustry?: string;
  companyLocation?: string;
  companyVerified?: boolean;
  title: string;
  description: string;
  requirements?: string;
  responsibilities?: string;
  employmentType: string;
  location: string;
  salaryMin?: number;
  salaryMax?: number;
  currency: string;
  deadline: string;
  status: 'DRAFT' | 'PUBLISHED' | 'CLOSED';
  requiredSkills: Array<{
    name: string;
    minProficiency: string;
    isRequired: boolean;
  }>;
  createdAt: string;
  updatedAt: string;
  isBookmarked?: boolean;
  hasApplied?: boolean;
  applicationId?: string;
  applicationStatus?: string;
  matchScore?: number;
  matchAnalysis?: {
    matchScore: number;
    matchedSkills: Array<{
      skill: string;
      candidateProficiency: string;
      requiredProficiency: string;
      matchStatus: 'MATCHED' | 'PARTIAL';
    }>;
    missingSkills: Array<{
      skill: string;
      requiredProficiency: string;
      isRequired: boolean;
    }>;
    componentScores: {
      skills: number;
      roleAlignment: number;
      education: number;
      location: number;
    };
    matchExplanation: string;
  };
}

export interface ApplicationHistoryDto {
  id: string;
  applicationId: string;
  previousStatus: string;
  newStatus: string;
  changedByUserId?: string;
  notes?: string;
  createdAt: string;
}

export interface ApplicationItemDto {
  id: string;
  jobId: string;
  jobSeekerId: string;
  userId: string;
  status: 'SUBMITTED' | 'UNDER_REVIEW' | 'SHORTLISTED' | 'SELECTED' | 'REJECTED';
  coverLetter?: string;
  cvSnapshot?: any;
  matchScore?: number;
  matchAnalysis?: any;
  createdAt: string;
  updatedAt: string;
  job?: JobItemDto;
  statusHistory?: ApplicationHistoryDto[];
}

export const jobService = {
  /**
   * Search and filter jobs
   */
  async searchJobs(params: {
    keyword?: string;
    skill?: string;
    employmentType?: string;
    location?: string;
    salaryMin?: number;
    salaryMax?: number;
  } = {}): Promise<JobItemDto[]> {
    const res = await axios.get(API_JOBS, {
      ...getAuthHeaders(),
      params,
    });
    return res.data?.data?.jobs || [];
  },

  /**
   * Get single job by ID
   */
  async getJobById(jobId: string): Promise<JobItemDto> {
    const res = await axios.get(`${API_JOBS}/${jobId}`, getAuthHeaders());
    return res.data?.data?.job;
  },

  /**
   * Add bookmark
   */
  async addBookmark(jobId: string): Promise<void> {
    await axios.post(`${API_JOBS}/${jobId}/bookmark`, {}, getAuthHeaders());
  },

  /**
   * Remove bookmark
   */
  async removeBookmark(jobId: string): Promise<void> {
    await axios.delete(`${API_JOBS}/${jobId}/bookmark`, getAuthHeaders());
  },

  /**
   * Get candidate bookmarks
   */
  async getBookmarks(): Promise<JobItemDto[]> {
    const res = await axios.get(`${API_JOBS}/my/bookmarks`, getAuthHeaders());
    return res.data?.data?.bookmarks || [];
  },

  /**
   * Submit application to job
   */
  async applyToJob(
    jobId: string,
    payload: { coverLetter?: string; cvSnapshot?: any }
  ): Promise<ApplicationItemDto> {
    const res = await axios.post(`${API_JOBS}/${jobId}/apply`, payload, getAuthHeaders());
    return res.data?.data?.application;
  },

  /**
   * Get candidate application tracking records
   */
  async getMyApplications(): Promise<ApplicationItemDto[]> {
    const res = await axios.get(`${API_APPS}/my`, getAuthHeaders());
    return res.data?.data?.applications || [];
  },

  /**
   * Get application with status history
   */
  async getApplicationById(id: string): Promise<ApplicationItemDto> {
    const res = await axios.get(`${API_APPS}/${id}`, getAuthHeaders());
    return res.data?.data?.application;
  },
};
