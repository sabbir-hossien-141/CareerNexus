import api, { isJwtExpired, refreshDemoSessionToken } from './api';
import { CVProfileData } from '../../backend/src/utils/pdfGenerator';

export interface CVConfig {
  id?: string;
  title: string;
  summaryText: string;
  sectionOrder: string[];
  selectedSections: string[];
  theme: 'modern' | 'classic' | 'compact' | 'minimal';
  includePhone: boolean;
  includeGpa: boolean;
  isDefault?: boolean;
}

export interface CVResponse {
  cv: CVConfig;
  profile: CVProfileData;
  isProfileComplete: boolean;
  profileStrength?: any;
}

export const cvService = {
  /**
   * Fetch current user's CV configuration and full profile data
   */
  async getCV(): Promise<CVResponse> {
    const res = await api.get('/cv');
    return (res as any).data;
  },

  /**
   * Save or update complete CV configuration
   */
  async saveCV(data: Partial<CVConfig>): Promise<CVConfig> {
    const res = await api.post('/cv', data);
    return (res as any).data;
  },

  /**
   * Fast save for layout, selection and reordering
   */
  async updateConfig(config: {
    sectionOrder: string[];
    selectedSections: string[];
    theme?: string;
    includePhone?: boolean;
    includeGpa?: boolean;
  }): Promise<CVConfig> {
    const res = await api.patch('/cv/config', config);
    return (res as any).data;
  },

  /**
   * Download the generated professional PDF directly
   */
  async downloadPDF(overrides: Partial<CVConfig> = {}): Promise<void> {
    let token = localStorage.getItem('careernexus_token') || localStorage.getItem('token');
    if (!token || isJwtExpired(token)) {
      localStorage.removeItem('careernexus_token');
      token = await refreshDemoSessionToken();
    }

    const doFetch = (authToken: string | null) =>
      fetch('/api/cv/export-pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify(overrides),
      });

    let response = await doFetch(token);
    if (response.status === 401) {
      localStorage.removeItem('careernexus_token');
      const freshToken = await refreshDemoSessionToken();
      if (freshToken) {
        response = await doFetch(freshToken);
      }
    }

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.message || 'Failed to generate CV PDF.');
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;

    // Extract filename from header if available
    const disposition = response.headers.get('Content-Disposition');
    let filename = 'CareerNexus_CV.pdf';
    if (disposition && disposition.includes('filename=')) {
      const match = disposition.match(/filename="?([^"]+)"?/);
      if (match && match[1]) filename = match[1];
    }

    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  },
};
