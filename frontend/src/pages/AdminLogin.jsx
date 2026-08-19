import React, { useState } from 'react';
import { Building2, Lock, Mail, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminLogin({ onSuccessLogin, onBackToLanding }) {
  const { loginAdmin } = useAuth();
  const [email, setEmail] = useState('manager@branchflow.demo');
  const [password, setPassword] = useState('branchflow123');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const res = loginAdmin(email, password);
    if (res.success) {
      onSuccessLogin();
    } else {
      setError(res.error);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#111827] flex flex-col justify-between p-6">
      {/* Header */}
      <header className="flex items-center justify-between max-w-6xl mx-auto w-full py-2">
        <button
          onClick={onBackToLanding}
          className="flex items-center gap-2 text-xs font-semibold text-gray-600 hover:text-gray-900 transition-colors"
        >
          ← Back to Gateway
        </button>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-gray-900 font-sans">BranchFlow Admin</span>
        </div>
      </header>

      {/* Login Card */}
      <main className="max-w-md mx-auto w-full my-auto">
        <div className="bg-white p-8 rounded-lg border border-gray-200 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <div className="p-3 bg-blue-50 text-[#1D4ED8] rounded-md w-fit mx-auto border border-blue-100">
              <Building2 className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Branch Manager Login</h2>
            <p className="text-xs text-gray-500">Operational Command Center & AI Intelligence Portal</p>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md text-xs text-red-700 text-center font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700">Employee Email / ID</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-md pl-10 pr-4 py-2 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#1D4ED8] focus:ring-1 focus:ring-[#1D4ED8]"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-md pl-10 pr-4 py-2 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#1D4ED8] focus:ring-1 focus:ring-[#1D4ED8]"
                  required
                />
              </div>
            </div>

            <div className="bg-gray-50 p-3 rounded-md border border-gray-200 text-[11px] text-gray-600 space-y-1">
              <div className="font-semibold text-gray-800 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#1D4ED8]" />
                <span>Demo Credentials</span>
              </div>
              <div>Email: <code className="text-blue-700 font-mono">manager@branchflow.demo</code></div>
              <div>Password: <code className="text-blue-700 font-mono">branchflow123</code></div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-[#1D4ED8] hover:bg-[#1E3A8A] text-white font-semibold text-xs rounded-md shadow-sm flex items-center justify-center gap-2 transition-colors"
            >
              <span>Authenticate & Open Command Center</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </main>

      <footer className="text-center text-xs text-gray-500 py-4">
        Enterprise Security Mode • Prototype Session
      </footer>
    </div>
  );
}
