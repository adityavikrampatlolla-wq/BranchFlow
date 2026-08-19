import React, { useState, useEffect } from 'react';
import { UserPlus, Clock, FileCheck, CheckCircle2, ShieldCheck, ArrowRight, MapPin } from 'lucide-react';
import { apiClient } from '../../api/client';

export default function CustomerAccountOpening({ onNavigateAssistant, onNavigateBranches }) {
  const [accountTypes, setAccountTypes] = useState([]);
  const [selectedType, setSelectedType] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAccountTypes();
  }, []);

  const fetchAccountTypes = async () => {
    try {
      const data = await apiClient.getAccountOpeningTypes();
      setAccountTypes(data);
      if (data.length > 0) setSelectedType(data[0]);
    } catch (err) {
      console.error('Error fetching account types:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-xs space-y-2">
        <div className="flex items-center gap-2 text-[#1D4ED8] text-xs font-semibold uppercase tracking-wider">
          <UserPlus className="w-4 h-4" />
          <span>New Customer Gateway</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Open a New Bank Account</h1>
        <p className="text-xs text-gray-600 max-w-xl leading-relaxed">
          Select your account preference below to view document requirements, estimated completion time, and recommended branches.
        </p>
      </div>

      {/* Account Type Selection Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {accountTypes.map((acc) => {
          const isSelected = selectedType?.account_type_id === acc.account_type_id;
          return (
            <div
              key={acc.account_type_id}
              onClick={() => setSelectedType(acc)}
              className={`p-5 rounded-lg border cursor-pointer transition-colors space-y-3 flex flex-col justify-between ${
                isSelected
                  ? 'border-[#1D4ED8] bg-blue-50/20 shadow-xs'
                  : 'bg-white border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-[#1D4ED8] uppercase">New Account</span>
                  <span className="text-xs font-mono text-gray-500 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {acc.estimated_minutes} min
                  </span>
                </div>
                <h3 className="text-sm font-bold text-gray-900">{acc.title}</h3>
                <p className="text-xs text-gray-600 leading-snug">{acc.subtitle}</p>
              </div>

              <div className="pt-2">
                <span className={`text-[11px] font-semibold flex items-center gap-1 ${isSelected ? 'text-[#1D4ED8]' : 'text-gray-400'}`}>
                  {isSelected ? <CheckCircle2 className="w-3.5 h-3.5" /> : null}
                  <span>{isSelected ? 'Selected' : 'Click to select'}</span>
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Account Details & Guidance */}
      {selectedType && (
        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-gray-200 pb-4">
            <div>
              <h2 className="text-base font-bold text-gray-900">{selectedType.title}</h2>
              <p className="text-xs text-gray-500">{selectedType.subtitle}</p>
            </div>
            <div className="text-right">
              <span className="px-3 py-1 bg-blue-50 text-[#1D4ED8] border border-blue-200 text-xs font-bold rounded-md font-mono">
                Est. {selectedType.estimated_minutes} mins
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Required Documents */}
            <div className="bg-gray-50 p-4 rounded-md border border-gray-200 space-y-3">
              <div className="text-xs font-bold text-gray-900 flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-[#1D4ED8]" />
                <span>Documents Required for Verification</span>
              </div>
              <ul className="text-xs text-gray-700 space-y-2">
                {selectedType.documents.map((doc, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Account Benefits */}
            <div className="bg-gray-50 p-4 rounded-md border border-gray-200 space-y-3">
              <div className="text-xs font-bold text-gray-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#1D4ED8]" />
                <span>Account Benefits & Features</span>
              </div>
              <ul className="text-xs text-gray-700 space-y-2">
                {selectedType.benefits.map((ben, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                    <span>{ben}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-gray-200">
            <div className="text-xs text-gray-600 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#1D4ED8]" />
              <span>Recommended Branch: <strong>Banjara Hills Branch</strong> (Est. Wait 7 mins)</span>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                onClick={() => onNavigateAssistant(`I want to open a ${selectedType.title}`)}
                className="flex-1 sm:flex-none py-2 px-4 bg-white hover:bg-gray-50 text-gray-700 rounded-md text-xs font-semibold border border-gray-300 shadow-xs transition-colors"
              >
                Ask Assistant Guidance
              </button>
              <button
                onClick={onNavigateBranches}
                className="flex-1 sm:flex-none py-2 px-4 bg-[#1D4ED8] hover:bg-[#1E3A8A] text-white rounded-md text-xs font-semibold shadow-xs flex items-center justify-center gap-2 transition-colors"
              >
                <span>Find Branch to Visit</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
