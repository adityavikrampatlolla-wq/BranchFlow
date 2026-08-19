import React from 'react';
import {
  LayoutDashboard,
  AlertTriangle,
  Sliders,
  History,
  Network,
  ShieldCheck,
  Building2
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab }) {
  const navItems = [
    { id: 'command_center', label: 'Command Center', icon: LayoutDashboard },
    { id: 'surge_detection', label: 'Surge & Anomaly', icon: AlertTriangle },
    { id: 'what_if', label: 'What-If Simulator', icon: Sliders },
    { id: 'decision_log', label: 'AI Decision Log', icon: History },
    { id: 'branch_network', label: 'Branch Network', icon: Network },
    { id: 'governance', label: 'AI Governance', icon: ShieldCheck },
  ];

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-screen sticky top-0 z-30 shadow-sm">
      {/* Brand Header */}
      <div className="p-5 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#1D4ED8] rounded-md text-white">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-gray-900">
              Branch<span className="text-[#1D4ED8]">Flow</span>
            </h1>
            <p className="text-[11px] text-gray-500 font-medium">Enterprise Operations</p>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        <div className="px-3 py-2 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
          Operations Suite
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-xs font-medium transition-all ${
                isActive
                  ? 'bg-blue-50 text-[#1D4ED8] font-semibold border-r-2 border-[#1D4ED8]'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-[#1D4ED8]' : 'text-gray-400'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Platform Footer */}
      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <div className="rounded-md bg-white border border-gray-200 p-3 shadow-xs">
          <div className="text-xs font-semibold text-gray-800">BranchFlow Operations</div>
          <div className="text-[11px] text-gray-500 mt-0.5 leading-snug">
            Real-time branch orchestration & queue intelligence engine.
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[10px] text-emerald-700 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
            Simulation Clock Active
          </div>
        </div>
      </div>
    </aside>
  );
}
