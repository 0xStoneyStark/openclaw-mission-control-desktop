import { Agent, Task, ActivityLogEntry, ApiResponse, TaskStatus } from '../shared/types';

declare global {
  interface Window {
    electronAPI: {
      // Agents
      listAgents: () => Promise<ApiResponse<Agent[]>>;
      startGateway: () => Promise<ApiResponse>;
      pauseAgent: (agentId: string) => Promise<ApiResponse>;
      resumeAgent: (agentId: string) => Promise<ApiResponse>;
      getAgentLogs: (agentId: string) => Promise<ApiResponse>;

      // Tasks
      listTasks: (status?: TaskStatus) => Promise<ApiResponse<Task[]>>;
      createTask: (taskData: Partial<Task>) => Promise<ApiResponse<Task>>;
      updateTask: (taskId: string, updates: Partial<Task>) => Promise<ApiResponse<Task>>;
      moveTask: (taskId: string, newStatus: TaskStatus, newPosition: number) => Promise<ApiResponse<Task>>;
      deleteTask: (taskId: string) => Promise<ApiResponse>;

      // Feed
      getFeed: (limit?: number) => Promise<ApiResponse<ActivityLogEntry[]>>;
      subscribeFeed: () => Promise<ApiResponse>;
      onFeedEvent: (callback: (event: ActivityLogEntry) => void) => () => void;

      // System
      getSystemStatus: () => Promise<ApiResponse<{ connected: boolean }>>;
    };
  }
}

export {};
