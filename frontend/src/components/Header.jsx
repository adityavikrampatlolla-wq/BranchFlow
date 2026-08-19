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
  const isSurgeActive = liveState?.surge_detected;

  return (
    <header className="h-16 bg-white border-b border-gray-200 px-6 flex items-center justify-between sticky top-0 z-20 shadow-xs">
      {/* Branch Selector & Live Status */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-md">
          <Building2 className="w-4 h-4 text-[#1D4ED8]" />
          <select
            value={selectedBranch}
            onChange={(e) => setSelectedBranch(e.target.value)}
            className="bg-transparent text-xs font-semibold text-gray-900 focus:outline-none cursor-pointer"
          >
            {branchList.map((b) => (
              <option key={b.branch_id} value={b.branch_id} className="bg-white text-gray-900">
                {b.branch_name} ({b.area})
              </option>
            ))}
          </select>
        </div>

        {/* Data Source Indicator */}
        <div
          className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-md border ${
            isLiveOperator
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
              : 'bg-gray-50 border-gray-200 text-gray-600'
          }`}
        >
          <Radio className={`w-3.5 h-3.5 ${isLiveOperator ? 'text-emerald-600' : 'text-gray-400'}`} />
          <span>
            {isLiveOperator
              ? `Live Branch Input (${liveState?.last_operator_update_time || 'Recent'})`
              : 'Synthetic Demo Baseline'}
          </span>
        </div>

        {/* Simulation Clock */}
        <div className="flex items-center gap-1.5 text-xs font-mono font-medium text-[#1D4ED8] bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-md">
          <Clock className="w-3.5 h-3.5 text-[#1D4ED8]" />
          <span>SIM TIME: {liveState?.timestamp || '11:42 AM'}</span>
        </div>
      </div>

      {/* Hero Demo Control Buttons */}
      <div className="flex items-center gap-2.5">
        {/* Pause/Play Simulation */}
        <button
          onClick={onToggleSim}
          className="p-1.5 bg-white hover:bg-gray-50 text-gray-700 rounded-md transition-colors border border-gray-300 shadow-xs"
          title={isSimRunning ? "Pause Simulation" : "Start Simulation"}
        >
          {isSimRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 text-emerald-600" />}
        </button>

        {/* Reset Demo */}
        <button
          onClick={onResetDemo}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-gray-50 text-gray-700 rounded-md text-xs font-medium border border-gray-300 shadow-xs transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5 text-gray-500" />
          <span>Reset Demo</span>
        </button>

        {/* SIMULATE SURGE BUTTON */}
        <button
          onClick={onTriggerSurge}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md shadow-xs transition-colors ${
            isSurgeActive
              ? 'bg-red-700 hover:bg-red-800 text-white'
              : 'bg-[#1D4ED8] hover:bg-[#1E3A8A] text-white'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          <span>Simulate Unexpected Surge</span>
        </button>
      </div>
    </header>
  );
}
