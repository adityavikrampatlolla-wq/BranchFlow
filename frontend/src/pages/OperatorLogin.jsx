import React, { useState } from 'react';
import { Building2, UserCheck, KeyRound, ArrowLeft, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function OperatorLogin({ onSuccessLogin, onBackToLanding }) {
  const { loginOperator } = useAuth();
  const [operatorId, setOperatorId] = useState('KUK-OP-001');
  const [password, setPassword] = useState('branchflow123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const demoCredentials = [
    { id: 'KUK-OP-001', branch: 'Kukatpally Branch', code: 'BR005' },
    { id: 'BAN-OP-001', branch: 'Banjara Hills Branch', code: 'BR002' },
    { id: 'HIT-OP-001', branch: 'Hitech City Branch', code: 'BR003' },
    { id: 'HYD-OP-001', branch: 'Hyderabad Central Branch', code: 'BR001' },
    { id: 'SEC-OP-001', branch: 'Secunderabad Main Branch', code: 'BR004' }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await loginOperator(operatorId, password);
    setLoading(false);

    if (result.success) {
      onSuccessLogin();
    } else {
      setError(result.error);
    }
  };

  const handleSelectDemo = (opId) => {
    setOperatorId(opId);
    setPassword('branchflow123');
    setError('');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between p-6 relative overflow-hidden selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* Ambient Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[350px] bg-gradient-to-tr from-emerald-600/20 to-teal-600/10 blur-[130px] pointer-events-none rounded-full" />

      {/* Header */}
      <header className="flex items-center justify-between max-w-5xl mx-auto w-full z-10 py-2">
        <button
          onClick={onBackToLanding}
          className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-slate-200 bg-slate-900/80 border border-slate-800 px-3.5 py-2 rounded-xl transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Role Gateway</span>
        </button>

        <div className="text-xs text-slate-400 flex items-center gap-2 bg-slate-900/80 border border-slate-800 px-3.5 py-2 rounded-xl">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>Branch Operator Input Gateway</span>
        </div>
      </header>

      {/* Main Login Box */}
      <main className="max-w-md mx-auto w-full z-10 space-y-6 my-auto">
        <div className="glass-panel p-8 rounded-3xl border border-slate-800 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="p-3.5 bg-emerald-500/10 text-emerald-400 rounded-2xl w-fit mx-auto border border-emerald-500/20 shadow-lg shadow-emerald-500/10">
              <UserCheck className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-100 tracking-tight">
              Branch Operator Portal
            </h2>
            <p className="text-xs text-slate-400">
              Authenticate to submit real-time operational state for your assigned branch
            </p>
          </div>

          {error && (
            <div className="p-3.5 bg-red-950/60 border border-red-800/60 rounded-xl text-xs text-red-300 text-center font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 block">Operator ID</label>
              <div className="relative">
                <input
                  type="text"
                  value={operatorId}
                  onChange={(e) => setOperatorId(e.target.value)}
                  placeholder="e.g. KUK-OP-001"
                  required
                  className="w-full bg-slate-900/90 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors font-mono"
                />
                <Building2 className="w-4 h-4 text-slate-500 absolute right-3.5 top-3.5 pointer-events-none" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 block">Password</label>
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  required
                  className="w-full bg-slate-900/90 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors font-mono"
                />
                <KeyRound className="w-4 h-4 text-slate-500 absolute right-3.5 top-3.5 pointer-events-none" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-6 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all active:scale-98 disabled:opacity-50"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In to Operator Portal'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Credentials */}
          <div className="pt-2 border-t border-slate-800/80 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                Quick Demo Accounts:
              </span>
              <span className="text-[11px] text-slate-500">Password: branchflow123</span>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {demoCredentials.map((demo) => (
                <button
                  key={demo.id}
                  type="button"
                  onClick={() => handleSelectDemo(demo.id)}
                  className={`p-2.5 rounded-xl border text-left flex items-center justify-between transition-all ${
                    operatorId === demo.id
                      ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300'
                      : 'bg-slate-900/40 border-slate-800 hover:border-slate-700 text-slate-300'
                  }`}
                >
                  <div>
                    <span className="text-xs font-bold block">{demo.branch}</span>
                    <span className="text-[10px] text-slate-400 font-mono">ID: {demo.id} • {demo.code}</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded font-mono bg-slate-800 text-slate-400">Select</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center text-xs text-slate-500 max-w-5xl mx-auto w-full z-10 border-t border-slate-800/60 pt-4">
        BranchFlow Operator Module • Operates on live state overlay without modifying baseline dataset.
      </footer>
    </div>
  );
}
