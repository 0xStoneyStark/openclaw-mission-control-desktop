import React, { useState, useRef, useEffect } from 'react';
import FeedItem from './FeedItem';
import { useLiveFeed } from '../../hooks/useLiveFeed';
import { ActivityType } from '../../../shared/types';

type FilterType = 'all' | ActivityType;

const LiveFeed: React.FC = () => {
  const { feed, loading, error } = useLiveFeed();
  const [filter, setFilter] = useState<FilterType>('all');
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const filteredFeed = filter === 'all'
    ? feed
    : feed.filter(entry => entry.type === filter);

  // Auto-scroll to top when new events arrive
  useEffect(() => {
    if (scrollContainerRef.current && feed.length > 0) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [feed]);

  const filterButtons: Array<{ value: FilterType; label: string; icon: string }> = [
    { value: 'all', label: 'All', icon: 'M4 6h16M4 12h16M4 18h16' },
    { value: 'agent_action', label: 'Agents', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
    { value: 'task_transition', label: 'Tasks', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' },
    { value: 'error', label: 'Errors', icon: 'M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
  ];

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full mx-auto mb-3" />
          <p className="text-gray-400">Loading feed...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <svg
              className="w-5 h-5 text-red-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span className="text-red-400 font-medium">Error</span>
          </div>
          <p className="text-red-300 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-6 border-b border-tertiary">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-white mb-1">Live Feed</h2>
          <p className="text-sm text-gray-400">Real-time activity updates</p>
        </div>

        {/* Filter Buttons */}
        <div className="flex items-center space-x-2">
          {filterButtons.map((btn) => (
            <button
              key={btn.value}
              onClick={() => setFilter(btn.value)}
              className={`
                flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium
                transition-smooth
                ${filter === btn.value
                  ? 'bg-cyan-500 text-white'
                  : 'bg-secondary border border-tertiary text-gray-400 hover:text-white hover:border-cyan-500/30'
                }
              `}
            >
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d={btn.icon}
                />
              </svg>
              <span>{btn.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Feed Items */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto scrollbar-custom p-6 space-y-3"
      >
        {filteredFeed.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center max-w-xs">
              <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-gray-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">No Activity</h3>
              <p className="text-gray-400 text-sm">
                {filter === 'all'
                  ? 'Activity will appear here as agents work'
                  : `No ${filter.replace('_', ' ')} events yet`}
              </p>
            </div>
          </div>
        ) : (
          filteredFeed.map((entry) => (
            <FeedItem key={entry.id} entry={entry} />
          ))
        )}
      </div>
    </div>
  );
};

export default LiveFeed;
