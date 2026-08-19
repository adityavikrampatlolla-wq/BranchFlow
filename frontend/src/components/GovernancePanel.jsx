import React from 'react';
import { ShieldCheck, CheckCircle2, Cpu, ArrowDown, Layers } from 'lucide-react';

export default function GovernancePanel() {
  const principles = [
    { title: "Explainable Recommendations", desc: "Transparent scoring and clear natural language reasoning for every staff reallocation." },
    { title: "Human Approval Required", desc: "No autonomous staff reallocation. Branch managers retain full authority to approve or adjust actions." },
    { title: "No Real Customer PII", desc: "Operates entirely on synthetic operational metrics and anonymous aggregate demand signals." },
    { title: "Policy-Grounded Guidance", desc: "Customer assistant responses are strictly bounded by RBI regulatory and banking service rules." },
    { title: "No Autonomous Financial Decisions", desc: "System focuses purely on operational load and queuing efficiency, not financial advice." },
    { title: "Synthetic Operational Data", desc: "Fully isolated demonstration environment running on benchmarked synthetic banking data." }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-50 text-[#1D4ED8] rounded-md border border-blue-100">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
              Responsible AI & Platform Architecture
            </h2>
            <p className="text-xs text-gray-500">Enterprise governance standards and core banking integration architecture</p>
          </div>
        </div>
        <div className="text-xs text-gray-600">
          <span className="text-emerald-700 font-semibold font-mono">BranchFlow v1.0</span>
        </div>
      </div>

      {/* Core Banking Integration Architecture */}
      <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-xs space-y-4">
        <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#1D4ED8]" />
          Core Banking Integration Architecture
        </h3>

        <div className="space-y-3 pt-2">
          <div className="bg-gray-50 border border-gray-200 p-3.5 rounded-md text-center">
            <div className="text-xs font-bold text-gray-900">Existing Banking Ecosystem (Core Banking System)</div>
            <div className="text-[11px] text-gray-500 font-medium">Transaction • Queue • Staff • Appointment • Customer Signals</div>
          </div>

          <div className="flex justify-center text-[#1D4ED8]">
            <ArrowDown className="w-4 h-4" />
          </div>

          <div className="bg-blue-50 border border-blue-200 p-4 rounded-md text-center space-y-1">
            <div className="text-sm font-bold text-[#1D4ED8] flex items-center justify-center gap-2">
              <Cpu className="w-4 h-4" />
              BranchFlow Operational Intelligence Layer
            </div>
            <div className="text-xs text-gray-700">
              Scikit-Learn ML Forecasting • Real-Time Surge Anomaly Detector • Skill-Aware Recommendation Engine • Customer Intent Router
            </div>
          </div>

          <div className="flex justify-center text-[#1D4ED8]">
            <ArrowDown className="w-4 h-4" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 border border-gray-200 p-3 rounded-md text-center">
              <div className="text-xs font-bold text-gray-900">Branch Manager Command Center</div>
              <div className="text-[10px] text-gray-500">Decision support & 1-click action approval</div>
            </div>
            <div className="bg-gray-50 border border-gray-200 p-3 rounded-md text-center">
              <div className="text-xs font-bold text-gray-900">Customer Digital Router</div>
              <div className="text-[10px] text-gray-500">Self-service diversion & Haversine routing</div>
            </div>
          </div>
        </div>
      </div>

      {/* Responsible AI Checklist Grid */}
      <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-xs space-y-4">
        <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
          Enterprise AI Governance Principles
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {principles.map((p, idx) => (
            <div key={idx} className="bg-gray-50 border border-gray-200 p-4 rounded-md space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold text-gray-900">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{p.title}</span>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed pl-6">
                {p.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
