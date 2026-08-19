import React, { useEffect, useState } from 'react';
import { History, ShieldCheck, Clock, FileText } from 'lucide-react';
import { apiClient } from '../api/client';

export default function DecisionLog({ branchId = 'BR001' }) {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    fetchLogs();
  }, [branchId]);

  const fetchLogs = async () => {
    try {
      const data = await apiClient.getDecisionLog(branchId);
      setLogs(data);
    } catch (err) {
      console.error('Error fetching decision log:', err);
    }
  };

  const getEventBadge = (type) => {
    if (type === 'SURGE_DETECTED') return 'bg-red-500/20 text-red-400 border-red-500/40';
    if (type === 'ACTION_APPLIED') return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';
    if (type === 'RECOMMENDATION') return 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40';
    return 'bg-slate-800 text-slate-300 border-slate-700';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-cyan-500/20 text-cyan-400 rounded-xl border border-cyan-500/30">
            <History className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              AI Decision & Governance Log
            </h2>
            <p className="text-xs text-slate-400">Auditable chronological record of AI predictions, surge events, and human manager decisions</p>
          </div>
        </div>
        <div className="text-xs text-slate-400 flex items-center gap-1 font-mono">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Audit Trail Active</span>
        </div>
      </div>

      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        <div className="relative border-l-2 border-slate-800 ml-4 pl-6 space-y-6">
          {logs.map((log) => (
            <div key={log.entry_id} className="relative group">
              {/* Timeline Dot */}
              <div className="absolute -left-[31px] top-1.5 w-3 h-3 rounded-full bg-cyan-400 border-4 border-slate-900 shadow-sm" />

              <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-2 hover:border-slate-700 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getEventBadge(log.event_type)}`}>
                      {log.event_type}
                    </span>
                    <h3 className="text-xs font-bold text-slate-200">{log.title}</h3>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-slate-500 font-mono">
                    <Clock className="w-3 h-3" />
                    <span>{log.timestamp}</span>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {log.description}
                </p>

                <div className="text-xs text-cyan-400 font-mono pt-1">
                  Impact: {log.impact_summary}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
