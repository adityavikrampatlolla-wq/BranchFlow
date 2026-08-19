import React, { useState } from 'react';
import {
  Search,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Smartphone,
  MapPin,
  UserPlus,
  FileText,
  ShieldCheck,
  Building
} from 'lucide-react';

export default function CustomerHome({ onSelectService, onNavigateAssistant, onNavigateAccountOpening, onNavigateBranches }) {
  const [searchQuery, setSearchQuery] = useState('');

  const quickChips = [
    'I need a bank statement',
    'I want to open an account',
    'I need to update my mobile number',
    'I need KYC assistance',
    'I want to deposit cash',
    'I need a loan enquiry'
  ];

  const handleChipClick = (chip) => {
    onNavigateAssistant(chip);
  };

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="glass-panel p-8 rounded-3xl border border-slate-800 text-center space-y-6 relative overflow-hidden bg-gradient-to-b from-slate-900 via-slate-900/90 to-slate-950">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-cyan-400 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>BranchFlow Customer Experience</span>
        </div>

        <div className="max-w-2xl mx-auto space-y-2">
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-100 tracking-tight">
            How can we help you today?
          </h1>
          <p className="text-slate-400 text-sm">
            Tell us what you need and we will show you the fastest digital channel or help you prepare for a branch visit.
          </p>
        </div>

        {/* Quick Chips */}
        <div className="flex flex-wrap justify-center gap-2 max-w-3xl mx-auto pt-2">
          {quickChips.map((chip, idx) => (
            <button
              key={idx}
              onClick={() => handleChipClick(chip)}
              className="px-3.5 py-2 bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-cyan-400 rounded-xl text-xs font-medium border border-slate-800 hover:border-cyan-500/40 transition-all shadow-sm"
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      {/* Hero Card for NEW Customers / Account Opening */}
      <div className="glass-panel p-6 rounded-2xl border border-cyan-500/30 bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/30 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider">
            <UserPlus className="w-4 h-4" />
            <span>New to Banking?</span>
          </div>
          <h2 className="text-xl font-bold text-slate-100">Open a New Bank Account</h2>
          <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
            No existing bank account required. Explore Savings, Current, or Student accounts, check document requirements, and prepare your visit in 2 minutes.
          </p>
        </div>

        <button
          onClick={onNavigateAccountOpening}
          className="py-3 px-5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-cyan-600/30 flex items-center gap-2 shrink-0 transition-all"
        >
          <span>Explore Account Types</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Feature Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Digital Self-Service */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4 hover:border-slate-700 transition-colors">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl w-fit border border-emerald-500/20">
            <Smartphone className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-100">Digital Self-Service</h3>
            <p className="text-xs text-slate-400">Generate bank statements, check balance, or update address online in 2-3 mins without visiting a branch.</p>
          </div>
          <button
            onClick={() => onNavigateAssistant('I need a bank statement')}
            className="text-xs text-cyan-400 font-semibold flex items-center gap-1 hover:underline pt-2"
          >
            <span>Check Digital Eligibility</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Smart Branch Finder */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4 hover:border-slate-700 transition-colors">
          <div className="p-3 bg-cyan-500/10 text-cyan-400 rounded-xl w-fit border border-cyan-500/20">
            <MapPin className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-100">Smart Branch Finder</h3>
            <p className="text-xs text-slate-400">Find nearest branches with customer-friendly wait times and current service availability.</p>
          </div>
          <button
            onClick={onNavigateBranches}
            className="text-xs text-cyan-400 font-semibold flex items-center gap-1 hover:underline pt-2"
          >
            <span>Find Nearest Branch</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Document Checklist */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4 hover:border-slate-700 transition-colors">
          <div className="p-3 bg-purple-500/10 text-purple-400 rounded-xl w-fit border border-purple-500/20">
            <FileText className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-100">Visit Preparation</h3>
            <p className="text-xs text-slate-400">Know exactly what documents (Aadhaar, PAN, utility bills) to bring so your visit is smooth and fast.</p>
          </div>
          <button
            onClick={() => onNavigateAssistant('I need KYC assistance')}
            className="text-xs text-cyan-400 font-semibold flex items-center gap-1 hover:underline pt-2"
          >
            <span>View Required Documents</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
