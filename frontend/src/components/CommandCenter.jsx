import React, { useState, useRef } from 'react';
import {
  Users,
  Clock,
  UserCheck,
  Activity,
  ShieldAlert,
  TrendingUp,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Line
} from 'recharts';
import BottleneckDetection from './BottleneckDetection';

export default function CommandCenter({
  liveState,
  forecastData,
  recommendations,
  onSimulateAction,
  onApplyAction
}) {
  const [simulationResult, setSimulationResult] = useState(null);
  const actionCenterRef = useRef(null);

  const pressure = liveState?.pressure_score || 48;
  const isSurge = liveState?.surge_detected;
  const serviceLoads = liveState?.service_loads || [];

  // Dynamically derive primary bottleneck from real service load data
  const primaryBottleneck = serviceLoads.find((s) => s.is_primary_bottleneck) || serviceLoads[0];

  // Map service_id to a human-readable target service name for the action
  const SERVICE_ID_TO_ACTION_TARGET = {
    account_opening: 'Account Services',
    kyc_verification: 'KYC Verification',
    cash_transactions: 'Cash Transactions',
    cards_issuance: 'Card Services',
    loans_advisory: 'Loans & Advisory',
  };

  // S007 Neha Reddy is a Universal Banker (cash, account, kyc) — best candidate for any service
  const aiStaffId = 'S007';
  const aiStaffName = 'Neha Reddy';
  const aiTargetService = primaryBottleneck
    ? (SERVICE_ID_TO_ACTION_TARGET[primaryBottleneck.service_id] || 'Account Services')
    : 'Account Services';
  const aiTargetServiceDisplay = primaryBottleneck?.service_name || 'Account Services';

  const getPressureBadgeClass = (score) => {
    if (score >= 80) return 'bg-red-500/20 text-red-400 border-red-500/40';
    if (score >= 60) return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
    if (score >= 40) return 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40';
    return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';
  };

  const handleSimulateBtn = async () => {
    const res = await onSimulateAction(aiStaffId, aiTargetService);
    setSimulationResult(res);
  };

  const scrollToAIActionCenter = () => {
    if (actionCenterRef.current) {
      actionCenterRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const rec = recommendations && recommendations.length > 0 ? recommendations[0] : null;

  const chartData = [
    { time: '10:45 AM', actual: 10, forecast: 11, lower: 9, upper: 13 },
    { time: '11:00 AM', actual: 12, forecast: 12, lower: 10, upper: 14 },
    { time: '11:15 AM', actual: 15, forecast: 14, lower: 12, upper: 16 },
    { time: '11:30 AM', actual: 14, forecast: 14, lower: 12, upper: 16 },
    { time: '11:42 AM', actual: liveState?.arrivals_last_15m || 14, forecast: 15, lower: 13, upper: 17 },
    { time: '11:45 AM', forecast: isSurge ? 27 : 16, lower: 14, upper: 30 },
    { time: '12:00 PM', forecast: isSurge ? 32 : 18, lower: 15, upper: 36 },
    { time: '12:15 PM', forecast: isSurge ? 38 : 22, lower: 18, upper: 44 },
  ];

  return (
    <div className="space-y-6">
      {/* KPI METRIC CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Queue Length */}
        <div className="glass-card p-4 rounded-xl border border-slate-800 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Current Queue</span>
            <Users className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-3xl font-extrabold ${isSurge ? 'text-red-400' : 'text-slate-100'}`}>
              {liveState?.queue_length ?? 8}
            </span>
            <span className="text-xs text-slate-400">customers waiting</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400 flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-cyan-400" />
            <span>+2 from 15m ago</span>
          </div>
        </div>

        {/* Average Wait Time */}
        <div className="glass-card p-4 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Average Wait Time</span>
            <Clock className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-3xl font-extrabold ${isSurge ? 'text-amber-400' : 'text-slate-100'}`}>
              {liveState?.average_wait ?? 6.8}
            </span>
            <span className="text-xs text-slate-400">minutes</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            Longest wait: {liveState?.longest_wait ?? 12.5}m
          </div>
        </div>

        {/* Active Staff */}
        <div className="glass-card p-4 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Active Staff</span>
            <UserCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-100">
              {liveState?.active_staff ?? 7}
            </span>
            <span className="text-xs text-slate-400">/ 9 assigned</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            {liveState?.available_staff ?? 3} staff currently available
          </div>
        </div>

        {/* Pressure Score */}
        <div className="glass-card p-4 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Branch Pressure</span>
            <Activity className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-3xl font-extrabold ${isSurge ? 'text-red-400' : 'text-slate-100'}`}>
              {pressure}
            </span>
            <span className="text-xs text-slate-400">/ 100</span>
          </div>
          <div className="mt-2">
            <span className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${getPressureBadgeClass(pressure)}`}>
              {liveState?.pressure_label || 'Stable'}
            </span>
          </div>
        </div>

        {/* SLA Risk */}
        <div className="glass-card p-4 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>10m SLA Breach Risk</span>
            <ShieldAlert className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-3xl font-extrabold ${isSurge ? 'text-red-400' : 'text-slate-100'}`}>
              {Math.round((liveState?.sla_breach_risk || 0.15) * 100)}%
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            Target wait: &lt; 10 mins
          </div>
        </div>
      </div>

      {/* FORECAST CHART & AI ACTION CENTER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* FORECAST CHART (7 Cols) */}
        <div className="lg:col-span-7 glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                AI Load & Demand Forecast
              </h2>
              <p className="text-xs text-slate-400">Past 60 mins vs Next 60 mins ML predictions</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-[11px] font-mono text-cyan-400">
                MAE: {forecastData?.mae || 2.8} cust/15m
              </span>
            </div>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                  labelStyle={{ color: '#cbd5e1' }}
                />
                <Area type="monotone" dataKey="forecast" stroke="#06b6d4" strokeWidth={2.5} fillOpacity={1} fill="url(#colorForecast)" />
                <Line type="monotone" dataKey="actual" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 4 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-800 text-xs">
            <div>
              <span className="text-slate-400 block">Peak Expected</span>
              <span className="font-semibold text-slate-200">12:15 PM</span>
            </div>
            <div>
              <span className="text-slate-400 block">Primary Driver</span>
              <span className="font-semibold text-cyan-400">Account + KYC</span>
            </div>
            <div>
              <span className="text-slate-400 block">Workload</span>
              <span className="font-semibold text-slate-200">{liveState?.predicted_workload || 140} mins</span>
            </div>
          </div>
        </div>

        {/* HERO AI ACTION CENTER CARD (5 Cols) */}
        <div
          ref={actionCenterRef}
          className="lg:col-span-5 glass-panel p-5 rounded-2xl border border-cyan-500/30 bg-gradient-to-b from-slate-900/90 to-cyan-950/20 relative space-y-4 shadow-xl shadow-cyan-950/20"
        >
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-cyan-500/20 text-cyan-400 rounded-lg">
                <Sparkles className="w-4 h-4" />
              </div>
              <h2 className="text-sm font-extrabold tracking-wide uppercase text-cyan-400">
                AI Action Center
              </h2>
            </div>
            <span className="px-2 py-0.5 bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-[10px] font-bold rounded-full">
              STRENGTH: HIGH
            </span>
          </div>

          {/* Recommendation Overview — Dynamic based on primary bottleneck */}
          <div className="space-y-3">
            <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
              <div className="text-xs text-slate-400 font-medium">Recommended Action</div>
              <div className="text-sm font-bold text-slate-100 flex items-center gap-2 flex-wrap">
                <span className="text-cyan-400 font-mono">Move S007 ({aiStaffName})</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-emerald-400">{aiTargetServiceDisplay}</span>
              </div>
              {primaryBottleneck && (
                <p className="text-xs text-slate-400 leading-relaxed pt-1">
                  {primaryBottleneck.service_name} has {primaryBottleneck.queue} customers waiting at {primaryBottleneck.load_percent}% load.
                  {' '}S007 (Neha Reddy) — Universal Banker with {primaryBottleneck.service_id === 'kyc_verification' ? 'KYC & compliance' : primaryBottleneck.service_id === 'cash_transactions' ? 'cash & teller' : 'account & onboarding'} skills — is the highest-impact reallocation.
                </p>
              )}
              {!primaryBottleneck && (
                <p className="text-xs text-slate-400 leading-relaxed pt-1">
                  {rec?.explanation || 'No critical bottleneck detected. Branch operating within normal thresholds.'}
                </p>
              )}
            </div>

            {/* Bottleneck context pill */}
            {primaryBottleneck && (
              <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2">
                <span className="text-slate-500">Bottleneck:</span>
                <span className="text-red-400 font-bold">{primaryBottleneck.service_name}</span>
                <span className="text-slate-600">•</span>
                <span className="text-amber-400">{primaryBottleneck.load_percent}% load</span>
                <span className="text-slate-600">•</span>
                <span className="text-slate-300">Queue {primaryBottleneck.queue}</span>
              </div>
            )}

            {/* Impact Metric Comparison */}
            <div className="grid grid-cols-2 gap-3 bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 text-xs">
              <div>
                <span className="text-slate-400 block">Expected Wait Time</span>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="line-through text-slate-500">{liveState?.average_wait || 24.8}m</span>
                  <ArrowRight className="w-3 h-3 text-cyan-400" />
                  <span className="font-bold text-emerald-400 text-sm">
                    {simulationResult ? simulationResult.simulated_wait : '10.3'}m
                  </span>
                </div>
              </div>
              <div>
                <span className="text-slate-400 block">Abandonment Risk</span>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="line-through text-slate-500">{Math.round((liveState?.abandonment_risk || 0.18) * 100)}%</span>
                  <ArrowRight className="w-3 h-3 text-cyan-400" />
                  <span className="font-bold text-emerald-400 text-sm">
                    {simulationResult ? `${Math.round(simulationResult.simulated_abandonment * 100)}%` : '7%'}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3 pt-1">
              <button
                onClick={handleSimulateBtn}
                className="flex-1 py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold border border-slate-700 transition-colors"
              >
                Simulate Action
              </button>
              <button
                onClick={() => onApplyAction(aiStaffId, aiTargetService)}
                className="flex-1 py-2 px-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-bold shadow-lg shadow-cyan-600/30 transition-all flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Apply in Demo</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* NEW: BOTTLENECK DETECTION & SERVICE LOAD INTELLIGENCE COMPONENT */}
      <BottleneckDetection
        serviceLoads={serviceLoads}
        onScrollToActionCenter={scrollToAIActionCenter}
      />
    </div>
  );
}
