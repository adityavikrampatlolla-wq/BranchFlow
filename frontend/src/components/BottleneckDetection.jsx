import React, { useState } from 'react';
import {
  AlertTriangle,
  Flame,
  Clock,
  Users,
  TrendingUp,
  Activity,
  ArrowRight,
  ChevronRight,
  X,
  Sparkles,
  ShieldAlert,
  BarChart3
} from 'lucide-react';

export default function BottleneckDetection({ serviceLoads, onScrollToActionCenter }) {
  const [selectedService, setSelectedService] = useState(null);

  if (!serviceLoads || serviceLoads.length === 0) {
    return (
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 text-center text-xs text-slate-400">
        Loading real-time service load metrics...
      </div>
    );
  }

  // Find primary bottleneck
  const primaryBottleneck = serviceLoads.find((s) => s.is_primary_bottleneck) || serviceLoads[0];

  const getStatusBadge = (status, isPrimary) => {
    if (isPrimary || status === 'BOTTLENECK' || status === 'CRITICAL') {
      return 'bg-red-500/20 text-red-400 border-red-500/40 animate-pulse';
    }
    if (status === 'HIGH') {
      return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
    }
    if (status === 'WATCH') {
      return 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40';
    }
    return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';
  };

  const getBarColor = (status, isPrimary) => {
    if (isPrimary || status === 'BOTTLENECK' || status === 'CRITICAL') return 'bg-gradient-to-r from-red-600 to-rose-500';
    if (status === 'HIGH') return 'bg-gradient-to-r from-amber-600 to-amber-400';
    if (status === 'WATCH') return 'bg-gradient-to-r from-cyan-600 to-cyan-400';
    return 'bg-gradient-to-r from-emerald-600 to-emerald-400';
  };

  return (
    <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
      {/* Component Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-red-500/20 text-red-400 rounded-xl border border-red-500/30">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              Bottleneck Detection & Service Load
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-950 text-red-300 border border-red-800 uppercase tracking-wider">
                Admin Intelligence
              </span>
            </h2>
            <p className="text-xs text-slate-400">Real-time service-line pressure monitoring across branch operations</p>
          </div>
        </div>

        <div className="text-xs font-mono text-slate-400 flex items-center gap-3">
          <span>Primary Bottleneck: <strong className="text-red-400">{primaryBottleneck?.service_name}</strong></span>
        </div>
      </div>

      {/* Service Lines List */}
      <div className="space-y-3">
        {serviceLoads.map((srv) => {
          const isPrimary = srv.is_primary_bottleneck;
          return (
            <div
              key={srv.service_id}
              onClick={() => setSelectedService(srv)}
              className={`p-4 rounded-xl border transition-all cursor-pointer space-y-2.5 ${
                isPrimary
                  ? 'bg-slate-900/90 border-red-500/40 shadow-lg shadow-red-500/10 hover:border-red-500/60'
                  : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-bold text-slate-100">{srv.service_name}</h3>
                  {isPrimary && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-red-600 text-white flex items-center gap-1 shadow-sm">
                      <Flame className="w-3 h-3" />
                      PRIMARY BOTTLENECK
                    </span>
                  )}
                  {srv.is_forecast_bottleneck && !isPrimary && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      BOTTLENECK EXPECTED (~15m)
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-4 text-xs font-mono">
                  <span className="text-slate-400">Queue: <strong className="text-slate-200">{srv.queue}</strong></span>
                  <span className="text-slate-400">Load: <strong className={isPrimary ? 'text-red-400 font-bold' : 'text-cyan-400'}>{srv.load_percent}%</strong></span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getStatusBadge(srv.status, isPrimary)}`}>
                    {srv.status}
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-600 shrink-0" />
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                <div
                  className={`h-full transition-all duration-500 rounded-full ${getBarColor(srv.status, isPrimary)}`}
                  style={{ width: `${Math.min(100, srv.load_percent)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Dynamic Root-Cause Analysis Panel */}
      {primaryBottleneck && (
        <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-red-400" />
              <h3 className="text-xs font-bold text-slate-100 uppercase tracking-wider">
                Root-Cause Analysis — {primaryBottleneck.service_name}
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-950 text-red-400 border border-red-800 font-mono">
              {primaryBottleneck.status}
            </span>
          </div>

          {/* Metric Cards Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400 font-medium block">Queue Length</span>
              <span className="text-sm font-bold text-red-400 font-mono">{primaryBottleneck.queue} customers</span>
            </div>

            <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400 font-medium block">Demand Surge</span>
              <span className="text-sm font-bold text-amber-400 font-mono">+{primaryBottleneck.demand_deviation_percent}%</span>
            </div>

            <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400 font-medium block">Avg Service Duration</span>
              <span className="text-sm font-bold text-cyan-400 font-mono">{primaryBottleneck.avg_service_minutes} min</span>
            </div>

            <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400 font-medium block">Trained Staff on Floor</span>
              <span className="text-sm font-bold text-emerald-400 font-mono">
                {primaryBottleneck.staff_available} / {primaryBottleneck.staff_required}
              </span>
            </div>
          </div>

          {/* AI Root Cause Synthesis */}
          <div className="bg-slate-900/60 p-3.5 rounded-lg border border-slate-800/80 space-y-1.5">
            <div className="text-[11px] font-bold text-cyan-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Root Cause Synthesis</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-sans">
              {primaryBottleneck.root_cause_summary ||
                `${primaryBottleneck.service_name} is currently the primary bottleneck because demand increased ${primaryBottleneck.demand_deviation_percent}% while trained capacity (${primaryBottleneck.staff_available}/${primaryBottleneck.staff_required}) is below required operational level.`}
            </p>
          </div>

          {/* Link to AI Action Center Button */}
          <div className="flex justify-end pt-1">
            <button
              onClick={onScrollToActionCenter}
              className="py-2 px-4 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white rounded-lg text-xs font-bold shadow-md shadow-red-600/20 flex items-center gap-2 transition-all"
            >
              <span>View AI Action & Resolve Bottleneck</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Interactive Clickable Service Detail Modal */}
      {selectedService && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-md w-full space-y-4 shadow-2xl relative">
            <button
              onClick={() => setSelectedService(null)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-white rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider font-mono">Service Load Detail</span>
              <h3 className="text-base font-bold text-slate-100">{selectedService.service_name}</h3>
              <span className="text-xs text-slate-400 block">{selectedService.category}</span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Current Queue</span>
                <span className="font-mono text-sm font-bold text-slate-100">{selectedService.queue} customers</span>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Current Load</span>
                <span className="font-mono text-sm font-bold text-cyan-400">{selectedService.load_percent}%</span>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Avg Duration</span>
                <span className="font-mono text-sm font-bold text-slate-200">{selectedService.avg_service_minutes} min</span>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block">15m Forecast Load</span>
                <span className="font-mono text-sm font-bold text-amber-400">{selectedService.forecast_load_15m}%</span>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Staff Assigned</span>
                <span className="font-mono text-sm font-bold text-emerald-400">
                  {selectedService.staff_available} / {selectedService.staff_required}
                </span>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Demand Deviation</span>
                <span className="font-mono text-sm font-bold text-purple-400">+{selectedService.demand_deviation_percent}%</span>
              </div>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs space-y-1">
              <span className="font-bold text-slate-200 block">Operational Diagnostic</span>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                {selectedService.root_cause_summary}
              </p>
            </div>

            <button
              onClick={() => setSelectedService(null)}
              className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl text-xs border border-slate-700 transition-colors"
            >
              Close Detail
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
