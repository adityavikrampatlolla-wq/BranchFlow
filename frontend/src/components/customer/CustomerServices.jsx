import React, { useState, useEffect } from 'react';
import { Layers, Clock, ArrowRight } from 'lucide-react';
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
    if (s.digital_available) return 'badge-success';
    if (s.specialist_required) return 'badge-info';
    return 'badge-warning';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-50 text-[#1D4ED8] rounded-md border border-blue-100">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900">Banking Services Catalogue</h2>
            <p className="text-xs text-gray-500">Explore digital self-service availability, branch requirements, and document checklists</p>
          </div>
        </div>
      </div>

      {/* Services Grid */}
      {loading ? (
        <div className="text-xs text-gray-500 text-center py-12">Loading services catalogue...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map((srv) => (
            <div
              key={srv.service_id}
              className="bg-white p-5 rounded-lg border border-gray-200 shadow-xs hover:border-gray-300 transition-colors space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-500">{srv.category}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getBadgeClass(srv)}`}>
                    {srv.digital_available ? 'Digital Available' : (srv.specialist_required ? 'Specialist Needed' : 'Branch Required')}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-gray-900">{srv.name}</h3>

                <div className="flex items-center gap-1.5 text-xs text-[#1D4ED8] font-mono">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Est. Duration: {srv.avg_service_minutes} mins</span>
                </div>

                {/* Documents */}
                <div className="pt-2 space-y-1">
                  <span className="text-[11px] text-gray-500 font-medium block">Required Documents:</span>
                  <div className="flex flex-wrap gap-1">
                    {srv.documents.map((doc, idx) => (
                      <span key={idx} className="px-2 py-0.5 bg-gray-50 text-gray-700 text-[10px] rounded border border-gray-200 font-medium">
                        {doc}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <button
                onClick={() => onSelectService(srv.name)}
                className="w-full py-2 px-3 bg-white hover:bg-gray-50 text-gray-700 font-semibold rounded-md text-xs border border-gray-300 shadow-xs transition-colors flex items-center justify-center gap-1.5 mt-3"
              >
                <span>{srv.digital_available ? 'Check Digital Instructions' : 'Prepare Branch Visit'}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#1D4ED8]" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
