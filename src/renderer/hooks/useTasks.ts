import { useState, useEffect, useCallback } from 'react';
import { Task, TaskStatus, ApiResponse } from '../../shared/types';

interface UseTasksReturn {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  refreshTasks: () => Promise<void>;
  createTask: (taskData: Partial<Task>) => Promise<Task | null>;
  updateTask: (taskId: string, updates: Partial<Task>) => Promise<Task | null>;
  moveTask: (taskId: string, newStatus: TaskStatus, newPosition: number) => Promise<Task | null>;
  deleteTask: (taskId: string) => Promise<boolean>;
}

export const useTasks = (): UseTasksReturn => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response: ApiResponse<Task[]> = await window.electronAPI.listTasks();

      if (response.success && response.data) {
        setTasks(response.data);
      } else {
        setError(response.error || 'Failed to fetch tasks');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      console.error('Error fetching tasks:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const createTask = useCallback(async (taskData: Partial<Task>): Promise<Task | null> => {
    try {
      const response: ApiResponse<Task> = await window.electronAPI.createTask(taskData);

      if (response.success && response.data) {
        await refreshTasks();
        return response.data;
      } else {
        setError(response.error || 'Failed to create task');
        return null;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      console.error('Error creating task:', err);
      return null;
    }
  }, [refreshTasks]);

  const updateTask = useCallback(async (taskId: string, updates: Partial<Task>): Promise<Task | null> => {
    try {
      const response: ApiResponse<Task> = await window.electronAPI.updateTask(taskId, updates);

      if (response.success && response.data) {
        await refreshTasks();
        return response.data;
      } else {
        setError(response.error || 'Failed to update task');
        return null;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      console.error('Error updating task:', err);
      return null;
    }
  }, [refreshTasks]);

  const moveTask = useCallback(async (
    taskId: string,
    newStatus: TaskStatus,
    newPosition: number
  ): Promise<Task | null> => {
    try {
      const response: ApiResponse<Task> = await window.electronAPI.moveTask(
        taskId,
        newStatus,
        newPosition
      );

      if (response.success && response.data) {
        await refreshTasks();
        return response.data;
      } else {
        setError(response.error || 'Failed to move task');
        return null;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      console.error('Error moving task:', err);
      return null;
    }
  }, [refreshTasks]);

  const deleteTask = useCallback(async (taskId: string): Promise<boolean> => {
    try {
      const response: ApiResponse = await window.electronAPI.deleteTask(taskId);

      if (response.success) {
        await refreshTasks();
        return true;
      } else {
        setError(response.error || 'Failed to delete task');
        return false;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      console.error('Error deleting task:', err);
      return false;
    }
  }, [refreshTasks]);

  useEffect(() => {
    refreshTasks();
  }, [refreshTasks]);

  return {
    tasks,
    loading,
    error,
    refreshTasks,
    createTask,
    updateTask,
    moveTask,
    deleteTask,
  };
};
