import React from 'react';
import {
  LayoutDashboard,
  AlertTriangle,
  MessageSquareCode,
  Sliders,
  History,
  Network,
  ShieldCheck,
  Cpu
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab }) {
  const navItems = [
    { id: 'command_center', label: 'Command Center', icon: LayoutDashboard },
    { id: 'surge_detection', label: 'Surge & Anomaly', icon: AlertTriangle },
    { id: 'customer_assistant', label: 'Customer Assistant', icon: MessageSquareCode },
    { id: 'what_if', label: 'What-If Simulator', icon: Sliders },
    { id: 'decision_log', label: 'AI Decision Log', icon: History },
    { id: 'branch_network', label: 'Branch Network', icon: Network },
    { id: 'governance', label: 'AI Governance', icon: ShieldCheck },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-screen sticky top-0 z-30">
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-tr from-cyan-500 to-blue-600 rounded-xl shadow-lg shadow-cyan-500/20 text-white">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-white font-mono">
              Branch<span className="text-cyan-400">Flow</span>
            </h1>
            <p className="text-xs text-slate-400 font-medium mt-0.5">Orchestration Platform</p>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
        <div className="px-3 py-2 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
          Intelligence Suite
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shadow-sm shadow-cyan-500/10'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* TCS Positioning Footer */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950/40">
        <div className="rounded-lg bg-slate-800/40 border border-slate-700/50 p-3">
          <div className="text-xs font-semibold text-slate-300">TCS Hackathon Concept</div>
          <div className="text-[11px] text-slate-400 mt-1 leading-snug">
            Intelligent orchestration layer for BaNCS banking ecosystem.
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 text-[10px] text-emerald-400 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            Synthetic Banking Data
          </div>
        </div>
      </div>
    </aside>
  );
}
