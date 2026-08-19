import React from 'react';
import { Network, Building2, MapPin, Users, Clock, Activity } from 'lucide-react';

export default function BranchNetwork({ branches, selectedBranch, onSelectBranch }) {
  const defaultStatuses = [
    { branch_id: 'BR001', name: 'Hyderabad Central', area: 'Abids', queue: 8, wait: 6.8, pressure: 48, status: 'Stable', staff: '7/10' },
    { branch_id: 'BR002', name: 'Banjara Hills', area: 'Banjara Hills', queue: 21, wait: 17.2, pressure: 82, status: 'High', staff: '5/8' },
    { branch_id: 'BR003', name: 'Hitech City', area: 'Hitech City', queue: 14, wait: 11.4, pressure: 61, status: 'Watch', staff: '6/9' },
    { branch_id: 'BR004', name: 'Secunderabad Main', area: 'Secunderabad', queue: 6, wait: 5.1, pressure: 39, status: 'Stable', staff: '7/8' },
    { branch_id: 'BR005', name: 'Kukatpally', area: 'Kukatpally', queue: 18, wait: 14.6, pressure: 74, status: 'High', staff: '5/7' },
  ];

  const networkList = (branches && branches.length > 0)
    ? branches.map((b) => {
        const fallback = defaultStatuses.find((d) => d.branch_id === b.branch_id) || {};
        return {
          branch_id: b.branch_id,
          name: b.branch_name || b.name || fallback.name,
          area: b.area || fallback.area,
          queue: b.queue_length !== undefined ? b.queue_length : fallback.queue,
          wait: b.average_wait !== undefined ? b.average_wait : fallback.wait,
          pressure: b.pressure_score !== undefined ? b.pressure_score : fallback.pressure,
          status: b.pressure_label || fallback.status || 'Stable',
          staff: b.total_staff ? `7/${b.total_staff}` : fallback.staff
        };
      })
    : defaultStatuses;

  const getStatusBadge = (status) => {
    if (status === 'High' || status === 'Critical') return 'bg-red-500/20 text-red-400 border-red-500/40';
    if (status === 'Watch') return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
    return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-cyan-500/20 text-cyan-400 rounded-xl border border-cyan-500/30">
            <Network className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              Multi-Branch Network Status
            </h2>
            <p className="text-xs text-slate-400">Real-time pressure and load monitoring across Hyderabad branch network</p>
          </div>
        </div>
      </div>

      {/* Network Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {networkList.map((b) => {
          const isSelected = selectedBranch === b.branch_id;
          return (
            <div
              key={b.branch_id}
              onClick={() => onSelectBranch(b.branch_id)}
              className={`glass-panel p-5 rounded-2xl border cursor-pointer transition-all space-y-3 ${
                isSelected
                  ? 'border-cyan-500 shadow-lg shadow-cyan-500/20 bg-slate-900/90'
                  : 'border-slate-800 hover:border-slate-700 bg-slate-900/60'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-cyan-400" />
                    {b.name}
                  </h3>
                  <span className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3" />
                    {b.area}
                  </span>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getStatusBadge(b.status)}`}>
                  {b.status}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/80 text-center text-xs">
                <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                  <span className="text-slate-400 text-[10px] block">Queue</span>
                  <span className="font-bold text-slate-200 mt-0.5 block">{b.queue}</span>
                </div>

                <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                  <span className="text-slate-400 text-[10px] block">Avg Wait</span>
                  <span className="font-bold text-slate-200 mt-0.5 block">{b.wait}m</span>
                </div>

                <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                  <span className="text-slate-400 text-[10px] block">Pressure</span>
                  <span className="font-bold text-cyan-400 mt-0.5 block">{b.pressure}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
