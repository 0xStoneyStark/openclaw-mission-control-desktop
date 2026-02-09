// Shared types between main and renderer processes

export type AgentStatus = 'idle' | 'working' | 'paused' | 'error';

export interface Agent {
  id: string;
  name: string;
  status: AgentStatus;
  lastActivity: string | null;
  createdAt: string;
}

export type TaskStatus = 'inbox' | 'assigned' | 'in_progress' | 'review' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  assignedAgentId: string | null;
  tags: string[];
  position: number;
  createdAt: string;
  updatedAt: string;
}

export type ActivityType = 'agent_action' | 'task_transition' | 'error' | 'decision';

export interface ActivityLogEntry {
  id: number;
  type: ActivityType;
  agentId: string | null;
  taskId: string | null;
  message: string;
  metadata: Record<string, any> | null;
  timestamp: string;
}

// IPC channel names
export const IPC_CHANNELS = {
  // Agents
  AGENTS_LIST: 'agents:list',
  AGENTS_START: 'agents:start',
  AGENTS_PAUSE: 'agents:pause',
  AGENTS_RESUME: 'agents:resume',
  AGENTS_LOGS: 'agents:logs',

  // Tasks
  TASKS_CREATE: 'tasks:create',
  TASKS_UPDATE: 'tasks:update',
  TASKS_MOVE: 'tasks:move',
  TASKS_DELETE: 'tasks:delete',
  TASKS_LIST: 'tasks:list',

  // Feed
  FEED_GET: 'feed:get',
  FEED_SUBSCRIBE: 'feed:subscribe',
  FEED_NEW_EVENT: 'feed:new-event',

  // System
  SYSTEM_STATUS: 'system:status',
} as const;

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}
