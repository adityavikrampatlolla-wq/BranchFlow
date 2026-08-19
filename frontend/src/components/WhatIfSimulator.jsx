import React, { useState, useEffect } from 'react';
import { Sliders, ArrowRight, TrendingDown, TrendingUp, Sparkles, CheckCircle } from 'lucide-react';
import { apiClient } from '../api/client';

export default function WhatIfSimulator({ liveState }) {
  const [staffCount, setStaffCount] = useState(8);
  const [arrivalMult, setArrivalMult] = useState(1.0);
  const [digitalDiversion, setDigitalDiversion] = useState(0.20);
  const [complexity, setComplexity] = useState(1.0);
  const [simResponse, setSimResponse] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    runSimulation();
  }, [staffCount, arrivalMult, digitalDiversion, complexity]);

  const runSimulation = async () => {
    setLoading(true);
    try {
      const res = await apiClient.simulateWhatIf({
        branch_id: liveState?.branch_id || 'BR001',
        staff_count: staffCount,
        arrival_multiplier: arrivalMult,
        digital_diversion: digitalDiversion,
        workload_complexity: complexity
      });
      setSimResponse(res);
    } catch (err) {
      console.error('What-if error:', err);
    } finally {
      setLoading(false);
    }
  };

  const currentQueue = liveState?.queue_length || 22;
  const currentWait = liveState?.average_wait || 17.4;
  const currentPressure = liveState?.pressure_score || 87;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-cyan-500/20 text-cyan-400 rounded-xl border border-cyan-500/30">
            <Sliders className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              What-If AI Operational Simulator
              <Sparkles className="w-4 h-4 text-cyan-400" />
            </h2>
            <p className="text-xs text-slate-400">Simulate operational actions before deploying changes to physical branches</p>
          </div>
        </div>
        <div className="text-right text-xs text-slate-400">
          <span className="text-cyan-400 font-mono font-semibold">Decision Intelligence Mode</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* SLIDERS PANEL (5 Cols) */}
        <div className="lg:col-span-5 glass-panel p-5 rounded-2xl border border-slate-800 space-y-5">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider border-b border-slate-800 pb-3">
            Simulation Inputs & Parameters
          </h3>

          {/* Slider 1: Staff Count */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold text-slate-300">
              <span>Available Staff Count</span>
              <span className="font-mono text-cyan-400">{staffCount} staff</span>
            </div>
            <input
              type="range"
              min="5"
              max="12"
              step="1"
              value={staffCount}
              onChange={(e) => setStaffCount(parseInt(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>5 staff</span>
              <span>12 staff</span>
            </div>
          </div>

          {/* Slider 2: Arrival Multiplier */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold text-slate-300">
              <span>Customer Arrival Rate</span>
              <span className="font-mono text-cyan-400">{arrivalMult.toFixed(1)}x baseline</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="2.0"
              step="0.1"
              value={arrivalMult}
              onChange={(e) => setArrivalMult(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>0.5x (Low)</span>
              <span>2.0x (Surge)</span>
            </div>
          </div>

          {/* Slider 3: Digital Diversion % */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold text-slate-300">
              <span>Digital Diversion Target</span>
              <span className="font-mono text-emerald-400">{Math.round(digitalDiversion * 100)}% diverted</span>
            </div>
            <input
              type="range"
              min="0.0"
              max="0.5"
              step="0.05"
              value={digitalDiversion}
              onChange={(e) => setDigitalDiversion(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>0% (None)</span>
              <span>50% (Max Diversion)</span>
            </div>
          </div>

          {/* Slider 4: Service Complexity */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold text-slate-300">
              <span>Service Complexity / Mix</span>
              <span className="font-mono text-purple-400">{complexity.toFixed(1)}x complexity</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="1.5"
              step="0.1"
              value={complexity}
              onChange={(e) => setComplexity(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-400"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>0.5x (Simple)</span>
              <span>1.5x (KYC/Loan Heavy)</span>
            </div>
          </div>
        </div>

        {/* SIMULATED RESULTS TABLE (7 Cols) */}
        <div className="lg:col-span-7 glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
              Current vs Simulated State
            </h3>
            {loading && <span className="text-xs text-cyan-400 animate-pulse font-mono">Recalculating...</span>}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase text-[10px]">
                  <th className="py-3 px-3">Metric</th>
                  <th className="py-3 px-3 text-right">Current Baseline</th>
                  <th className="py-3 px-3 text-right">Simulated State</th>
                  <th className="py-3 px-3 text-center">Impact Delta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-medium">
                {/* Average Wait */}
                <tr>
                  <td className="py-3 px-3 text-slate-200">Average Wait Time</td>
                  <td className="py-3 px-3 text-right text-slate-400">{currentWait.toFixed(1)} min</td>
                  <td className="py-3 px-3 text-right font-bold text-emerald-400">
                    {simResponse?.simulated_wait ?? currentWait.toFixed(1)} min
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-semibold">
                      <TrendingDown className="w-3 h-3" />
                      {((currentWait - (simResponse?.simulated_wait ?? currentWait))).toFixed(1)}m
                    </span>
                  </td>
                </tr>

                {/* Queue Length */}
                <tr>
                  <td className="py-3 px-3 text-slate-200">Queue Length</td>
                  <td className="py-3 px-3 text-right text-slate-400">{currentQueue} cust</td>
                  <td className="py-3 px-3 text-right font-bold text-slate-100">
                    {simResponse?.simulated_queue ?? currentQueue} cust
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                      {currentQueue - (simResponse?.simulated_queue ?? currentQueue)} cust
                    </span>
                  </td>
                </tr>

                {/* Pressure Score */}
                <tr>
                  <td className="py-3 px-3 text-slate-200">Pressure Score</td>
                  <td className="py-3 px-3 text-right text-slate-400">{currentPressure} / 100</td>
                  <td className="py-3 px-3 text-right font-bold text-cyan-400">
                    {simResponse?.simulated_pressure ?? currentPressure} / 100
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-400 font-semibold">
                      {((currentPressure - (simResponse?.simulated_pressure ?? currentPressure))).toFixed(0)} pts
                    </span>
                  </td>
                </tr>

                {/* Abandonment Risk */}
                <tr>
                  <td className="py-3 px-3 text-slate-200">Abandonment Risk</td>
                  <td className="py-3 px-3 text-right text-slate-400">16%</td>
                  <td className="py-3 px-3 text-right font-bold text-emerald-400">
                    {Math.round((simResponse?.simulated_abandonment ?? 0.06) * 100)}%
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400">
                      -10%
                    </span>
                  </td>
                </tr>

                {/* SLA Breach Risk */}
                <tr>
                  <td className="py-3 px-3 text-slate-200">10m SLA Breach Risk</td>
                  <td className="py-3 px-3 text-right text-slate-400">38%</td>
                  <td className="py-3 px-3 text-right font-bold text-emerald-400">
                    {Math.round((simResponse?.simulated_sla_risk ?? 0.15) * 100)}%
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400">
                      -23%
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="text-xs font-bold text-cyan-400 flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              <span>AI Simulation Summary</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Increasing staff from {liveState?.active_staff || 7} to {staffCount} and diverting {Math.round(digitalDiversion * 100)}% of eligible transactions digitally reduces average wait times by {((currentWait - (simResponse?.simulated_wait ?? 8.9))).toFixed(1)} minutes and keeps pressure within stable operating parameters.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
