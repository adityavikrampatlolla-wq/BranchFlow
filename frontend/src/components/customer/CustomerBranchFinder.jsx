import React, { useState, useEffect } from 'react';
import { MapPin, Building2, Clock, CheckCircle2, Navigation, ArrowRight } from 'lucide-react';
import { apiClient } from '../../api/client';

export default function CustomerBranchFinder() {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCustomerBranches();
  }, []);

  const fetchCustomerBranches = async () => {
    try {
      const data = await apiClient.getCustomerBranches();
      setBranches(data);
    } catch (err) {
      console.error('Error loading customer branches:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    if (status === 'Good availability') return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';
    if (status === 'Moderate demand') return 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40';
    return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-cyan-500/20 text-cyan-400 rounded-xl border border-cyan-500/30">
            <MapPin className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100">Smart Branch Finder</h2>
            <p className="text-xs text-slate-400">Nearest branch recommendations ranked by distance, predicted wait time, and service availability</p>
          </div>
        </div>
      </div>

      {/* Branch Cards */}
      {loading ? (
        <div className="text-xs text-slate-400 text-center py-12">Finding optimal branch locations...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {branches.map((b) => (
            <div
              key={b.branch_id}
              className="glass-panel p-5 rounded-2xl border border-slate-800 hover:border-cyan-500/40 transition-all space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                      <Building2 className="w-4 h-4 text-cyan-400" />
                      {b.branch_name}
                    </h3>
                    <span className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-slate-500" />
                      {b.area}, {b.city}
                    </span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getStatusBadge(b.availability_status)}`}>
                    {b.availability_status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                  <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">Distance</span>
                    <span className="font-bold text-cyan-400 text-sm font-mono">{b.distance_km} km</span>
                  </div>

                  <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">Estimated Wait</span>
                    <span className="font-bold text-emerald-400 text-sm font-mono">{b.estimated_wait_minutes} min</span>
                  </div>
                </div>

                <div className="text-xs text-slate-300 space-y-1 pt-1">
                  <div className="flex items-center gap-1.5 text-emerald-400 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>General & Account Services Available</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center gap-2">
                <button className="flex-1 py-2 px-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1">
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Get Directions</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
