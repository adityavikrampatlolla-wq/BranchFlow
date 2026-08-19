import React from 'react';
import {
  AlertOctagon,
  ArrowRight,
  TrendingUp,
  UserCheck,
  CheckCircle2,
  X
} from 'lucide-react';

export default function SurgeAlertModal({ surgeData, onApplyAction, onClose }) {
  if (!surgeData || !surgeData.surge_detected) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border-2 border-red-500/60 rounded-2xl max-w-xl w-full p-6 space-y-6 shadow-2xl shadow-red-950/50 relative overflow-hidden">
        {/* Top Header Banner */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-red-500/20 text-red-400 rounded-xl border border-red-500/40">
              <AlertOctagon className="w-6 h-6 animate-bounce" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-white tracking-tight flex items-center gap-2">
                🚨 UNEXPECTED SURGE DETECTED
              </h2>
              <p className="text-xs text-red-400 font-semibold mt-0.5">
                Actual arrivals are +{surgeData.deviation_percent}% above baseline ML forecast
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* METRIC EVOLUTION COMPARISON GRID */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 text-center">
            <span className="text-slate-400 text-xs block">Queue Length</span>
            <div className="flex items-center justify-center gap-1.5 mt-1 font-bold text-slate-100 text-sm">
              <span className="line-through text-slate-500">{surgeData.queue_before}</span>
              <ArrowRight className="w-3.5 h-3.5 text-red-400" />
              <span className="text-red-400 text-base">{surgeData.queue_after}</span>
            </div>
          </div>

          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 text-center">
            <span className="text-slate-400 text-xs block">Pressure Score</span>
            <div className="flex items-center justify-center gap-1.5 mt-1 font-bold text-slate-100 text-sm">
              <span className="line-through text-slate-500">{surgeData.pressure_before}</span>
              <ArrowRight className="w-3.5 h-3.5 text-red-400" />
              <span className="text-red-400 text-base">{surgeData.pressure_after}</span>
            </div>
          </div>

          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 text-center">
            <span className="text-slate-400 text-xs block">Average Wait</span>
            <div className="flex items-center justify-center gap-1.5 mt-1 font-bold text-slate-100 text-sm">
              <span className="line-through text-slate-500">{surgeData.wait_before}m</span>
              <ArrowRight className="w-3.5 h-3.5 text-red-400" />
              <span className="text-red-400 text-base">{surgeData.wait_after}m</span>
            </div>
          </div>
        </div>

        {/* ROOT CAUSE ANALYSIS */}
        <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 space-y-2.5">
          <div className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center justify-between">
            <span>AI Root-Cause Analysis</span>
            <span className="text-slate-400 text-[11px] font-normal">Service-Mix Shift</span>
          </div>

          <div className="space-y-1.5">
            {Object.entries(surgeData.root_cause_breakdown || {}).map(([srv, pct]) => (
              <div key={srv} className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-300">
                  <span>{srv}</span>
                  <span className="font-mono font-bold text-cyan-400">{Math.round(pct * 100)}%</span>
                </div>
                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full"
                    style={{ width: `${pct * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI RECOMMENDED RESPONSE */}
        <div className="bg-cyan-950/30 p-4 rounded-xl border border-cyan-500/30 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-cyan-400 uppercase tracking-wider">
            <UserCheck className="w-4 h-4" />
            <span>AI Response Recommendation</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Move <strong className="text-cyan-300 font-mono">S007 (Neha Reddy - Universal Banker)</strong> to <strong className="text-cyan-300">Account Services</strong> for the next 45 minutes.
          </p>
          <div className="text-xs text-emerald-400 font-semibold flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Expected impact: Wait 24.8m → 10.3m | Abandonment 18% → 7%</span>
          </div>
        </div>

        {/* ACTION BUTTONS */}
        <div className="flex items-center gap-3 pt-2">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold border border-slate-700 transition-colors"
          >
            Dismiss Alert
          </button>
          <button
            onClick={() => {
              onApplyAction('S007', 'Account Services');
              onClose();
            }}
            className="flex-1 py-2.5 px-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-cyan-600/30 transition-all flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Apply Recommendation</span>
          </button>
        </div>
      </div>
    </div>
  );
}
