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
      <div className="glass-panel p-6 rounded-3xl border border-cyan-500/30 bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/30 space-y-2">
        <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider">
          <UserPlus className="w-4 h-4" />
          <span>New Customer Gateway</span>
        </div>
        <h1 className="text-2xl font-extrabold text-slate-100">Open a New Bank Account</h1>
        <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
          No existing bank account required. Select your account preference below to view document requirements, estimated completion time, and recommended branches.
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
              className={`glass-panel p-5 rounded-2xl border cursor-pointer transition-all space-y-3 flex flex-col justify-between ${
                isSelected
                  ? 'border-cyan-500 bg-slate-900 shadow-lg shadow-cyan-500/20'
                  : 'border-slate-800 hover:border-slate-700 bg-slate-900/60'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-cyan-400 font-mono uppercase">New Account</span>
                  <span className="text-xs font-mono text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {acc.estimated_minutes} min
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-100">{acc.title}</h3>
                <p className="text-xs text-slate-400 leading-snug">{acc.subtitle}</p>
              </div>

              <div className="pt-2">
                <span className={`text-[11px] font-semibold flex items-center gap-1 ${isSelected ? 'text-cyan-400' : 'text-slate-500'}`}>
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
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">{selectedType.title}</h2>
              <p className="text-xs text-slate-400">{selectedType.subtitle}</p>
            </div>
            <div className="text-right">
              <span className="px-3 py-1 bg-cyan-950 text-cyan-300 border border-cyan-800 text-xs font-bold rounded-lg font-mono">
                Est. {selectedType.estimated_minutes} mins
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Required Documents */}
            <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-3">
              <div className="text-xs font-bold text-slate-200 flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-cyan-400" />
                <span>Documents Required for Verification</span>
              </div>
              <ul className="text-xs text-slate-300 space-y-2">
                {selectedType.documents.map((doc, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Account Benefits */}
            <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-3">
              <div className="text-xs font-bold text-slate-200 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-cyan-400" />
                <span>Account Benefits & Features</span>
              </div>
              <ul className="text-xs text-slate-300 space-y-2">
                {selectedType.benefits.map((ben, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span>{ben}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-slate-800">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-cyan-400" />
              <span>Recommended Branch: <strong>Banjara Hills Branch</strong> (Est. Wait 7 mins)</span>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                onClick={() => onNavigateAssistant(`I want to open a ${selectedType.title}`)}
                className="flex-1 sm:flex-none py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition-colors"
              >
                Ask Assistant Guidance
              </button>
              <button
                onClick={onNavigateBranches}
                className="flex-1 sm:flex-none py-2.5 px-5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-cyan-600/30 flex items-center justify-center gap-2 transition-all"
              >
                <span>Find Nearest Branch to Visit</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
