import React from 'react';
import { Cpu, Search, MapPin, UserPlus, MessageSquareCode, Building2, HelpCircle, Layers } from 'lucide-react';

export default function CustomerLayout({ activeTab, setActiveTab, onNavigateAdmin, children }) {
  const navItems = [
    { id: 'home', label: 'Home', icon: Search },
    { id: 'services', label: 'Services', icon: Layers },
    { id: 'branch_finder', label: 'Find a Branch', icon: MapPin },
    { id: 'account_opening', label: 'Account Opening', icon: UserPlus },
    { id: 'assistant', label: 'Smart Assistant', icon: MessageSquareCode },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Customer Top Header Bar */}
      <header className="bg-slate-900/90 border-b border-slate-800 sticky top-0 z-30 backdrop-blur-md px-6 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('home')}>
            <div className="p-2 bg-gradient-to-tr from-cyan-500 to-blue-600 rounded-xl shadow-md text-white">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <div className="text-base font-extrabold tracking-tight text-white font-mono flex items-center gap-2">
                Branch<span className="text-cyan-400">Flow</span>
                <span className="px-2 py-0.5 rounded-full bg-cyan-950 border border-cyan-800 text-[10px] text-cyan-300 font-sans font-medium">Customer Portal</span>
              </div>
              <p className="text-[11px] text-slate-400">Your smarter way to visit the bank.</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-950/60 p-1.5 rounded-xl border border-slate-800">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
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
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-cyan-400 font-medium px-3 py-1.5 rounded-lg border border-slate-800 hover:border-cyan-500/40 transition-colors"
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
      <footer className="border-t border-slate-900 bg-slate-950 py-6 px-6 mt-12 text-center text-xs text-slate-500">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <span className="font-semibold text-slate-400">BranchFlow Services</span> — Self-service guidance & branch wait optimization.
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <span>No login required for customer guidance</span>
            <span>•</span>
            <span>Synthetic Banking Data</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
