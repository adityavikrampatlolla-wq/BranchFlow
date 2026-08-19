import React, { useState } from 'react';
import {
  AlertTriangle,
  Flame,
  ChevronRight,
  X,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';

export default function BottleneckDetection({ serviceLoads, onScrollToActionCenter }) {
  const [selectedService, setSelectedService] = useState(null);

  if (!serviceLoads || serviceLoads.length === 0) {
    return (
      <div className="bg-white p-6 rounded-lg border border-gray-200 text-center text-xs text-gray-500">
        Loading real-time service load metrics...
      </div>
    );
  }

  // Find primary bottleneck
  const primaryBottleneck = serviceLoads.find((s) => s.is_primary_bottleneck) || serviceLoads[0];

  const getStatusBadge = (status, isPrimary) => {
    if (isPrimary || status === 'BOTTLENECK' || status === 'CRITICAL') {
      return 'badge-critical';
    }
    if (status === 'HIGH') {
      return 'badge-warning';
    }
    if (status === 'WATCH') {
      return 'badge-info';
    }
    return 'badge-success';
  };

  const getBarColor = (status, isPrimary) => {
    if (isPrimary || status === 'BOTTLENECK' || status === 'CRITICAL') return 'bg-red-600';
    if (status === 'HIGH') return 'bg-amber-500';
    if (status === 'WATCH') return 'bg-blue-600';
    return 'bg-emerald-600';
  };

  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-xs space-y-6">
      {/* Component Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-gray-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-red-50 text-red-700 rounded-md border border-red-200">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
              Bottleneck Detection & Service Load
            </h2>
            <p className="text-xs text-gray-500">Real-time service-line capacity monitoring across branch operations</p>
          </div>
        </div>

        <div className="text-xs font-mono text-gray-600 flex items-center gap-3">
          <span>Primary Bottleneck: <strong className="text-red-700">{primaryBottleneck?.service_name}</strong></span>
        </div>
      </div>

      {/* Service Lines Table / List */}
      <div className="space-y-3">
        {serviceLoads.map((srv) => {
          const isPrimary = srv.is_primary_bottleneck;
          return (
            <div
              key={srv.service_id}
              onClick={() => setSelectedService(srv)}
              className={`p-4 rounded-md border transition-colors cursor-pointer space-y-2.5 ${
                isPrimary
                  ? 'bg-red-50/40 border-red-200 hover:border-red-300'
                  : 'bg-white border-gray-200 hover:bg-gray-50'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-bold text-gray-900">{srv.service_name}</h3>
                  {isPrimary && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-700 text-white flex items-center gap-1">
                      <Flame className="w-3 h-3" />
                      PRIMARY BOTTLENECK
                    </span>
                  )}
                  {srv.is_forecast_bottleneck && !isPrimary && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 text-amber-600" />
                      EXPECTED (~15m)
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-4 text-xs font-mono">
                  <span className="text-gray-500">Queue: <strong className="text-gray-900">{srv.queue}</strong></span>
                  <span className="text-gray-500">Load: <strong className={isPrimary ? 'text-red-700 font-bold' : 'text-blue-700'}>{srv.load_percent}%</strong></span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusBadge(srv.status, isPrimary)}`}>
                    {srv.status}
                  </span>
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden border border-gray-200">
                <div
                  className={`h-full transition-all duration-300 rounded-full ${getBarColor(srv.status, isPrimary)}`}
                  style={{ width: `${Math.min(100, srv.load_percent)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Dynamic Root-Cause Analysis Panel */}
      {primaryBottleneck && (
        <div className="bg-gray-50 border border-gray-200 rounded-md p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-gray-200 pb-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-red-700" />
              <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                Root-Cause Analysis — {primaryBottleneck.service_name}
              </h3>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold badge-critical">
              {primaryBottleneck.status}
            </span>
          </div>

          {/* Metric Cards Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white p-3 rounded-md border border-gray-200">
              <span className="text-[10px] text-gray-500 font-medium block">Queue Length</span>
              <span className="text-sm font-bold text-red-700 font-mono">{primaryBottleneck.queue} customers</span>
            </div>

            <div className="bg-white p-3 rounded-md border border-gray-200">
              <span className="text-[10px] text-gray-500 font-medium block">Demand Surge</span>
              <span className="text-sm font-bold text-amber-700 font-mono">+{primaryBottleneck.demand_deviation_percent}%</span>
            </div>

            <div className="bg-white p-3 rounded-md border border-gray-200">
              <span className="text-[10px] text-gray-500 font-medium block">Avg Service Duration</span>
              <span className="text-sm font-bold text-blue-700 font-mono">{primaryBottleneck.avg_service_minutes} min</span>
            </div>

            <div className="bg-white p-3 rounded-md border border-gray-200">
              <span className="text-[10px] text-gray-500 font-medium block">Staff on Floor</span>
              <span className="text-sm font-bold text-emerald-700 font-mono">
                {primaryBottleneck.staff_available} / {primaryBottleneck.staff_required}
              </span>
            </div>
          </div>

          {/* AI Root Cause Synthesis */}
          <div className="bg-white p-3.5 rounded-md border border-gray-200 space-y-1">
            <div className="text-xs font-semibold text-gray-900">Root Cause Operational Assessment</div>
            <p className="text-xs text-gray-600 leading-relaxed">
              {primaryBottleneck.root_cause_summary ||
                `${primaryBottleneck.service_name} is currently the primary bottleneck because demand increased ${primaryBottleneck.demand_deviation_percent}% while trained capacity (${primaryBottleneck.staff_available}/${primaryBottleneck.staff_required}) is below required operational level.`}
            </p>
          </div>

          {/* Link to AI Action Center Button */}
          <div className="flex justify-end pt-1">
            <button
              onClick={onScrollToActionCenter}
              className="py-2 px-4 bg-[#1D4ED8] hover:bg-[#1E3A8A] text-white rounded-md text-xs font-semibold shadow-xs flex items-center gap-2 transition-colors"
            >
              <span>View Action Center & Resolve Bottleneck</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Interactive Clickable Service Detail Modal */}
      {selectedService && (
        <div className="fixed inset-0 z-50 bg-gray-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-gray-200 p-6 rounded-lg max-w-md w-full space-y-4 shadow-lg relative">
            <button
              onClick={() => setSelectedService(null)}
              className="absolute top-4 right-4 p-1 text-gray-400 hover:text-gray-700 rounded-md"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-[#1D4ED8] uppercase tracking-wider font-mono">Service Line Detail</span>
              <h3 className="text-base font-bold text-gray-900">{selectedService.service_name}</h3>
              <span className="text-xs text-gray-500 block">{selectedService.category}</span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-gray-50 p-3 rounded-md border border-gray-200">
                <span className="text-[10px] text-gray-500 block">Current Queue</span>
                <span className="font-mono text-sm font-bold text-gray-900">{selectedService.queue} customers</span>
              </div>

              <div className="bg-gray-50 p-3 rounded-md border border-gray-200">
                <span className="text-[10px] text-gray-500 block">Current Load</span>
                <span className="font-mono text-sm font-bold text-blue-700">{selectedService.load_percent}%</span>
              </div>

              <div className="bg-gray-50 p-3 rounded-md border border-gray-200">
                <span className="text-[10px] text-gray-500 block">Avg Duration</span>
                <span className="font-mono text-sm font-bold text-gray-800">{selectedService.avg_service_minutes} min</span>
              </div>

              <div className="bg-gray-50 p-3 rounded-md border border-gray-200">
                <span className="text-[10px] text-gray-500 block">15m Forecast Load</span>
                <span className="font-mono text-sm font-bold text-amber-700">{selectedService.forecast_load_15m}%</span>
              </div>

              <div className="bg-gray-50 p-3 rounded-md border border-gray-200">
                <span className="text-[10px] text-gray-500 block">Staff Assigned</span>
                <span className="font-mono text-sm font-bold text-emerald-700">
                  {selectedService.staff_available} / {selectedService.staff_required}
                </span>
              </div>

              <div className="bg-gray-50 p-3 rounded-md border border-gray-200">
                <span className="text-[10px] text-gray-500 block">Demand Deviation</span>
                <span className="font-mono text-sm font-bold text-purple-700">+{selectedService.demand_deviation_percent}%</span>
              </div>
            </div>

            <div className="bg-gray-50 p-3.5 rounded-md border border-gray-200 text-xs space-y-1">
              <span className="font-semibold text-gray-900 block">Operational Diagnostic</span>
              <p className="text-gray-600 text-[11px] leading-relaxed">
                {selectedService.root_cause_summary}
              </p>
            </div>

            <button
              onClick={() => setSelectedService(null)}
              className="w-full py-2 bg-white hover:bg-gray-50 text-gray-700 font-semibold rounded-md text-xs border border-gray-300 shadow-xs transition-colors"
            >
              Close Detail
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
