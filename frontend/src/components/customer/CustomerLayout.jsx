import React from 'react';
import { Search, MapPin, UserPlus, MessageSquareCode, Building2, Layers } from 'lucide-react';

export default function CustomerLayout({ activeTab, setActiveTab, onNavigateAdmin, children }) {
  const navItems = [
    { id: 'home', label: 'Home', icon: Search },
    { id: 'services', label: 'Services', icon: Layers },
    { id: 'branch_finder', label: 'Find a Branch', icon: MapPin },
    { id: 'account_opening', label: 'Account Opening', icon: UserPlus },
    { id: 'assistant', label: 'Banking Assistant', icon: MessageSquareCode },
  ];

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#111827] flex flex-col font-sans">
      {/* Customer Top Header Bar */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30 px-6 py-3 shadow-xs">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('home')}>
            <div className="p-2 bg-[#1D4ED8] rounded-md text-white font-bold text-sm">
              BF
            </div>
            <div>
              <div className="text-base font-bold tracking-tight text-gray-900 flex items-center gap-2">
                Branch<span className="text-[#1D4ED8]">Flow</span>
                <span className="px-2 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-[10px] text-[#1D4ED8] font-semibold">Customer Portal</span>
              </div>
              <p className="text-[11px] text-gray-500 font-medium">Smarter digital guidance & branch visit planning.</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 bg-gray-50 p-1 rounded-md border border-gray-200">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-white text-[#1D4ED8] shadow-xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Role Switcher Link to Admin */}
          <button
            onClick={onNavigateAdmin}
            className="flex items-center gap-1.5 text-xs text-gray-600 hover:text-[#1D4ED8] font-medium px-3 py-1.5 rounded-md border border-gray-300 bg-white hover:bg-gray-50 transition-colors shadow-xs"
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Admin Login</span>
          </button>
        </div>
      </header>

      {/* Main Page Content */}
      <main className="flex-1 max-w-6xl mx-auto w-full p-6 space-y-6">
        {children}
      </main>

      {/* Customer Footer */}
      <footer className="border-t border-gray-200 bg-white py-6 px-6 mt-12 text-center text-xs text-gray-500">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <span className="font-semibold text-gray-800">BranchFlow Services</span> — Self-service guidance & branch visit optimization.
          </div>
          <div className="flex items-center gap-4 text-gray-500">
            <span>Public Customer Access</span>
            <span>•</span>
            <span>Synthetic Banking Data</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
