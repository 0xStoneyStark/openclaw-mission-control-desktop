import { useState, useEffect, useCallback } from 'react';
import { Agent, ApiResponse } from '../../shared/types';

interface UseAgentsReturn {
  agents: Agent[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  startGateway: () => Promise<void>;
  pauseAgent: (agentId: string) => Promise<void>;
  resumeAgent: (agentId: string) => Promise<void>;
}

export const useAgents = (): UseAgentsReturn => {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAgents = useCallback(async () => {
    try {
      const response: ApiResponse<Agent[]> = await window.electronAPI.listAgents();

      if (response.success && response.data) {
        setAgents(response.data);
        setError(null);
      } else {
        setError(response.error || 'Failed to fetch agents');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch agents');
    } finally {
      setLoading(false);
    }
  }, []);

  const refetch = useCallback(async () => {
    setLoading(true);
    await fetchAgents();
  }, [fetchAgents]);

  const startGateway = useCallback(async () => {
    try {
      const response = await window.electronAPI.startGateway();

      if (!response.success) {
        setError(response.error || 'Failed to start gateway');
      } else {
        await refetch();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start gateway');
    }
  }, [refetch]);

  const pauseAgent = useCallback(async (agentId: string) => {
    try {
      const response = await window.electronAPI.pauseAgent(agentId);

      if (!response.success) {
        setError(response.error || 'Failed to pause agent');
      } else {
        await refetch();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to pause agent');
    }
  }, [refetch]);

  const resumeAgent = useCallback(async (agentId: string) => {
    try {
      const response = await window.electronAPI.resumeAgent(agentId);

      if (!response.success) {
        setError(response.error || 'Failed to resume agent');
      } else {
        await refetch();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to resume agent');
    }
  }, [refetch]);

  // Initial fetch on mount
  useEffect(() => {
    fetchAgents();
  }, [fetchAgents]);

  // Poll for updates every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchAgents();
    }, 5000);

    return () => clearInterval(interval);
  }, [fetchAgents]);

  return {
    agents,
    loading,
    error,
    refetch,
    startGateway,
    pauseAgent,
    resumeAgent,
  };
};
