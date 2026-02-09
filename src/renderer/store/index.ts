import { create } from 'zustand';
import {
  Agent,
  Task,
  ActivityLogEntry,
  TaskStatus,
} from '../../shared/types';

interface StoreState {
  // Agents
  agents: Agent[];
  setAgents: (agents: Agent[]) => void;
  updateAgent: (id: string, updates: Partial<Agent>) => void;
  addAgent: (agent: Agent) => void;
  removeAgent: (id: string) => void;

  // Tasks
  tasks: Task[];
  setTasks: (tasks: Task[]) => void;
  addTask: (task: Task) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  moveTask: (id: string, newStatus: TaskStatus, newPosition: number) => void;

  // Activity Log
  activityLog: ActivityLogEntry[];
  setActivityLog: (log: ActivityLogEntry[]) => void;
  addActivityEntry: (entry: ActivityLogEntry) => void;
  clearActivityLog: () => void;

  // System Status
  systemStatus: 'idle' | 'active' | 'error';
  setSystemStatus: (status: 'idle' | 'active' | 'error') => void;

  // UI State
  selectedTaskId: string | null;
  setSelectedTaskId: (id: string | null) => void;
  isTaskModalOpen: boolean;
  setIsTaskModalOpen: (isOpen: boolean) => void;

  // Actions
  loadInitialData: () => Promise<void>;
}

export const useStore = create<StoreState>((set, get) => ({
  // Initial state
  agents: [],
  tasks: [],
  activityLog: [],
  systemStatus: 'idle',
  selectedTaskId: null,
  isTaskModalOpen: false,

  // Agent actions
  setAgents: (agents) => set({ agents }),

  updateAgent: (id, updates) =>
    set((state) => ({
      agents: state.agents.map((agent) =>
        agent.id === id ? { ...agent, ...updates } : agent
      ),
    })),

  addAgent: (agent) =>
    set((state) => ({
      agents: [...state.agents, agent],
    })),

  removeAgent: (id) =>
    set((state) => ({
      agents: state.agents.filter((agent) => agent.id !== id),
    })),

  // Task actions
  setTasks: (tasks) => set({ tasks }),

  addTask: (task) =>
    set((state) => ({
      tasks: [...state.tasks, task],
    })),

  updateTask: (id, updates) =>
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === id
          ? { ...task, ...updates, updatedAt: new Date().toISOString() }
          : task
      ),
    })),

  deleteTask: (id) =>
    set((state) => ({
      tasks: state.tasks.filter((task) => task.id !== id),
    })),

  moveTask: (id, newStatus, newPosition) =>
    set((state) => {
      const task = state.tasks.find((t) => t.id === id);
      if (!task) return state;

      const tasksWithoutMoved = state.tasks.filter((t) => t.id !== id);

      const tasksInNewStatus = tasksWithoutMoved
        .filter((t) => t.status === newStatus)
        .sort((a, b) => a.position - b.position);

      tasksInNewStatus.splice(newPosition, 0, {
        ...task,
        status: newStatus,
        position: newPosition,
        updatedAt: new Date().toISOString(),
      });

      const updatedTasksInNewStatus = tasksInNewStatus.map((t, index) => ({
        ...t,
        position: index,
      }));

      const otherTasks = tasksWithoutMoved.filter((t) => t.status !== newStatus);
      const allTasks = [...otherTasks, ...updatedTasksInNewStatus];

      return { tasks: allTasks };
    }),

  // Activity log actions
  setActivityLog: (activityLog) => set({ activityLog }),

  addActivityEntry: (entry) =>
    set((state) => ({
      activityLog: [entry, ...state.activityLog].slice(0, 100),
    })),

  clearActivityLog: () => set({ activityLog: [] }),

  // System status actions
  setSystemStatus: (systemStatus) => set({ systemStatus }),

  // UI state actions
  setSelectedTaskId: (selectedTaskId) => set({ selectedTaskId }),
  setIsTaskModalOpen: (isTaskModalOpen) => set({ isTaskModalOpen }),

  // Load initial data
  loadInitialData: async () => {
    try {
      if (!window.electronAPI) {
        console.warn('Electron IPC not available - running outside Electron');
        return;
      }

      // Load agents
      const agentsResponse = await window.electronAPI.listAgents();
      if (agentsResponse.success && agentsResponse.data) {
        set({ agents: agentsResponse.data });
      }

      // Load tasks
      const tasksResponse = await window.electronAPI.listTasks();
      if (tasksResponse.success && tasksResponse.data) {
        set({ tasks: tasksResponse.data });
      }

      // Load activity feed
      const feedResponse = await window.electronAPI.getFeed();
      if (feedResponse.success && feedResponse.data) {
        set({ activityLog: feedResponse.data });
      }

      // Subscribe to real-time feed updates
      window.electronAPI.onFeedEvent((event: ActivityLogEntry) => {
        get().addActivityEntry(event);
      });

      // Update system status based on agents
      const hasWorkingAgents = get().agents.some((a) => a.status === 'working');
      const hasErrorAgents = get().agents.some((a) => a.status === 'error');

      if (hasErrorAgents) {
        set({ systemStatus: 'error' });
      } else if (hasWorkingAgents) {
        set({ systemStatus: 'active' });
      } else {
        set({ systemStatus: 'idle' });
      }
    } catch (error) {
      console.error('Failed to load initial data:', error);
      set({ systemStatus: 'error' });
    }
  },
}));
