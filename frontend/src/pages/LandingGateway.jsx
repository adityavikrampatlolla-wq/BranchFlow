import React from 'react';
import { Users, ShieldCheck, ArrowRight, Building2 } from 'lucide-react';

export default function LandingGateway({ onSelectRole }) {
  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#111827] flex flex-col justify-between p-6">
      {/* Header Brand */}
      <header className="flex items-center justify-between max-w-6xl mx-auto w-full py-4 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#1D4ED8] rounded-md text-white font-bold text-lg">
            BF
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-gray-900 font-sans">
              Branch<span className="text-[#1D4ED8]">Flow</span>
            </h1>
            <p className="text-xs text-gray-500 font-medium">Enterprise Branch Operations Platform</p>
          </div>
        </div>

        <div className="text-xs text-gray-600 flex items-center gap-2 bg-white border border-gray-200 px-3 py-1.5 rounded-md shadow-sm">
          <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
          <span className="font-medium">Banking Operations Engine</span>
        </div>
      </header>

      {/* Main Hero & Role Selection */}
      <main className="max-w-5xl mx-auto w-full space-y-10 py-10 my-auto">
        <div className="text-center space-y-3 max-w-3xl mx-auto">
          <span className="inline-block px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#1D4ED8] text-xs font-semibold">
            Retail Branch Orchestration
          </span>
          <h2 className="text-2xl md:text-4xl font-bold tracking-tight text-gray-900 leading-tight">
            Predict the pressure. Prevent the queue. Empower the customer.
          </h2>
          <p className="text-gray-600 text-sm md:text-base leading-relaxed">
            Connecting customer intent, digital eligibility, real-time branch state, demand forecasting, and workforce recommendations.
          </p>
        </div>

        {/* Triple Role Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {/* CUSTOMER PORTAL CARD */}
          <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm hover:border-blue-500 hover:shadow-md transition-all flex flex-col justify-between">
            <div className="space-y-4">
              <div className="p-3 bg-blue-50 text-[#1D4ED8] rounded-md w-fit border border-blue-100">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">Customer Portal</h3>
                <p className="text-xs text-blue-700 font-medium mt-0.5">Public Access • No Login Required</p>
              </div>
              <ul className="text-xs text-gray-600 space-y-2 pt-2 border-t border-gray-100">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1D4ED8]"></span>
                  <span>Check service digital eligibility</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1D4ED8]"></span>
                  <span>Instant account opening requirements</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1D4ED8]"></span>
                  <span>Live branch wait time locator</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => onSelectRole('customer')}
              className="mt-6 w-full py-2.5 px-4 bg-[#1D4ED8] hover:bg-[#1E3A8A] text-white font-semibold text-xs rounded-md shadow-sm flex items-center justify-center gap-2 transition-colors"
            >
              <span>Continue as Customer</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* BRANCH OPERATOR PORTAL CARD */}
          <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm hover:border-emerald-500 hover:shadow-md transition-all flex flex-col justify-between">
            <div className="space-y-4">
              <div className="p-3 bg-emerald-50 text-emerald-700 rounded-md w-fit border border-emerald-100">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">Branch Operator Portal</h3>
                <p className="text-xs text-emerald-700 font-medium mt-0.5">Live Data Entry • Assigned Branch</p>
              </div>
              <ul className="text-xs text-gray-600 space-y-2 pt-2 border-t border-gray-100">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                  <span>Input current branch headcount & queue</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                  <span>Service-wise breakdown & staff state</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                  <span>Broadcast live overlay to Command Center</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => onSelectRole('operator')}
              className="mt-6 w-full py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs rounded-md shadow-sm flex items-center justify-center gap-2 transition-colors"
            >
              <span>Operator Login</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* BRANCH ADMIN PORTAL CARD */}
          <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm hover:border-blue-500 hover:shadow-md transition-all flex flex-col justify-between">
            <div className="space-y-4">
              <div className="p-3 bg-gray-100 text-gray-700 rounded-md w-fit border border-gray-200">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">Branch Admin Portal</h3>
                <p className="text-xs text-gray-500 font-medium mt-0.5">Manager Command Center</p>
              </div>
              <ul className="text-xs text-gray-600 space-y-2 pt-2 border-t border-gray-100">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-gray-600"></span>
                  <span>Monitor 0-100 branch pressure score</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-gray-600"></span>
                  <span>Unexpected surge anomaly detection</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-gray-600"></span>
                  <span>Staff reallocation recommendations</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => onSelectRole('admin')}
              className="mt-6 w-full py-2.5 px-4 bg-white hover:bg-gray-50 text-gray-800 border border-gray-300 font-semibold text-xs rounded-md shadow-sm flex items-center justify-center gap-2 transition-colors"
            >
              <span>Admin Login</span>
              <ArrowRight className="w-4 h-4 text-gray-500" />
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center text-xs text-gray-500 max-w-6xl mx-auto w-full border-t border-gray-200 pt-4">
        BranchFlow Enterprise Operations Platform. Synthetic operational data for demonstration purposes.
      </footer>
    </div>
  );
}
