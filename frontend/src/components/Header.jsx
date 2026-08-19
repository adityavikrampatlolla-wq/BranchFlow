import React from 'react';
import {
  Building2,
  Clock,
  Play,
  Pause,
  RotateCcw,
  Zap,
  Radio
} from 'lucide-react';

export default function Header({
  branches,
  selectedBranch,
  setSelectedBranch,
  liveState,
  wsStatus,
  onTriggerSurge,
  onResetDemo,
  onToggleSim,
  isSimRunning
}) {
  return (
    <header className="h-16 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-6 flex items-center justify-between sticky top-0 z-20">
      {/* Branch Selector & Live Status */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 bg-slate-800/80 border border-slate-700 px-3 py-1.5 rounded-lg">
          <Building2 className="w-4 h-4 text-cyan-400" />
          <select
            value={selectedBranch}
            onChange={(e) => setSelectedBranch(e.target.value)}
            className="bg-transparent text-sm font-semibold text-slate-200 focus:outline-none cursor-pointer"
          >
            {branches.map((b) => (
              <option key={b.branch_id} value={b.branch_id} className="bg-slate-900 text-slate-200">
                {b.branch_name} ({b.area})
              </option>
            ))}
          </select>
        </div>

        {/* Live Indicator */}
        <div className="flex items-center gap-2 text-xs font-medium text-slate-300 bg-slate-800/40 border border-slate-800 px-3 py-1.5 rounded-lg">
          <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
          <span>{wsStatus.mode || 'Live Simulation'}</span>
        </div>

        {/* Simulation Clock */}
        <div className="flex items-center gap-2 text-xs font-mono font-semibold text-cyan-400 bg-cyan-950/40 border border-cyan-800/50 px-3 py-1.5 rounded-lg">
          <Clock className="w-3.5 h-3.5 text-cyan-400" />
          <span>SIM TIME: {liveState?.timestamp || '11:42 AM'}</span>
        </div>
      </div>

      {/* Hero Demo Control Buttons */}
      <div className="flex items-center gap-3">
        {/* Pause/Play Simulation */}
        <button
          onClick={onToggleSim}
          className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors border border-slate-700"
          title={isSimRunning ? "Pause Simulation" : "Start Simulation"}
        >
          {isSimRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 text-emerald-400" />}
        </button>

        {/* Reset Demo */}
        <button
          onClick={onResetDemo}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium border border-slate-700 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
          <span>Reset Demo</span>
        </button>

        {/* HERO SIMULATE SURGE BUTTON */}
        <button
          onClick={onTriggerSurge}
          className="flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white rounded-lg text-xs font-bold shadow-lg shadow-red-600/30 border border-red-500/50 transition-all transform active:scale-95"
        >
          <Zap className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
          <span>Simulate Unexpected Surge</span>
        </button>
      </div>
    </header>
  );
}
