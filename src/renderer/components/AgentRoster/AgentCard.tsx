import React from 'react';
import { Agent } from '../../../shared/types';

interface AgentCardProps {
  agent: Agent;
  onClick?: () => void;
}

const AgentCard: React.FC<AgentCardProps> = ({ agent, onClick }) => {
  const getStatusColor = (status: Agent['status']) => {
    switch (status) {
      case 'idle':
        return 'status-indicator-idle';
      case 'working':
        return 'status-indicator-working';
      case 'paused':
        return 'status-indicator-paused';
      case 'error':
        return 'status-indicator-error';
      default:
        return 'status-indicator-idle';
    }
  };

  const getStatusBadge = (status: Agent['status']) => {
    switch (status) {
      case 'idle':
        return 'badge-idle';
      case 'working':
        return 'badge-working';
      case 'paused':
        return 'badge-paused';
      case 'error':
        return 'badge-error';
      default:
        return 'badge-idle';
    }
  };

  const formatTimestamp = (timestamp: string | null) => {
    if (!timestamp) return 'Never';

    const now = new Date();
    const past = new Date(timestamp);
    const diffMs = now.getTime() - past.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  return (
    <div
      onClick={onClick}
      className="card hover:shadow-lg hover:-translate-y-0.5 hover:glow-cyan cursor-pointer group"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className={`status-indicator ${getStatusColor(agent.status)}`} />
          <h3 className="font-semibold text-white group-hover:text-cyan-400 transition-smooth">
            {agent.name}
          </h3>
        </div>
        <span className={`badge ${getStatusBadge(agent.status)}`}>
          {agent.status}
        </span>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-400">Last Activity</span>
          <span className="text-gray-300 font-medium">
            {formatTimestamp(agent.lastActivity)}
          </span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-400">Created</span>
          <span className="text-gray-300 font-medium">
            {formatTimestamp(agent.createdAt)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default AgentCard;
