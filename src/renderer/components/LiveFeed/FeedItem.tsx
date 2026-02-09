import React from 'react';
import { ActivityLogEntry } from '../../../shared/types';

interface FeedItemProps {
  entry: ActivityLogEntry;
}

const FeedItem: React.FC<FeedItemProps> = ({ entry }) => {
  const getIcon = () => {
    switch (entry.type) {
      case 'agent_action':
        return (
          <svg
            className="w-4 h-4 text-cyan-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 10V3L4 14h7v7l9-11h-7z"
            />
          </svg>
        );
      case 'task_transition':
        return (
          <svg
            className="w-4 h-4 text-emerald-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
            />
          </svg>
        );
      case 'error':
        return (
          <svg
            className="w-4 h-4 text-red-400"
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
        );
      case 'decision':
        return (
          <svg
            className="w-4 h-4 text-purple-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
            />
          </svg>
        );
      default:
        return null;
    }
  };

  const getColorClasses = () => {
    switch (entry.type) {
      case 'agent_action':
        return 'border-cyan-500/20 bg-cyan-500/5 hover:border-cyan-500/30';
      case 'task_transition':
        return 'border-emerald-500/20 bg-emerald-500/5 hover:border-emerald-500/30';
      case 'error':
        return 'border-red-500/20 bg-red-500/5 hover:border-red-500/30';
      case 'decision':
        return 'border-purple-500/20 bg-purple-500/5 hover:border-purple-500/30';
      default:
        return 'border-gray-500/20 bg-gray-500/5 hover:border-gray-500/30';
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const now = new Date();
    const past = new Date(timestamp);
    const diffMs = now.getTime() - past.getTime();
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);

    if (diffSecs < 60) return `${diffSecs}s ago`;
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;

    return past.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div
      className={`border rounded-lg p-3 transition-smooth ${getColorClasses()}`}
    >
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0 mt-0.5">{getIcon()}</div>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-white break-words">{entry.message}</p>
          <div className="flex items-center space-x-3 mt-2">
            <span className="text-xs text-gray-400">
              {formatTimestamp(entry.timestamp)}
            </span>
            {entry.agentId && (
              <span className="text-xs text-gray-500">
                Agent: {entry.agentId.slice(0, 8)}
              </span>
            )}
            {entry.taskId && (
              <span className="text-xs text-gray-500">
                Task: {entry.taskId.slice(0, 8)}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeedItem;
