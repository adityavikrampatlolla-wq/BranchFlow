import React from 'react';
import { Cpu, Users, ShieldCheck, ArrowRight, Building2, Sparkles } from 'lucide-react';

export default function LandingGateway({ onSelectRole }) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between p-6 relative overflow-hidden selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-cyan-600/20 to-blue-600/10 blur-[120px] pointer-events-none rounded-full" />

      {/* Header Brand */}
      <header className="flex items-center justify-between max-w-6xl mx-auto w-full z-10 py-2">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gradient-to-tr from-cyan-500 to-blue-600 rounded-xl shadow-lg shadow-cyan-500/20 text-white">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-white font-mono">
              Branch<span className="text-cyan-400">Flow</span>
            </h1>
            <p className="text-xs text-slate-400 font-medium">Orchestration Platform</p>
          </div>
        </div>

        <div className="text-xs text-slate-400 flex items-center gap-2 bg-slate-900/80 border border-slate-800 px-3.5 py-1.5 rounded-xl">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>AI-Powered Banking Platform</span>
        </div>
      </header>

      {/* Main Hero & Dual Role Selection */}
      <main className="max-w-5xl mx-auto w-full z-10 space-y-12 py-10 my-auto">
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-cyan-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI-Driven Retail Banking Orchestration</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-slate-100 leading-tight">
            Predict the pressure.<br />
            <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400 bg-clip-text text-transparent">
              Prevent the queue. Empower the customer.
            </span>
          </h2>
          <p className="text-slate-400 text-sm md:text-base leading-relaxed">
            Connecting customer intent, digital eligibility, real-time branch state, ML demand forecasting, and skill-aware workforce recommendations.
          </p>
        </div>

        {/* Triple Role Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {/* CUSTOMER PORTAL CARD */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 hover:border-cyan-500/50 transition-all duration-300 space-y-6 flex flex-col justify-between group shadow-xl hover:shadow-cyan-500/10">
            <div className="space-y-4">
              <div className="p-3.5 bg-cyan-500/10 text-cyan-400 rounded-2xl w-fit border border-cyan-500/20 group-hover:scale-110 transition-transform">
                <Users className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-100">Customer Portal</h3>
                <p className="text-xs text-cyan-400 font-semibold mt-0.5">No login required • Public Access</p>
              </div>
              <ul className="text-xs text-slate-300 space-y-2.5 pt-2 font-medium">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                  <span>Check service digital eligibility</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                  <span>Instant new account opening guide</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                  <span>Nearest branch wait time routing</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => onSelectRole('customer')}
              className="w-full py-3 px-5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-cyan-600/30 flex items-center justify-center gap-2 transition-all transform active:scale-98"
            >
              <span>Continue as Customer</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* BRANCH OPERATOR PORTAL CARD */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 hover:border-emerald-500/50 transition-all duration-300 space-y-6 flex flex-col justify-between group shadow-xl hover:shadow-emerald-500/10">
            <div className="space-y-4">
              <div className="p-3.5 bg-emerald-500/10 text-emerald-400 rounded-2xl w-fit border border-emerald-500/20 group-hover:scale-110 transition-transform">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-100">Branch Operator Portal</h3>
                <p className="text-xs text-emerald-400 font-semibold mt-0.5">Live Data Entry • Assigned Branch</p>
              </div>
              <ul className="text-xs text-slate-300 space-y-2.5 pt-2 font-medium">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  <span>Input current branch headcount & queue</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  <span>Service-wise breakdown & staff state</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  <span>Broadcasting overlay to AI & Admin</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => onSelectRole('operator')}
              className="w-full py-3 px-5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all transform active:scale-98"
            >
              <span>Operator Login</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* BRANCH ADMIN PORTAL CARD */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 hover:border-blue-500/50 transition-all duration-300 space-y-6 flex flex-col justify-between group shadow-xl hover:shadow-blue-500/10">
            <div className="space-y-4">
              <div className="p-3.5 bg-blue-500/10 text-blue-400 rounded-2xl w-fit border border-blue-500/20 group-hover:scale-110 transition-transform">
                <Building2 className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-100">Branch Admin Portal</h3>
                <p className="text-xs text-blue-400 font-semibold mt-0.5">Manager Command Center</p>
              </div>
              <ul className="text-xs text-slate-300 space-y-2.5 pt-2 font-medium">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                  <span>Monitor 0-100 branch pressure score</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                  <span>Unexpected surge anomaly detection</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                  <span>AI staff reallocation recommendations</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => onSelectRole('admin')}
              className="w-full py-3 px-5 bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs rounded-xl border border-slate-700 hover:border-slate-600 flex items-center justify-center gap-2 transition-all"
            >
              <span>Admin Login</span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center text-xs text-slate-500 max-w-6xl mx-auto w-full z-10 border-t border-slate-800/60 pt-4">
        Synthetic operational data for demonstration purposes. AI-powered branch decision orchestration platform.
      </footer>
    </div>
  );
}
