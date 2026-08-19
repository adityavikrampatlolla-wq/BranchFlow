import React, { useState, useEffect } from 'react';
import {
  Users,
  Building2,
  Clock,
  Radio,
  Send,
  History,
  UserCheck,
  Briefcase,
  Sliders,
  CheckCircle2,
  AlertCircle,
  Plus,
  Minus,
  LogOut,
  RotateCcw,
  Sparkles,
  FileText
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../api/client';

export default function OperatorPortal({ onLogout }) {
  const { operatorInfo } = useAuth();
  const branchId = operatorInfo?.branch_id || 'BR005';
  const branchName = operatorInfo?.branch_name || 'Kukatpally';
  const operatorId = operatorInfo?.operator_id || 'KUK-OP-001';

  // Sub-navigation tab: 'update' | 'situation' | 'services' | 'staff' | 'history'
  const [activeTab, setActiveTab] = useState('update');
  const [updateMode, setUpdateMode] = useState('quick'); // 'quick' | 'detailed'

  // Operational State Form State
  const [peopleInBranch, setPeopleInBranch] = useState(32);
  const [customersWaiting, setCustomersWaiting] = useState(17);
  const [customersBeingServed, setCustomersBeingServed] = useState(8);
  const [arrivals15m, setArrivals15m] = useState(9);
  const [served15m, setServed15m] = useState(7);
  const [abandoned15m, setAbandoned15m] = useState(1);
  const [staffAvailable, setStaffAvailable] = useState(7);
  const [staffBusy, setStaffBusy] = useState(1);
  const [staffBreak, setStaffBreak] = useState(1);
  const [staffOffline, setStaffOffline] = useState(0);

  // Service Queues: Account Opening, KYC, Cash, Loans, Cards, Other
  const [serviceQueues, setServiceQueues] = useState({
    account_opening: { waiting: 5, being_served: 1 },
    kyc_verification: { waiting: 3, being_served: 2 },
    cash_transactions: { waiting: 6, being_served: 2 },
    loans_advisory: { waiting: 2, being_served: 1 },
    cards_issuance: { waiting: 1, being_served: 1 },
    other: { waiting: 0, being_served: 1 }
  });

  // Staff Master List for Branch
  const [staffList, setStaffList] = useState([]);
  const [notes, setNotes] = useState('');

  // Status & History
  const [lastUpdatedTime, setLastUpdatedTime] = useState('12:42 PM');
  const [updateHistory, setUpdateHistory] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    loadBranchData();
    loadHistory();
  }, [branchId]);

  const loadBranchData = async () => {
    try {
      const [staffData, liveSt] = await Promise.all([
        apiClient.getBranchStaff(branchId),
        apiClient.getOperatorLiveState(branchId)
      ]);

      if (staffData && staffData.length > 0) {
        setStaffList(
          staffData.map((s) => ({
            staff_id: s.staff_id,
            name: s.name,
            role: s.role,
            status: s.available ? 'AVAILABLE' : s.on_break ? 'BREAK' : 'BUSY',
            current_assignment: s.current_assignment || 'General'
          }))
        );
      }

      if (liveSt) {
        setPeopleInBranch(liveSt.queue_length + (liveSt.busy_staff || 8));
        setCustomersWaiting(liveSt.queue_length);
        setCustomersBeingServed(liveSt.busy_staff || 8);
        setStaffAvailable(liveSt.available_staff || 7);
        setStaffBusy(liveSt.busy_staff || 1);
        setStaffBreak(liveSt.staff_on_break || 0);
        if (liveSt.last_operator_update_time) {
          setLastUpdatedTime(liveSt.last_operator_update_time);
        }
      }
    } catch (err) {
      console.error('Error loading branch operator data:', err);
    }
  };

  const loadHistory = async () => {
    try {
      const history = await apiClient.getOperatorHistory(branchId);
      setUpdateHistory(history);
    } catch (err) {
      console.error('Error loading update history:', err);
    }
  };

  const handleQueueCountChange = (serviceKey, field, delta) => {
    setServiceQueues((prev) => {
      const currentVal = prev[serviceKey]?.[field] || 0;
      const newVal = Math.max(0, currentVal + delta);
      return {
        ...prev,
        [serviceKey]: {
          ...prev[serviceKey],
          [field]: newVal
        }
      };
    });
  };

  const handleStaffStatusChange = (staffId, newStatus) => {
    setStaffList((prev) =>
      prev.map((s) => (s.staff_id === staffId ? { ...s, status: newStatus } : s))
    );
  };

  const handleStaffAssignmentChange = (staffId, newAssign) => {
    setStaffList((prev) =>
      prev.map((s) => (s.staff_id === staffId ? { ...s, current_assignment: newAssign } : s))
    );
  };

  const handleSubmitUpdate = async () => {
    setSubmitting(true);
    setFeedback(null);

    // Form payload
    const payload = {
      operator_id: operatorId,
      branch_id: branchId,
      people_in_branch: Number(peopleInBranch),
      customers_waiting: Number(customersWaiting),
      customers_being_served: Number(customersBeingServed),
      arrivals_15m: Number(arrivals15m),
      served_15m: Number(served15m),
      abandoned_15m: Number(abandoned15m),
      staff_available: Number(staffAvailable),
      staff_busy: Number(staffBusy),
      staff_break: Number(staffBreak),
      staff_offline: Number(staffOffline),
      service_queues: serviceQueues,
      staff_statuses: staffList,
      notes: notes
    };

    try {
      const res = await apiClient.submitOperatorUpdate(payload);
      setSubmitting(false);

      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setLastUpdatedTime(nowStr);

      setFeedback({
        type: 'success',
        message: `Live update submitted successfully for ${branchName}! Broadcast to Admin Command Center.`
      });

      loadHistory();
    } catch (err) {
      setSubmitting(false);
      setFeedback({
        type: 'error',
        message: err.response?.data?.detail || 'Failed to submit live update. Please check values.'
      });
    }
  };

  const handleClearOverride = async () => {
    try {
      await apiClient.clearLiveOverride(branchId);
      setFeedback({
        type: 'info',
        message: `Cleared live override for ${branchName}. Branch returned to synthetic demo baseline.`
      });
      loadBranchData();
      loadHistory();
    } catch (err) {
      console.error('Error clearing override:', err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* HEADER BAR */}
      <header className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-6 py-4 sticky top-0 z-30 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-2.5 bg-gradient-to-tr from-emerald-500 to-teal-600 rounded-xl shadow-lg shadow-emerald-500/20 text-white">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-extrabold text-slate-100 tracking-tight">
                Branch Operator Portal
              </h1>
              <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                {branchName} ({branchId})
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              Operator ID: <span className="font-mono text-emerald-400">{operatorId}</span>
            </p>
          </div>
        </div>

        {/* Live Status Indicators & Controls */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-300 bg-slate-800/60 border border-slate-700 px-3 py-1.5 rounded-xl">
            <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span>● Live Data Connected</span>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono font-semibold text-cyan-400 bg-cyan-950/40 border border-cyan-800/50 px-3 py-1.5 rounded-xl">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span>Last Updated: {lastUpdatedTime}</span>
          </div>

          <button
            onClick={handleClearOverride}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-medium border border-slate-700 transition-all"
            title="Reset branch state to baseline simulation"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            <span>Clear Live Override</span>
          </button>

          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-red-950/40 hover:bg-red-900/60 text-red-300 rounded-xl text-xs font-bold border border-red-800/50 transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* SUB NAVIGATION TABS */}
      <div className="bg-slate-900/50 border-b border-slate-800 px-6 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('update')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'update'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800 border border-slate-700/60'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Live Update Form</span>
          </button>

          <button
            onClick={() => setActiveTab('situation')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'situation'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800 border border-slate-700/60'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Current Situation</span>
          </button>

          <button
            onClick={() => setActiveTab('services')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'services'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800 border border-slate-700/60'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Service Queues</span>
          </button>

          <button
            onClick={() => setActiveTab('staff')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'staff'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800 border border-slate-700/60'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Staff Status</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'history'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800 border border-slate-700/60'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Update History</span>
          </button>
        </div>

        {/* Update Mode Selector */}
        {activeTab === 'update' && (
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={() => setUpdateMode('quick')}
              className={`px-3 py-1 rounded-lg font-bold transition-all ${
                updateMode === 'quick' ? 'bg-emerald-500 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Quick Update
            </button>
            <button
              onClick={() => setUpdateMode('detailed')}
              className={`px-3 py-1 rounded-lg font-bold transition-all ${
                updateMode === 'detailed' ? 'bg-emerald-500 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Detailed Update
            </button>
          </div>
        )}
      </div>

      {/* FEEDBACK TOAST / ALERT */}
      {feedback && (
        <div className="max-w-6xl mx-auto w-full px-6 pt-4">
          <div
            className={`p-4 rounded-2xl border text-xs font-semibold flex items-center justify-between ${
              feedback.type === 'success'
                ? 'bg-emerald-950/60 border-emerald-700 text-emerald-300'
                : feedback.type === 'error'
                ? 'bg-red-950/60 border-red-700 text-red-300'
                : 'bg-cyan-950/60 border-cyan-700 text-cyan-300'
            }`}
          >
            <div className="flex items-center gap-2">
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <AlertCircle className="w-4 h-4" />
              )}
              <span>{feedback.message}</span>
            </div>
            <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-slate-200">
              ✕
            </button>
          </div>
        </div>
      )}

      {/* MAIN CONTAINER */}
      <main className="max-w-6xl mx-auto w-full p-6 space-y-6 flex-1">
        {/* ========================================================================= */}
        {/* TAB 1: LIVE UPDATE FORM */}
        {/* ========================================================================= */}
        {activeTab === 'update' && (
          <div className="space-y-6">
            <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                    <Sliders className="w-5 h-5 text-emerald-400" />
                    <span>Update Current Branch Situation</span>
                  </h2>
                  <p className="text-xs text-slate-400">
                    {updateMode === 'quick'
                      ? 'Quickly record current headcount, waiting queue, available staff, and top service lines (~30 sec)'
                      : 'Detailed operational snapshot including arrivals, served, abandoned, and staff assignments'}
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-[11px] text-slate-400 block">Target Branch</span>
                  <span className="text-sm font-bold text-emerald-400">{branchName} Branch</span>
                </div>
              </div>

              {/* SECTION A: PEOPLE & CUSTOMER METRICS */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider text-emerald-400">
                  1. Branch Headcount & Customer Status
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* People in Branch */}
                  <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-3">
                    <span className="text-xs font-semibold text-slate-300 block">People Currently Inside</span>
                    <div className="flex items-center justify-between">
                      <button
                        onClick={() => setPeopleInBranch((v) => Math.max(0, v - 1))}
                        className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl transition-all active:scale-95"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <input
                        type="number"
                        value={peopleInBranch}
                        onChange={(e) => setPeopleInBranch(Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-20 text-center text-2xl font-extrabold font-mono bg-transparent text-emerald-400 focus:outline-none"
                      />
                      <button
                        onClick={() => setPeopleInBranch((v) => v + 1)}
                        className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl transition-all active:scale-95"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-[10px] text-slate-500 text-center">Includes waiting, served & companions</p>
                  </div>

                  {/* Customers Waiting */}
                  <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-3">
                    <span className="text-xs font-semibold text-slate-300 block">Customers Waiting</span>
                    <div className="flex items-center justify-between">
                      <button
                        onClick={() => setCustomersWaiting((v) => Math.max(0, v - 1))}
                        className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl transition-all active:scale-95"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <input
                        type="number"
                        value={customersWaiting}
                        onChange={(e) => setCustomersWaiting(Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-20 text-center text-2xl font-extrabold font-mono bg-transparent text-amber-400 focus:outline-none"
                      />
                      <button
                        onClick={() => setCustomersWaiting((v) => v + 1)}
                        className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl transition-all active:scale-95"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-[10px] text-slate-500 text-center">Unserved customers sitting/standing in queue</p>
                  </div>

                  {/* Customers Being Served */}
                  <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-3">
                    <span className="text-xs font-semibold text-slate-300 block">Customers Being Served</span>
                    <div className="flex items-center justify-between">
                      <button
                        onClick={() => setCustomersBeingServed((v) => Math.max(0, v - 1))}
                        className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl transition-all active:scale-95"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <input
                        type="number"
                        value={customersBeingServed}
                        onChange={(e) => setCustomersBeingServed(Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-20 text-center text-2xl font-extrabold font-mono bg-transparent text-cyan-400 focus:outline-none"
                      />
                      <button
                        onClick={() => setCustomersBeingServed((v) => v + 1)}
                        className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl transition-all active:scale-95"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-[10px] text-slate-500 text-center">Currently active at counters</p>
                  </div>
                </div>

                {/* Detailed 15-min flow metrics */}
                {updateMode === 'detailed' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                    <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
                      <span className="text-xs text-slate-300">Arrived (Last 15m)</span>
                      <input
                        type="number"
                        value={arrivals15m}
                        onChange={(e) => setArrivals15m(Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-16 text-right font-mono font-bold bg-slate-950 px-2 py-1 rounded border border-slate-800 text-slate-200"
                      />
                    </div>

                    <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
                      <span className="text-xs text-slate-300">Served (Last 15m)</span>
                      <input
                        type="number"
                        value={served15m}
                        onChange={(e) => setServed15m(Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-16 text-right font-mono font-bold bg-slate-950 px-2 py-1 rounded border border-slate-800 text-slate-200"
                      />
                    </div>

                    <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
                      <span className="text-xs text-slate-300">Left Without Service (Last 15m)</span>
                      <input
                        type="number"
                        value={abandoned15m}
                        onChange={(e) => setAbandoned15m(Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-16 text-right font-mono font-bold bg-slate-950 px-2 py-1 rounded border border-slate-800 text-slate-200"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* SECTION B: SERVICE QUEUE BREAKDOWN */}
              <div className="space-y-4 pt-4 border-t border-slate-800">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider text-emerald-400">
                  2. Service-Wise Customer Queues
                </h3>

                <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
                      <tr>
                        <th className="p-3.5">Service Category</th>
                        <th className="p-3.5 text-center">Customers Waiting</th>
                        <th className="p-3.5 text-center">Being Served</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-200 font-medium">
                      {[
                        { key: 'cash_transactions', label: 'Cash Transactions & Teller', defaultMins: '6.5 min' },
                        { key: 'account_opening', label: 'New Account & Deposit Services', defaultMins: '26 min' },
                        { key: 'kyc_verification', label: 'KYC Verification & Records', defaultMins: '14 min' },
                        { key: 'loans_advisory', label: 'Loans, Mortgages & Credit', defaultMins: '35 min' },
                        { key: 'cards_issuance', label: 'Debit / Credit Card Services', defaultMins: '12 min' },
                        { key: 'other', label: 'Other General Services', defaultMins: '10 min' }
                      ].map((item) => (
                        <tr key={item.key} className="hover:bg-slate-800/40 transition-colors">
                          <td className="p-3.5 font-bold">
                            {item.label}
                            <span className="text-[10px] text-slate-500 font-normal block">Avg duration: {item.defaultMins}</span>
                          </td>
                          <td className="p-3.5 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleQueueCountChange(item.key, 'waiting', -1)}
                                className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-8 font-mono font-bold text-amber-400 text-sm">
                                {serviceQueues[item.key]?.waiting || 0}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleQueueCountChange(item.key, 'waiting', 1)}
                                className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                          <td className="p-3.5 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleQueueCountChange(item.key, 'being_served', -1)}
                                className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-8 font-mono font-bold text-cyan-400 text-sm">
                                {serviceQueues[item.key]?.being_served || 0}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleQueueCountChange(item.key, 'being_served', 1)}
                                className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* SECTION C: STAFF STATUS SUMMARY */}
              <div className="space-y-4 pt-4 border-t border-slate-800">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider text-emerald-400">
                  3. Current Staff Operational Summary
                </h3>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                    <span className="text-[11px] text-slate-400 block">Available Staff</span>
                    <div className="flex items-center justify-between mt-1">
                      <button
                        onClick={() => setStaffAvailable((v) => Math.max(0, v - 1))}
                        className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded text-slate-300"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-mono font-bold text-emerald-400 text-lg">{staffAvailable}</span>
                      <button
                        onClick={() => setStaffAvailable((v) => v + 1)}
                        className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded text-slate-300"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                    <span className="text-[11px] text-slate-400 block">Busy / Serving</span>
                    <div className="flex items-center justify-between mt-1">
                      <button
                        onClick={() => setStaffBusy((v) => Math.max(0, v - 1))}
                        className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded text-slate-300"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-mono font-bold text-cyan-400 text-lg">{staffBusy}</span>
                      <button
                        onClick={() => setStaffBusy((v) => v + 1)}
                        className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded text-slate-300"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                    <span className="text-[11px] text-slate-400 block">On Break</span>
                    <div className="flex items-center justify-between mt-1">
                      <button
                        onClick={() => setStaffBreak((v) => Math.max(0, v - 1))}
                        className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded text-slate-300"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-mono font-bold text-amber-400 text-lg">{staffBreak}</span>
                      <button
                        onClick={() => setStaffBreak((v) => v + 1)}
                        className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded text-slate-300"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                    <span className="text-[11px] text-slate-400 block">Offline / Unavailable</span>
                    <div className="flex items-center justify-between mt-1">
                      <button
                        onClick={() => setStaffOffline((v) => Math.max(0, v - 1))}
                        className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded text-slate-300"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-mono font-bold text-slate-400 text-lg">{staffOffline}</span>
                      <button
                        onClick={() => setStaffOffline((v) => v + 1)}
                        className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded text-slate-300"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* OPERATIONAL NOTES */}
              <div className="space-y-2 pt-4 border-t border-slate-800">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-emerald-400" />
                  <span>Operational Note (Optional for Admin Context)</span>
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Heavy account opening traffic due to university admissions / 2 staff on training"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              {/* SUBMIT BUTTON */}
              <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                <div className="text-xs text-slate-400">
                  <span>Data persistence: </span>
                  <span className="font-mono text-emerald-400">backend/data/live_operations.json</span>
                </div>

                <button
                  type="button"
                  onClick={handleSubmitUpdate}
                  disabled={submitting}
                  className="py-3.5 px-8 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-600/30 flex items-center gap-2 transition-all transform active:scale-95 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'Broadcasting Live Update...' : 'Submit Live Update'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: CURRENT SITUATION */}
        {/* ========================================================================= */}
        {activeTab === 'situation' && (
          <div className="space-y-6">
            <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6">
              <h2 className="text-lg font-bold text-slate-100">CURRENT BRANCH SNAPSHOT — {branchName}</h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 text-center space-y-2">
                  <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">People Inside Branch</span>
                  <span className="text-4xl font-extrabold font-mono text-emerald-400 block">{peopleInBranch}</span>
                </div>

                <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 text-center space-y-2">
                  <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Customers Waiting</span>
                  <span className="text-4xl font-extrabold font-mono text-amber-400 block">{customersWaiting}</span>
                </div>

                <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 text-center space-y-2">
                  <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Customers Being Served</span>
                  <span className="text-4xl font-extrabold font-mono text-cyan-400 block">{customersBeingServed}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4">
                  <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider text-emerald-400">Staff Summary</h3>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between p-2 bg-slate-950 rounded-lg">
                      <span className="text-slate-400">Staff Available:</span>
                      <span className="font-bold text-emerald-400 font-mono">{staffAvailable}</span>
                    </div>
                    <div className="flex justify-between p-2 bg-slate-950 rounded-lg">
                      <span className="text-slate-400">Staff Busy:</span>
                      <span className="font-bold text-cyan-400 font-mono">{staffBusy}</span>
                    </div>
                    <div className="flex justify-between p-2 bg-slate-950 rounded-lg">
                      <span className="text-slate-400">On Break:</span>
                      <span className="font-bold text-amber-400 font-mono">{staffBreak}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4">
                  <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider text-emerald-400">Operational Notes</h3>
                  <p className="text-xs text-slate-300 italic bg-slate-950 p-3 rounded-lg border border-slate-800">
                    {notes || 'No operational notes submitted for current shift.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: SERVICE QUEUES */}
        {/* ========================================================================= */}
        {activeTab === 'services' && (
          <div className="space-y-6">
            <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
              <h2 className="text-lg font-bold text-slate-100">SERVICE-WISE QUEUE WORKLOAD</h2>
              <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
                    <tr>
                      <th className="p-3.5">Service Category</th>
                      <th className="p-3.5 text-center">Waiting</th>
                      <th className="p-3.5 text-center">Being Served</th>
                      <th className="p-3.5 text-right">Est Duration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-200">
                    {Object.entries(serviceQueues).map(([key, val]) => (
                      <tr key={key} className="hover:bg-slate-800/40">
                        <td className="p-3.5 font-bold uppercase">{key.replace('_', ' ')}</td>
                        <td className="p-3.5 text-center font-mono font-bold text-amber-400">{val.waiting}</td>
                        <td className="p-3.5 text-center font-mono font-bold text-cyan-400">{val.being_served}</td>
                        <td className="p-3.5 text-right text-slate-400">
                          {key === 'account_opening' ? '26 min' : key === 'kyc_verification' ? '14 min' : '7 min'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: STAFF STATUS */}
        {/* ========================================================================= */}
        {activeTab === 'staff' && (
          <div className="space-y-6">
            <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-100">BRANCH STAFF OPERATIONAL STATES</h2>
                  <p className="text-xs text-slate-400">Update current shift status and service desk assignments for branch personnel</p>
                </div>
              </div>

              <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
                    <tr>
                      <th className="p-3.5">Staff ID & Name</th>
                      <th className="p-3.5">Role</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5">Current Assignment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-200">
                    {staffList.map((st) => (
                      <tr key={st.staff_id} className="hover:bg-slate-800/40">
                        <td className="p-3.5">
                          <span className="font-bold text-slate-100 block">{st.name}</span>
                          <span className="text-[10px] font-mono text-slate-400">{st.staff_id}</span>
                        </td>
                        <td className="p-3.5 font-medium text-slate-300">{st.role}</td>
                        <td className="p-3.5">
                          <select
                            value={st.status}
                            onChange={(e) => handleStaffStatusChange(st.staff_id, e.target.value)}
                            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-xs font-bold text-slate-200 focus:outline-none"
                          >
                            <option value="AVAILABLE">AVAILABLE</option>
                            <option value="BUSY">BUSY</option>
                            <option value="BREAK">BREAK</option>
                            <option value="OFFLINE">OFFLINE</option>
                          </select>
                        </td>
                        <td className="p-3.5">
                          <select
                            value={st.current_assignment}
                            onChange={(e) => handleStaffAssignmentChange(st.staff_id, e.target.value)}
                            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-slate-200 focus:outline-none"
                          >
                            <option value="General">General Counter</option>
                            <option value="Account Opening">Account Opening</option>
                            <option value="KYC Verification">KYC Verification</option>
                            <option value="Teller Services">Teller Services</option>
                            <option value="Advisory">Advisory</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 5: UPDATE HISTORY */}
        {/* ========================================================================= */}
        {activeTab === 'history' && (
          <div className="space-y-6">
            <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
              <h2 className="text-lg font-bold text-slate-100">OPERATIONAL UPDATE HISTORY — {branchName}</h2>

              {updateHistory.length === 0 ? (
                <div className="text-xs text-slate-400 text-center py-12">No operator updates submitted yet today.</div>
              ) : (
                <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
                      <tr>
                        <th className="p-3.5">Timestamp</th>
                        <th className="p-3.5">Operator</th>
                        <th className="p-3.5 text-center">People Inside</th>
                        <th className="p-3.5 text-center">Waiting</th>
                        <th className="p-3.5 text-center">Staff Avail</th>
                        <th className="p-3.5">Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-200">
                      {updateHistory.slice().reverse().map((h) => (
                        <tr key={h.update_id || h.timestamp} className="hover:bg-slate-800/40">
                          <td className="p-3.5 font-mono font-bold text-cyan-400">{h.timestamp}</td>
                          <td className="p-3.5 font-mono text-slate-300">{h.operator_id}</td>
                          <td className="p-3.5 text-center font-bold">{h.people_in_branch}</td>
                          <td className="p-3.5 text-center font-bold text-amber-400">{h.customers_waiting}</td>
                          <td className="p-3.5 text-center font-bold text-emerald-400">{h.staff_available}</td>
                          <td className="p-3.5 text-slate-400 text-[11px] truncate max-w-xs">{h.notes || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="bg-slate-900/60 border-t border-slate-800 p-4 text-center text-xs text-slate-500">
        BranchFlow Live Operator Data Overlay • Historical baseline CSV files remain 100% immutable.
      </footer>
    </div>
  );
}
