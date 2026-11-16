import axios from 'axios';

const API_BASE = '/api/ai';

const getAuthHeaders = () => {
  const token = localStorage.getItem('careernexus_token');
  return {
    headers: {
      Authorization: `Bearer ${token || ''}`,
      'Content-Type': 'application/json',
    },
  };
};

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  isDemo?: boolean;
  engine?: string;
  suggestedAction?: {
    label: string;
    screen: string;
  };
}

export interface CvAnalysisResult {
  overallScore: number;
  summaryCritique: string;
  strengths: string[];
  weaknesses: string[];
  keywordSuggestions: string[];
  sectionImprovements: Array<{
    section: string;
    currentObservation: string;
    recommendedAction: string;
  }>;
  isDemo: boolean;
  engine: string;
  advisoryNotice: string;
}

export interface SkillGapResult {
  targetRole: string;
  matchPercentage: number;
  matchedSkills: Array<{
    skill: string;
    candidateProficiency: string;
    requiredProficiency: string;
    matchStatus: 'MATCHED' | 'PARTIAL';
  }>;
  missingSkills: Array<{
    skill: string;
    importance: 'HIGH' | 'MEDIUM' | 'LOW';
    recommendedCourseTopic: string;
    reason: string;
  }>;
  learningSteps: string[];
  summary: string;
  isDemo: boolean;
  engine: string;
  advisoryNotice: string;
}

export interface CareerRoadmapResult {
  targetRole: string;
  horizonMonths: number;
  milestones: Array<{
    milestoneNumber: number;
    skill: string;
    learningObjective: string;
    suggestedResource: string;
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
    estimatedDuration: string;
    estimatedDurationLabel: string;
  }>;
  strategicAdvice: string;
  isDemo: boolean;
  engine: string;
  advisoryNotice: string;
}

export const aiService = {
  /**
   * Send question to AI Career Advisor
   */
  async sendChat(message: string, history: Array<{ role: 'user' | 'model'; text: string }> = []) {
    const res = await axios.post(`${API_BASE}/chat`, { message, history }, getAuthHeaders());
    return res.data?.data;
  },

  /**
   * Run full CV & resume review
   */
  async getCvAnalysis(): Promise<CvAnalysisResult> {
    const res = await axios.post(`${API_BASE}/cv-analysis`, {}, getAuthHeaders());
    return res.data?.data;
  },

  /**
   * Run skill-gap analysis for target role
   */
  async getSkillGap(targetRole?: string): Promise<SkillGapResult> {
    const res = await axios.post(`${API_BASE}/skill-gap`, { targetRole }, getAuthHeaders());
    return res.data?.data;
  },

  /**
   * Generate milestone career roadmap
   */
  async getCareerRoadmap(targetRole?: string, timelineMonths: number = 6): Promise<CareerRoadmapResult> {
    const res = await axios.post(`${API_BASE}/career-roadmap`, { targetRole, timelineMonths }, getAuthHeaders());
    return res.data?.data;
  },

  /**
   * Get recommendation history
   */
  async getHistory(type?: string) {
    const res = await axios.get(`${API_BASE}/recommendations`, {
      ...getAuthHeaders(),
      params: type ? { type } : undefined,
    });
    return res.data?.data?.recommendations || [];
  },
};
