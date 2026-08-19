import React, { useState, useEffect } from 'react';
import { MapPin, Building2, CheckCircle2, Navigation } from 'lucide-react';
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
    if (status === 'Good availability') return 'badge-success';
    if (status === 'Moderate demand') return 'badge-info';
    return 'badge-warning';
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-50 text-[#1D4ED8] rounded-md border border-blue-100">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900">Branch Visit Locator</h2>
            <p className="text-xs text-gray-500">Nearest branch recommendations ranked by distance, estimated wait time, and service availability</p>
          </div>
        </div>
      </div>

      {/* Branch Cards */}
      {loading ? (
        <div className="text-xs text-gray-500 text-center py-12">Finding optimal branch locations...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {branches.map((b) => (
            <div
              key={b.branch_id}
              className="bg-white p-5 rounded-lg border border-gray-200 shadow-xs hover:border-gray-300 transition-colors space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                      <Building2 className="w-4 h-4 text-[#1D4ED8]" />
                      {b.branch_name}
                    </h3>
                    <span className="text-xs text-gray-500 flex items-center gap-1 mt-0.5 font-medium">
                      <MapPin className="w-3 h-3 text-gray-400" />
                      {b.area}, {b.city}
                    </span>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getStatusBadge(b.availability_status)}`}>
                    {b.availability_status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                  <div className="bg-gray-50 p-2.5 rounded-md border border-gray-200">
                    <span className="text-[10px] text-gray-500 block font-medium">Distance</span>
                    <span className="font-bold text-blue-700 text-sm font-mono">{b.distance_km} km</span>
                  </div>

                  <div className="bg-gray-50 p-2.5 rounded-md border border-gray-200">
                    <span className="text-[10px] text-gray-500 block font-medium">Estimated Wait</span>
                    <span className="font-bold text-emerald-700 text-sm font-mono">{b.estimated_wait_minutes} min</span>
                  </div>
                </div>

                <div className="text-xs text-gray-700 space-y-1 pt-1">
                  <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>General & Account Services Available</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center gap-2">
                <button className="flex-1 py-2 px-3 bg-[#1D4ED8] hover:bg-[#1E3A8A] text-white rounded-md text-xs font-semibold shadow-xs transition-colors flex items-center justify-center gap-1.5">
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
