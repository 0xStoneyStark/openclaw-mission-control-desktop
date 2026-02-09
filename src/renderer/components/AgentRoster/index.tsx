import React, { useState } from 'react';
import AgentCard from './AgentCard';
import { useAgents } from '../../hooks/useAgents';

const AgentRoster: React.FC = () => {
  const { agents, loading, error, startGateway } = useAgents();
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full mx-auto mb-3" />
          <p className="text-gray-400">Loading agents...</p>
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

  if (agents.length === 0) {
    return (
      <div className="p-6 flex items-center justify-center h-full">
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
                d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">No Agents</h3>
          <p className="text-gray-400 text-sm mb-4">
            Start the gateway to spawn AI agents
          </p>
          <button
            onClick={startGateway}
            className="btn-primary"
          >
            Start Gateway
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold text-white">Agent Roster</h2>
          <span className="badge badge-idle">
            {agents.length} {agents.length === 1 ? 'Agent' : 'Agents'}
          </span>
        </div>
        <p className="text-sm text-gray-400">
          Monitor and manage active AI agents
        </p>
      </div>

      <div className="space-y-4">
        {agents.map((agent) => (
          <AgentCard
            key={agent.id}
            agent={agent}
            onClick={() => setSelectedAgentId(agent.id)}
          />
        ))}
      </div>

      {agents.length > 0 && (
        <div className="mt-6 pt-6 border-t border-tertiary">
          <button
            onClick={startGateway}
            className="btn-secondary w-full"
          >
            <svg
              className="w-4 h-4 inline-block mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Spawn New Agent
          </button>
        </div>
      )}
    </div>
  );
};

export default AgentRoster;
