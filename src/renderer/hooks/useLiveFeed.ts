import { useState, useEffect, useCallback, useRef } from 'react';
import { ActivityLogEntry, ApiResponse } from '../../shared/types';

interface UseLiveFeedReturn {
  feed: ActivityLogEntry[];
  loading: boolean;
  error: string | null;
}

export const useLiveFeed = (): UseLiveFeedReturn => {
  const [feed, setFeed] = useState<ActivityLogEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  const fetchFeed = useCallback(async () => {
    try {
      const response: ApiResponse<ActivityLogEntry[]> = await window.electronAPI.getFeed(50);

      if (response.success && response.data) {
        setFeed(response.data);
        setError(null);
      } else {
        setError(response.error || 'Failed to fetch feed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch feed');
    } finally {
      setLoading(false);
    }
  }, []);

  // Subscribe to real-time feed events
  useEffect(() => {
    fetchFeed();

    // Subscribe to feed updates
    const cleanup = window.electronAPI.onFeedEvent((event: ActivityLogEntry) => {
      setFeed((prevFeed) => [event, ...prevFeed].slice(0, 50)); // Keep last 50 events
    });

    unsubscribeRef.current = cleanup;

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, [fetchFeed]);

  return {
    feed,
    loading,
    error,
  };
};
