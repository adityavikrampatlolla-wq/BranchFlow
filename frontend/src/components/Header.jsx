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

const DEFAULT_BRANCHES = [
  { branch_id: 'BR001', branch_name: 'Hyderabad Central', city: 'Hyderabad', area: 'Abids' },
  { branch_id: 'BR002', branch_name: 'Banjara Hills', city: 'Hyderabad', area: 'Banjara Hills' },
  { branch_id: 'BR003', branch_name: 'Hitech City', city: 'Hyderabad', area: 'Hitech City' },
  { branch_id: 'BR004', branch_name: 'Secunderabad Main', city: 'Hyderabad', area: 'Secunderabad' },
  { branch_id: 'BR005', branch_name: 'Kukatpally', city: 'Hyderabad', area: 'Kukatpally' }
];

export default function Header({
  branches,
  selectedBranch,
  setSelectedBranch,
  liveState,
  wsStatus,
  onTriggerSurge,
  onResetDemo,
  onToggleSim,
  isSimRunning,
  onClearLiveOverride
}) {
  const isLiveOperator = liveState?.data_source === 'LIVE_OPERATOR';
  const branchList = branches && branches.length > 0 ? branches : DEFAULT_BRANCHES;

  return (
    <header className="h-16 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-6 flex items-center justify-between sticky top-0 z-20">
      {/* Branch Selector & Live Status */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 bg-slate-800/80 border border-slate-700 px-3 py-1.5 rounded-lg">
          <Building2 className="w-4 h-4 text-cyan-400" />
          <select
            value={selectedBranch}
            onChange={(e) => setSelectedBranch(e.target.value)}
            className="bg-transparent text-sm font-semibold text-slate-200 focus:outline-none cursor-pointer"
          >
            {branchList.map((b) => (
              <option key={b.branch_id} value={b.branch_id} className="bg-slate-900 text-slate-200">
                {b.branch_name} ({b.area})
              </option>
            ))}
          </select>
        </div>

        {/* Data Source Indicator */}
        <div
          className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-all ${
            isLiveOperator
              ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-400'
              : 'bg-slate-800/40 border-slate-800 text-slate-400'
          }`}
        >
          <Radio className={`w-3.5 h-3.5 ${isLiveOperator ? 'text-emerald-400 animate-pulse' : 'text-slate-500'}`} />
          <span>
            {isLiveOperator
              ? `Live Branch Input (${liveState?.last_operator_update_time || 'Recent'})`
              : 'Synthetic Demo Data'}
          </span>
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
