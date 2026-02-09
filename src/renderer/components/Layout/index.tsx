import React from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import MainContent from './MainContent';
import RightSidebar from './RightSidebar';

interface LayoutProps {
  children?: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="h-screen w-screen flex flex-col bg-[#0a0a0a] text-white overflow-hidden">
      {/* Header */}
      <Header />

      {/* Main content area - three columns */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar - Agents */}
        <Sidebar />

        {/* Center - Main Content */}
        <MainContent />

        {/* Right Sidebar - Activity Feed */}
        <RightSidebar />
      </div>
    </div>
  );
};

export default Layout;
