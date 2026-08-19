import React from 'react';
import Sidebar from '../Sidebar';
import Header from '../Header';
import { LogOut } from 'lucide-react';

export default function AdminLayout({
  activeTab,
  setActiveTab,
  branches,
  selectedBranch,
  setSelectedBranch,
  liveState,
  wsStatus,
  onTriggerSurge,
  onResetDemo,
  onToggleSim,
  isSimRunning,
  onLogoutAdmin,
  children
}) {
  return (
    <div className="flex min-h-screen bg-[#F7F8FA] text-[#111827] font-sans">
      {/* Admin Sidebar */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Admin View */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky Admin Header */}
        <div className="relative">
          <Header
            branches={branches}
            selectedBranch={selectedBranch}
            setSelectedBranch={setSelectedBranch}
            liveState={liveState}
            wsStatus={wsStatus}
            onTriggerSurge={onTriggerSurge}
            onResetDemo={onResetDemo}
            onToggleSim={onToggleSim}
            isSimRunning={isSimRunning}
          />
          {/* Logout Button Overlay */}
          <div className="absolute right-4 top-3.5 z-30">
            <button
              onClick={onLogoutAdmin}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-gray-50 text-gray-700 hover:text-red-700 rounded-md text-xs font-semibold border border-gray-300 shadow-xs transition-colors"
              title="Logout Admin"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* View Content */}
        <main className="flex-1 p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
