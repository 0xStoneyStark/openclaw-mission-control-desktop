import axios, { AxiosInstance } from 'axios';

export class OpenClawAPI {
  private client: AxiosInstance;
  private baseURL: string;

  constructor(baseURL: string = 'http://127.0.0.1:18789') {
    this.baseURL = baseURL;
    this.client = axios.create({
      baseURL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  /**
   * Check if OpenClaw gateway is accessible
   */
  async checkHealth(): Promise<boolean> {
    try {
      const response = await this.client.get('/health');
      return response.status === 200;
    } catch (error) {
      console.error('Health check failed:', error);
      return false;
    }
  }

  /**
   * Get list of agents (if OpenClaw exposes this endpoint)
   */
  async getAgents(): Promise<any[]> {
    try {
      const response = await this.client.get('/api/agents');
      return response.data;
    } catch (error) {
      console.warn('Failed to fetch agents from OpenClaw API:', error);
      return [];
    }
  }

  /**
   * Get tasks (if OpenClaw exposes this endpoint)
   */
  async getTasks(): Promise<any[]> {
    try {
      const response = await this.client.get('/api/tasks');
      return response.data;
    } catch (error) {
      console.warn('Failed to fetch tasks from OpenClaw API:', error);
      return [];
    }
  }

  /**
   * Stream logs for a specific agent
   */
  async getAgentLogs(agentId: string, limit: number = 100): Promise<any[]> {
    try {
      const response = await this.client.get(`/api/agents/${agentId}/logs`, {
        params: { limit },
      });
      return response.data;
    } catch (error) {
      console.warn('Failed to fetch agent logs:', error);
      return [];
    }
  }

  /**
   * Get system status
   */
  async getStatus(): Promise<any> {
    try {
      const response = await this.client.get('/api/status');
      return response.data;
    } catch (error) {
      console.warn('Failed to fetch system status:', error);
      return { connected: false };
    }
  }
}

// Singleton instance
export const openclawAPI = new OpenClawAPI();
