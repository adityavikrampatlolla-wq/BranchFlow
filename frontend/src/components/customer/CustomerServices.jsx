import React, { useState, useEffect } from 'react';
import { Layers, Clock, FileCheck, Smartphone, Building2, CheckCircle2, ArrowRight } from 'lucide-react';
import { apiClient } from '../../api/client';

export default function CustomerServices({ onSelectService }) {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const data = await apiClient.getCustomerServices();
      setServices(data);
    } catch (err) {
      console.error('Error loading services:', err);
    } finally {
      setLoading(false);
    }
  };

  const getBadgeClass = (s) => {
    if (s.digital_available) return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';
    if (s.specialist_required) return 'bg-purple-500/20 text-purple-400 border-purple-500/40';
    return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-cyan-500/20 text-cyan-400 rounded-xl border border-cyan-500/30">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100">Banking Services Catalogue</h2>
            <p className="text-xs text-slate-400">Explore digital self-service availability, branch requirements, and document checklists</p>
          </div>
        </div>
      </div>

      {/* Services Grid */}
      {loading ? (
        <div className="text-xs text-slate-400 text-center py-12">Loading services catalogue...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map((srv) => (
            <div
              key={srv.service_id}
              className="glass-panel p-5 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400">{srv.category}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getBadgeClass(srv)}`}>
                    {srv.digital_available ? 'Digital Available' : (srv.specialist_required ? 'Specialist Needed' : 'Branch Required')}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-100">{srv.name}</h3>

                <div className="flex items-center gap-1.5 text-xs text-cyan-400 font-mono">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Est. Time: {srv.avg_service_minutes} mins</span>
                </div>

                {/* Documents */}
                <div className="pt-2 space-y-1">
                  <span className="text-[11px] text-slate-400 font-medium block">Required Documents:</span>
                  <div className="flex flex-wrap gap-1">
                    {srv.documents.map((doc, idx) => (
                      <span key={idx} className="px-2 py-0.5 bg-slate-950 text-slate-300 text-[10px] rounded border border-slate-800">
                        {doc}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <button
                onClick={() => onSelectService(srv.name)}
                className="w-full py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition-colors flex items-center justify-center gap-1.5 mt-3"
              >
                <span>{srv.digital_available ? 'Check Digital Instructions' : 'Prepare Branch Visit'}</span>
                <ArrowRight className="w-3.5 h-3.5 text-cyan-400" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
