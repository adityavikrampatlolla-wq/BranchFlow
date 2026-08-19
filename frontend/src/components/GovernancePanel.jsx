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
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-cyan-500/20 text-cyan-400 rounded-xl border border-cyan-500/30">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              Responsible AI & Platform Architecture
            </h2>
            <p className="text-xs text-slate-400">Enterprise governance standards and core banking integration architecture</p>
          </div>
        </div>
        <div className="text-xs text-slate-400">
          <span className="text-emerald-400 font-semibold font-mono">BranchFlow v1.0</span>
        </div>
      </div>

      {/* Core Banking Integration Architecture */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
          <Layers className="w-4 h-4 text-cyan-400" />
          Core Banking Integration Architecture
        </h3>

        <div className="space-y-3 pt-2">
          <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl text-center">
            <div className="text-xs font-bold text-slate-300">Existing Banking Ecosystem (Core Banking System)</div>
            <div className="text-[11px] text-slate-500">Transaction • Queue • Staff • Appointment • Customer Signals</div>
          </div>

          <div className="flex justify-center text-cyan-400">
            <ArrowDown className="w-4 h-4 animate-bounce" />
          </div>

          <div className="bg-gradient-to-r from-cyan-950/60 to-blue-950/60 border border-cyan-500/40 p-4 rounded-xl text-center space-y-1 shadow-lg shadow-cyan-950/30">
            <div className="text-sm font-extrabold text-cyan-300 flex items-center justify-center gap-2">
              <Cpu className="w-4 h-4" />
              BranchFlow Intelligence Layer
            </div>
            <div className="text-xs text-slate-300">
              Scikit-Learn ML Forecasting • Real-Time Surge Anomaly Detector • Skill-Aware Recommendation Engine • Customer Intent Router
            </div>
          </div>

          <div className="flex justify-center text-cyan-400">
            <ArrowDown className="w-4 h-4 animate-bounce" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl text-center">
              <div className="text-xs font-bold text-slate-200">Branch Manager Command Center</div>
              <div className="text-[10px] text-slate-400">Decision support & 1-click action approval</div>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl text-center">
              <div className="text-xs font-bold text-slate-200">Customer Digital Router</div>
              <div className="text-[10px] text-slate-400">Self-service diversion & Haversine routing</div>
            </div>
          </div>
        </div>
      </div>

      {/* Responsible AI Checklist Grid */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
          Enterprise AI Governance Principles
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {principles.map((p, idx) => (
            <div key={idx} className="bg-slate-900 border border-slate-800/80 p-4 rounded-xl space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>{p.title}</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed pl-6">
                {p.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
