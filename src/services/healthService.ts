import api from './api';

export interface HealthCheckResponse {
  success: boolean;
  message: string;
  data: {
    status: string;
    timestamp: string;
    uptimeSeconds: number;
    environment: string;
    version: string;
    platform: string;
    database: {
      status: string;
      engine: string;
      message: string;
      connectionUrl: string;
    };
    services: {
      authentication: string;
      roleAccessControl: string;
      aiAssistant: string;
      paymentGateway: string;
      cvEngine: string;
    };
    system: {
      nodeVersion: string;
      memoryUsageMB: number;
    };
  };
}

export const healthService = {
  async getHealth(): Promise<HealthCheckResponse> {
    const res = await api.get<any, HealthCheckResponse>('/health');
    return res;
  },

  async getApiInfo(): Promise<any> {
    const res = await api.get<any, any>('/');
    return res;
  },
};
