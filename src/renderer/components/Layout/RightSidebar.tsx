import React from 'react';
import LiveFeed from '../LiveFeed';

const RightSidebar: React.FC = () => {
  return (
    <aside className="w-80 bg-[#0f0f0f] border-l border-gray-800 flex flex-col overflow-hidden flex-shrink-0">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-800">
        <h2 className="text-lg font-semibold text-gray-100 flex items-center space-x-2">
          <svg className="w-5 h-5 text-sky-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
          </svg>
          <span>Activity</span>
        </h2>
      </div>

      {/* Live Feed - Scrollable */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden">
        <LiveFeed />
      </div>
    </aside>
  );
};

export default RightSidebar;
