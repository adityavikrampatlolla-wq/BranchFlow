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
  CheckCircle2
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

  const aiStaffId = 'S007';
  const aiStaffName = 'Neha Reddy';
  const aiTargetService = primaryBottleneck
    ? (SERVICE_ID_TO_ACTION_TARGET[primaryBottleneck.service_id] || 'Account Services')
    : 'Account Services';
  const aiTargetServiceDisplay = primaryBottleneck?.service_name || 'Account Services';

  const getPressureBadgeClass = (score) => {
    if (score >= 80) return 'badge-critical';
    if (score >= 60) return 'badge-warning';
    if (score >= 40) return 'badge-info';
    return 'badge-success';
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
    { time: '10:45 AM', actual: 10, forecast: 11 },
    { time: '11:00 AM', actual: 12, forecast: 12 },
    { time: '11:15 AM', actual: 15, forecast: 14 },
    { time: '11:30 AM', actual: 14, forecast: 14 },
    { time: '11:42 AM', actual: liveState?.arrivals_last_15m || 14, forecast: 15 },
    { time: '11:45 AM', forecast: isSurge ? 27 : 16 },
    { time: '12:00 PM', forecast: isSurge ? 32 : 18 },
    { time: '12:15 PM', forecast: isSurge ? 38 : 22 },
  ];

  return (
    <div className="space-y-6">
      {/* KPI METRIC CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Queue Length */}
        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-gray-500 text-xs font-semibold uppercase tracking-wider">
            <span>Current Queue</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-3xl font-bold ${isSurge ? 'text-red-700' : 'text-gray-900'}`}>
              {liveState?.queue_length ?? 8}
            </span>
            <span className="text-xs text-gray-500 font-medium">customers waiting</span>
          </div>
          <div className="mt-2 text-xs text-gray-500 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-blue-600" />
            <span>+2 from 15m ago</span>
          </div>
        </div>

        {/* Average Wait Time */}
        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-gray-500 text-xs font-semibold uppercase tracking-wider">
            <span>Average Wait Time</span>
            <Clock className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-3xl font-bold ${isSurge ? 'text-amber-700' : 'text-gray-900'}`}>
              {liveState?.average_wait ?? 6.8}
            </span>
            <span className="text-xs text-gray-500 font-medium">minutes</span>
          </div>
          <div className="mt-2 text-xs text-gray-500">
            Longest wait: {liveState?.longest_wait ?? 12.5}m
          </div>
        </div>

        {/* Active Staff */}
        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-gray-500 text-xs font-semibold uppercase tracking-wider">
            <span>Active Staff</span>
            <UserCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-gray-900">
              {liveState?.active_staff ?? 7}
            </span>
            <span className="text-xs text-gray-500 font-medium">/ 9 assigned</span>
          </div>
          <div className="mt-2 text-xs text-gray-500">
            {liveState?.available_staff ?? 3} staff available
          </div>
        </div>

        {/* Pressure Score */}
        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-gray-500 text-xs font-semibold uppercase tracking-wider">
            <span>Branch Pressure</span>
            <Activity className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-3xl font-bold ${isSurge ? 'text-red-700' : 'text-gray-900'}`}>
              {pressure}
            </span>
            <span className="text-xs text-gray-500 font-medium">/ 100</span>
          </div>
          <div className="mt-2">
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getPressureBadgeClass(pressure)}`}>
              {liveState?.pressure_label || 'Stable'}
            </span>
          </div>
        </div>

        {/* SLA Risk */}
        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-gray-500 text-xs font-semibold uppercase tracking-wider">
            <span>10m SLA Breach Risk</span>
            <ShieldAlert className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-3xl font-bold ${isSurge ? 'text-red-700' : 'text-gray-900'}`}>
              {Math.round((liveState?.sla_breach_risk || 0.15) * 100)}%
            </span>
          </div>
          <div className="mt-2 text-xs text-gray-500">
            Target wait: &lt; 10 mins
          </div>
        </div>
      </div>

      {/* FORECAST CHART & AI ACTION CENTER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* FORECAST CHART (7 Cols) */}
        <div className="lg:col-span-7 bg-white p-5 rounded-lg border border-gray-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-gray-900">
                Demand & Arrival Forecast
              </h2>
              <p className="text-xs text-gray-500">Past 60 mins vs Next 60 mins ML predictions</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded bg-gray-100 border border-gray-200 text-xs font-mono text-gray-700">
                MAE: {forecastData?.mae || 2.8} cust/15m
              </span>
            </div>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                <XAxis dataKey="time" stroke="#6B7280" fontSize={11} />
                <YAxis stroke="#6B7280" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E5E7EB', borderRadius: '6px', color: '#111827' }}
                />
                <Area type="monotone" dataKey="forecast" stroke="#93C5FD" strokeWidth={2} fill="#EFF6FF" />
                <Line type="monotone" dataKey="actual" stroke="#1D4ED8" strokeWidth={2.5} dot={{ r: 4 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-3 border-t border-gray-100 text-xs">
            <div>
              <span className="text-gray-500 block">Peak Expected</span>
              <span className="font-semibold text-gray-900">12:15 PM</span>
            </div>
            <div>
              <span className="text-gray-500 block">Primary Driver</span>
              <span className="font-semibold text-blue-700">Account + KYC</span>
            </div>
            <div>
              <span className="text-gray-500 block">Workload</span>
              <span className="font-semibold text-gray-900">{liveState?.predicted_workload || 140} mins</span>
            </div>
          </div>
        </div>

        {/* HERO RECOMMENDATION PANEL CARD (5 Cols) */}
        <div
          ref={actionCenterRef}
          className="lg:col-span-5 bg-white p-5 rounded-lg border border-gray-200 shadow-xs space-y-4"
        >
          <div className="flex items-center justify-between border-b border-gray-200 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-blue-50 text-[#1D4ED8] rounded-md">
                <Sparkles className="w-4 h-4" />
              </div>
              <h2 className="text-sm font-bold tracking-wide uppercase text-gray-900">
                Recommended Action
              </h2>
            </div>
            <span className="px-2.5 py-0.5 bg-blue-50 border border-blue-200 text-[#1D4ED8] text-[11px] font-semibold rounded-full">
              High Impact
            </span>
          </div>

          {/* Recommendation Overview */}
          <div className="space-y-3">
            <div className="bg-gray-50 p-4 rounded-md border border-gray-200 space-y-2">
              <div className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Operational Recommendation</div>
              <div className="text-sm font-bold text-gray-900 flex items-center gap-2 flex-wrap">
                <span className="text-blue-700 font-mono">Move S007 ({aiStaffName})</span>
                <ArrowRight className="w-3.5 h-3.5 text-gray-400" />
                <span className="text-emerald-700">{aiTargetServiceDisplay}</span>
              </div>
              {primaryBottleneck && (
                <p className="text-xs text-gray-600 leading-relaxed pt-1">
                  {primaryBottleneck.service_name} currently has {primaryBottleneck.queue} customers waiting at {primaryBottleneck.load_percent}% capacity load.
                  S007 (Neha Reddy) is the highest-impact staff reallocation candidate.
                </p>
              )}
            </div>

            {/* Bottleneck context pill */}
            {primaryBottleneck && (
              <div className="flex items-center gap-2 text-xs font-mono text-gray-600 bg-gray-50 border border-gray-200 rounded-md px-3 py-2">
                <span className="text-gray-500">Bottleneck:</span>
                <span className="text-red-700 font-semibold">{primaryBottleneck.service_name}</span>
                <span className="text-gray-400">•</span>
                <span className="text-amber-700 font-semibold">{primaryBottleneck.load_percent}% load</span>
                <span className="text-gray-400">•</span>
                <span className="text-gray-800">Queue {primaryBottleneck.queue}</span>
              </div>
            )}

            {/* Impact Metric Comparison */}
            <div className="grid grid-cols-2 gap-3 bg-gray-50 p-3 rounded-md border border-gray-200 text-xs">
              <div>
                <span className="text-gray-500 block font-medium">Expected Wait Time</span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="line-through text-gray-400">{liveState?.average_wait || 24.8}m</span>
                  <ArrowRight className="w-3 h-3 text-blue-600" />
                  <span className="font-bold text-emerald-700 text-sm">
                    {simulationResult ? simulationResult.simulated_wait : '10.3'}m
                  </span>
                </div>
              </div>
              <div>
                <span className="text-gray-500 block font-medium">Abandonment Risk</span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="line-through text-gray-400">{Math.round((liveState?.abandonment_risk || 0.18) * 100)}%</span>
                  <ArrowRight className="w-3 h-3 text-blue-600" />
                  <span className="font-bold text-emerald-700 text-sm">
                    {simulationResult ? `${Math.round(simulationResult.simulated_abandonment * 100)}%` : '7%'}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3 pt-1">
              <button
                onClick={handleSimulateBtn}
                className="flex-1 py-2 px-3 bg-white hover:bg-gray-50 text-gray-700 rounded-md text-xs font-semibold border border-gray-300 shadow-xs transition-colors"
              >
                Simulate Action
              </button>
              <button
                onClick={() => onApplyAction(aiStaffId, aiTargetService)}
                className="flex-1 py-2 px-3 bg-[#1D4ED8] hover:bg-[#1E3A8A] text-white rounded-md text-xs font-semibold shadow-xs transition-colors flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Apply Action</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* BOTTLENECK DETECTION & SERVICE LOAD COMPONENT */}
      <BottleneckDetection
        serviceLoads={serviceLoads}
        onScrollToActionCenter={scrollToAIActionCenter}
      />
    </div>
  );
}
