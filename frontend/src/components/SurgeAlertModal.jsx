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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-xs">
      <div className="bg-white border-l-4 border-red-600 border border-gray-200 rounded-lg max-w-xl w-full p-6 space-y-6 shadow-xl relative">
        {/* Top Header Banner */}
        <div className="flex items-center justify-between border-b border-gray-200 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-red-50 text-red-700 rounded-md border border-red-200">
              <AlertOctagon className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-bold text-red-900 tracking-tight flex items-center gap-2">
                CRITICAL — UNEXPECTED DEMAND SURGE
              </h2>
              <p className="text-xs text-red-700 font-semibold mt-0.5">
                Actual customer arrivals are +{surgeData.deviation_percent}% above baseline ML forecast
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-700 rounded-md hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* METRIC EVOLUTION COMPARISON GRID */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-gray-50 p-3 rounded-md border border-gray-200 text-center">
            <span className="text-gray-500 text-xs font-medium block">Queue Length</span>
            <div className="flex items-center justify-center gap-1.5 mt-1 font-bold text-gray-900 text-sm">
              <span className="line-through text-gray-400">{surgeData.queue_before}</span>
              <ArrowRight className="w-3.5 h-3.5 text-red-600" />
              <span className="text-red-700 text-base">{surgeData.queue_after}</span>
            </div>
          </div>

          <div className="bg-gray-50 p-3 rounded-md border border-gray-200 text-center">
            <span className="text-gray-500 text-xs font-medium block">Pressure Score</span>
            <div className="flex items-center justify-center gap-1.5 mt-1 font-bold text-gray-900 text-sm">
              <span className="line-through text-gray-400">{surgeData.pressure_before}</span>
              <ArrowRight className="w-3.5 h-3.5 text-red-600" />
              <span className="text-red-700 text-base">{surgeData.pressure_after}</span>
            </div>
          </div>

          <div className="bg-gray-50 p-3 rounded-md border border-gray-200 text-center">
            <span className="text-gray-500 text-xs font-medium block">Average Wait</span>
            <div className="flex items-center justify-center gap-1.5 mt-1 font-bold text-gray-900 text-sm">
              <span className="line-through text-gray-400">{surgeData.wait_before}m</span>
              <ArrowRight className="w-3.5 h-3.5 text-red-600" />
              <span className="text-red-700 text-base">{surgeData.wait_after}m</span>
            </div>
          </div>
        </div>

        {/* ROOT CAUSE ANALYSIS */}
        <div className="bg-gray-50 p-4 rounded-md border border-gray-200 space-y-2.5">
          <div className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center justify-between">
            <span>Root-Cause Breakdown</span>
            <span className="text-gray-500 text-[11px] font-normal">Service-Mix Shift</span>
          </div>

          <div className="space-y-1.5">
            {Object.entries(surgeData.root_cause_breakdown || {}).map(([srv, pct]) => (
              <div key={srv} className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-gray-700">
                  <span>{srv}</span>
                  <span className="font-mono font-bold text-blue-700">{Math.round(pct * 100)}%</span>
                </div>
                <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full"
                    style={{ width: `${pct * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RECOMMENDED RESPONSE */}
        <div className="bg-blue-50 p-4 rounded-md border border-blue-200 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#1D4ED8] uppercase tracking-wider">
            <UserCheck className="w-4 h-4" />
            <span>Recommended Response</span>
          </div>
          <p className="text-xs text-gray-800 leading-relaxed">
            Move <strong className="text-[#1D4ED8] font-mono">S007 (Neha Reddy - Universal Banker)</strong> to <strong className="text-[#1D4ED8]">Account Services</strong> for the next 45 minutes.
          </p>
          <div className="text-xs text-emerald-700 font-semibold flex items-center gap-1.5 pt-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Expected impact: Wait 24.8m → 10.3m | Abandonment 18% → 7%</span>
          </div>
        </div>

        {/* ACTION BUTTONS */}
        <div className="flex items-center gap-3 pt-2">
          <button
            onClick={onClose}
            className="flex-1 py-2 px-4 bg-white hover:bg-gray-50 text-gray-700 rounded-md text-xs font-semibold border border-gray-300 shadow-xs transition-colors"
          >
            Dismiss Alert
          </button>
          <button
            onClick={() => {
              onApplyAction('S007', 'Account Services');
              onClose();
            }}
            className="flex-1 py-2 px-4 bg-[#1D4ED8] hover:bg-[#1E3A8A] text-white rounded-md text-xs font-semibold shadow-xs transition-colors flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Apply Recommendation</span>
          </button>
        </div>
      </div>
    </div>
  );
}
