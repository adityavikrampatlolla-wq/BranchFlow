import React, { useEffect, useState } from 'react';
import { History, ShieldCheck, Clock } from 'lucide-react';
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
    if (type === 'SURGE_DETECTED') return 'badge-critical';
    if (type === 'ACTION_APPLIED') return 'badge-success';
    if (type === 'RECOMMENDATION') return 'badge-info';
    return 'bg-gray-100 text-gray-700 border border-gray-200';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-50 text-[#1D4ED8] rounded-md border border-blue-100">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
              Decision & Operational Audit Log
            </h2>
            <p className="text-xs text-gray-500">Auditable chronological record of AI predictions, surge events, and manager actions</p>
          </div>
        </div>
        <div className="text-xs text-gray-600 flex items-center gap-1 font-mono">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Audit Trail Active</span>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-xs space-y-4">
        <div className="relative border-l-2 border-gray-200 ml-4 pl-6 space-y-5">
          {logs.map((log) => (
            <div key={log.entry_id} className="relative group">
              {/* Timeline Dot */}
              <div className="absolute -left-[31px] top-1.5 w-3 h-3 rounded-full bg-[#1D4ED8] border-4 border-white shadow-xs" />

              <div className="bg-gray-50 border border-gray-200 p-4 rounded-md space-y-2 hover:border-gray-300 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getEventBadge(log.event_type)}`}>
                      {log.event_type}
                    </span>
                    <h3 className="text-xs font-bold text-gray-900">{log.title}</h3>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-500 font-mono">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{log.timestamp}</span>
                  </div>
                </div>

                <p className="text-xs text-gray-700 leading-relaxed">
                  {log.description}
                </p>

                <div className="text-xs text-blue-700 font-mono pt-1 font-medium">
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
