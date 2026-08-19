import React, { useState } from 'react';
import { Building2, UserCheck, KeyRound, ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';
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
    <div className="min-h-screen bg-[#F7F8FA] text-[#111827] flex flex-col justify-between p-6">
      {/* Header */}
      <header className="flex items-center justify-between max-w-5xl mx-auto w-full py-2">
        <button
          onClick={onBackToLanding}
          className="flex items-center gap-2 text-xs font-semibold text-gray-600 hover:text-gray-900 bg-white border border-gray-200 px-3.5 py-1.5 rounded-md shadow-sm transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Role Gateway</span>
        </button>

        <div className="text-xs text-gray-600 flex items-center gap-2 bg-white border border-gray-200 px-3.5 py-1.5 rounded-md shadow-sm">
          <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
          <span>Branch Operator Input Gateway</span>
        </div>
      </header>

      {/* Main Login Box */}
      <main className="max-w-md mx-auto w-full space-y-6 my-auto">
        <div className="bg-white p-8 rounded-lg border border-gray-200 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <div className="p-3 bg-emerald-50 text-emerald-700 rounded-md w-fit mx-auto border border-emerald-100">
              <UserCheck className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">
              Branch Operator Portal
            </h2>
            <p className="text-xs text-gray-500">
              Authenticate to submit real-time operational state for your assigned branch
            </p>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md text-xs text-red-700 text-center font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700 block">Operator ID</label>
              <div className="relative">
                <input
                  type="text"
                  value={operatorId}
                  onChange={(e) => setOperatorId(e.target.value)}
                  placeholder="e.g. KUK-OP-001"
                  required
                  className="w-full bg-white border border-gray-300 rounded-md px-3.5 py-2 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 font-mono"
                />
                <Building2 className="w-4 h-4 text-gray-400 absolute right-3 top-2.5 pointer-events-none" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700 block">Password</label>
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  required
                  className="w-full bg-white border border-gray-300 rounded-md px-3.5 py-2 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 font-mono"
                />
                <KeyRound className="w-4 h-4 text-gray-400 absolute right-3 top-2.5 pointer-events-none" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs rounded-md shadow-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In to Operator Portal'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Credentials */}
          <div className="pt-3 border-t border-gray-200 space-y-3">
            <div className="flex items-center justify-between text-xs text-gray-600">
              <span className="font-semibold text-gray-800 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Quick Demo Accounts:
              </span>
              <span className="text-[11px] text-gray-500">Password: branchflow123</span>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {demoCredentials.map((demo) => (
                <button
                  key={demo.id}
                  type="button"
                  onClick={() => handleSelectDemo(demo.id)}
                  className={`p-2.5 rounded-md border text-left flex items-center justify-between transition-colors ${
                    operatorId === demo.id
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-white border-gray-200 hover:bg-gray-50 text-gray-700'
                  }`}
                >
                  <div>
                    <span className="text-xs font-semibold block text-gray-900">{demo.branch}</span>
                    <span className="text-[10px] text-gray-500 font-mono">ID: {demo.id} • {demo.code}</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded font-mono bg-gray-100 text-gray-600 border border-gray-200">Select</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center text-xs text-gray-500 max-w-5xl mx-auto w-full border-t border-gray-200 pt-4">
        BranchFlow Operator Module • Operates on live state overlay without modifying baseline dataset.
      </footer>
    </div>
  );
}
