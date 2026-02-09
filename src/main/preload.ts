import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS, Agent, Task, ActivityLogEntry, ApiResponse, TaskStatus } from '../shared/types';

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Agents
  listAgents: (): Promise<ApiResponse<Agent[]>> =>
    ipcRenderer.invoke(IPC_CHANNELS.AGENTS_LIST),

  startGateway: (): Promise<ApiResponse> =>
    ipcRenderer.invoke(IPC_CHANNELS.AGENTS_START),

  pauseAgent: (agentId: string): Promise<ApiResponse> =>
    ipcRenderer.invoke(IPC_CHANNELS.AGENTS_PAUSE, agentId),

  resumeAgent: (agentId: string): Promise<ApiResponse> =>
    ipcRenderer.invoke(IPC_CHANNELS.AGENTS_RESUME, agentId),

  getAgentLogs: (agentId: string): Promise<ApiResponse> =>
    ipcRenderer.invoke(IPC_CHANNELS.AGENTS_LOGS, agentId),

  // Tasks
  listTasks: (status?: TaskStatus): Promise<ApiResponse<Task[]>> =>
    ipcRenderer.invoke(IPC_CHANNELS.TASKS_LIST, status),

  createTask: (taskData: Partial<Task>): Promise<ApiResponse<Task>> =>
    ipcRenderer.invoke(IPC_CHANNELS.TASKS_CREATE, taskData),

  updateTask: (taskId: string, updates: Partial<Task>): Promise<ApiResponse<Task>> =>
    ipcRenderer.invoke(IPC_CHANNELS.TASKS_UPDATE, taskId, updates),

  moveTask: (taskId: string, newStatus: TaskStatus, newPosition: number): Promise<ApiResponse<Task>> =>
    ipcRenderer.invoke(IPC_CHANNELS.TASKS_MOVE, taskId, newStatus, newPosition),

  deleteTask: (taskId: string): Promise<ApiResponse> =>
    ipcRenderer.invoke(IPC_CHANNELS.TASKS_DELETE, taskId),

  // Feed
  getFeed: (limit?: number): Promise<ApiResponse<ActivityLogEntry[]>> =>
    ipcRenderer.invoke(IPC_CHANNELS.FEED_GET, limit),

  subscribeFeed: (): Promise<ApiResponse> =>
    ipcRenderer.invoke(IPC_CHANNELS.FEED_SUBSCRIBE),

  onFeedEvent: (callback: (event: ActivityLogEntry) => void) => {
    const listener = (_: any, event: ActivityLogEntry) => callback(event);
    ipcRenderer.on(IPC_CHANNELS.FEED_NEW_EVENT, listener);
    return () => ipcRenderer.removeListener(IPC_CHANNELS.FEED_NEW_EVENT, listener);
  },

  // System
  getSystemStatus: (): Promise<ApiResponse> =>
    ipcRenderer.invoke(IPC_CHANNELS.SYSTEM_STATUS),
});

// Type exports for renderer process
export {};
