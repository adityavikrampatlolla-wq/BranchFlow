import React, { useState, useEffect } from 'react';
import {
  Users,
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

  // Service Queues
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
      await apiClient.submitOperatorUpdate(payload);
      setSubmitting(false);

      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setLastUpdatedTime(nowStr);

      setFeedback({
        type: 'success',
        message: `Live update submitted successfully for ${branchName}! Broadcast to Command Center.`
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
        message: `Cleared live override for ${branchName}. Branch returned to baseline dataset.`
      });
      loadBranchData();
      loadHistory();
    } catch (err) {
      console.error('Error clearing override:', err);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#111827] flex flex-col font-sans">
      {/* HEADER BAR */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-30 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-4">
          <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-md border border-emerald-100">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-gray-900 tracking-tight">
                Branch Operator Portal
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold badge-success">
                {branchName} ({branchId})
              </span>
            </div>
            <p className="text-xs text-gray-500 font-medium">
              Operator ID: <span className="font-mono text-emerald-700">{operatorId}</span>
            </p>
          </div>
        </div>

        {/* Live Status Indicators & Controls */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-gray-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-md">
            <Radio className="w-3.5 h-3.5 text-emerald-600" />
            <span>Live Data Overlay Active</span>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono font-medium text-[#1D4ED8] bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-md">
            <Clock className="w-3.5 h-3.5 text-[#1D4ED8]" />
            <span>Last Updated: {lastUpdatedTime}</span>
          </div>

          <button
            onClick={handleClearOverride}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-gray-50 text-gray-700 rounded-md text-xs font-medium border border-gray-300 shadow-xs transition-colors"
            title="Reset branch state to baseline simulation"
          >
            <RotateCcw className="w-3.5 h-3.5 text-gray-500" />
            <span>Clear Override</span>
          </button>

          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-red-50 text-red-700 rounded-md text-xs font-semibold border border-red-200 shadow-xs transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* SUB NAVIGATION TABS */}
      <div className="bg-white border-b border-gray-200 px-6 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('update')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              activeTab === 'update'
                ? 'bg-[#1D4ED8] text-white shadow-xs'
                : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Live Update Form</span>
          </button>

          <button
            onClick={() => setActiveTab('situation')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              activeTab === 'situation'
                ? 'bg-[#1D4ED8] text-white shadow-xs'
                : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Current Situation</span>
          </button>

          <button
            onClick={() => setActiveTab('services')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              activeTab === 'services'
                ? 'bg-[#1D4ED8] text-white shadow-xs'
                : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Service Queues</span>
          </button>

          <button
            onClick={() => setActiveTab('staff')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              activeTab === 'staff'
                ? 'bg-[#1D4ED8] text-white shadow-xs'
                : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Staff Status</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              activeTab === 'history'
                ? 'bg-[#1D4ED8] text-white shadow-xs'
                : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Update History</span>
          </button>
        </div>

        {/* Update Mode Selector */}
        {activeTab === 'update' && (
          <div className="flex items-center bg-gray-100 p-1 rounded-md border border-gray-200 text-xs">
            <button
              onClick={() => setUpdateMode('quick')}
              className={`px-3 py-1 rounded font-semibold transition-colors ${
                updateMode === 'quick' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Quick Mode
            </button>
            <button
              onClick={() => setUpdateMode('detailed')}
              className={`px-3 py-1 rounded font-semibold transition-colors ${
                updateMode === 'detailed' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Detailed Mode
            </button>
          </div>
        )}
      </div>

      {/* FEEDBACK ALERT */}
      {feedback && (
        <div className="max-w-6xl mx-auto w-full px-6 pt-4">
          <div
            className={`p-4 rounded-md border text-xs font-semibold flex items-center justify-between ${
              feedback.type === 'success'
                ? 'badge-success'
                : feedback.type === 'error'
                ? 'badge-critical'
                : 'badge-info'
            }`}
          >
            <div className="flex items-center gap-2">
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              ) : (
                <AlertCircle className="w-4 h-4" />
              )}
              <span>{feedback.message}</span>
            </div>
            <button onClick={() => setFeedback(null)} className="text-gray-500 hover:text-gray-800">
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
            <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-xs space-y-6">
              <div className="flex items-center justify-between border-b border-gray-200 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <Sliders className="w-5 h-5 text-[#1D4ED8]" />
                    <span>Update Current Branch Operational Situation</span>
                  </h2>
                  <p className="text-xs text-gray-500">
                    {updateMode === 'quick'
                      ? 'Quick operational snapshot: Headcount, waiting queue, available staff, and top service lines'
                      : 'Detailed operational snapshot including arrivals, served, abandoned, and staff assignments'}
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-[11px] text-gray-500 block font-medium">Assigned Branch</span>
                  <span className="text-sm font-bold text-[#1D4ED8]">{branchName} Branch</span>
                </div>
              </div>

              {/* SECTION 1: HEADCOUNT & CUSTOMERS */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                  1. Branch Headcount & Customer Status
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* People in Branch */}
                  <div className="bg-gray-50 p-5 rounded-md border border-gray-200 space-y-3">
                    <span className="text-xs font-semibold text-gray-700 block">People Currently Inside</span>
                    <div className="flex items-center justify-between">
                      <button
                        onClick={() => setPeopleInBranch((v) => Math.max(0, v - 1))}
                        className="p-2 bg-white hover:bg-gray-100 border border-gray-300 text-gray-700 rounded-md transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <input
                        type="number"
                        value={peopleInBranch}
                        onChange={(e) => setPeopleInBranch(Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-20 text-center text-2xl font-bold font-mono bg-transparent text-emerald-700 focus:outline-none"
                      />
                      <button
                        onClick={() => setPeopleInBranch((v) => v + 1)}
                        className="p-2 bg-white hover:bg-gray-100 border border-gray-300 text-gray-700 rounded-md transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-[10px] text-gray-500 text-center">Includes waiting, served & companions</p>
                  </div>

                  {/* Customers Waiting */}
                  <div className="bg-gray-50 p-5 rounded-md border border-gray-200 space-y-3">
                    <span className="text-xs font-semibold text-gray-700 block">Customers Waiting</span>
                    <div className="flex items-center justify-between">
                      <button
                        onClick={() => setCustomersWaiting((v) => Math.max(0, v - 1))}
                        className="p-2 bg-white hover:bg-gray-100 border border-gray-300 text-gray-700 rounded-md transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <input
                        type="number"
                        value={customersWaiting}
                        onChange={(e) => setCustomersWaiting(Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-20 text-center text-2xl font-bold font-mono bg-transparent text-amber-700 focus:outline-none"
                      />
                      <button
                        onClick={() => setCustomersWaiting((v) => v + 1)}
                        className="p-2 bg-white hover:bg-gray-100 border border-gray-300 text-gray-700 rounded-md transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-[10px] text-gray-500 text-center">Unserved customers waiting in queue</p>
                  </div>

                  {/* Customers Being Served */}
                  <div className="bg-gray-50 p-5 rounded-md border border-gray-200 space-y-3">
                    <span className="text-xs font-semibold text-gray-700 block">Customers Being Served</span>
                    <div className="flex items-center justify-between">
                      <button
                        onClick={() => setCustomersBeingServed((v) => Math.max(0, v - 1))}
                        className="p-2 bg-white hover:bg-gray-100 border border-gray-300 text-gray-700 rounded-md transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <input
                        type="number"
                        value={customersBeingServed}
                        onChange={(e) => setCustomersBeingServed(Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-20 text-center text-2xl font-bold font-mono bg-transparent text-blue-700 focus:outline-none"
                      />
                      <button
                        onClick={() => setCustomersBeingServed((v) => v + 1)}
                        className="p-2 bg-white hover:bg-gray-100 border border-gray-300 text-gray-700 rounded-md transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-[10px] text-gray-500 text-center">Currently active at counters</p>
                  </div>
                </div>

                {/* Detailed 15-min flow metrics */}
                {updateMode === 'detailed' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                    <div className="bg-gray-50 p-4 rounded-md border border-gray-200 flex items-center justify-between">
                      <span className="text-xs text-gray-700 font-medium">Arrived (Last 15m)</span>
                      <input
                        type="number"
                        value={arrivals15m}
                        onChange={(e) => setArrivals15m(Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-16 text-right font-mono font-bold bg-white px-2 py-1 rounded border border-gray-300 text-gray-900"
                      />
                    </div>

                    <div className="bg-gray-50 p-4 rounded-md border border-gray-200 flex items-center justify-between">
                      <span className="text-xs text-gray-700 font-medium">Served (Last 15m)</span>
                      <input
                        type="number"
                        value={served15m}
                        onChange={(e) => setServed15m(Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-16 text-right font-mono font-bold bg-white px-2 py-1 rounded border border-gray-300 text-gray-900"
                      />
                    </div>

                    <div className="bg-gray-50 p-4 rounded-md border border-gray-200 flex items-center justify-between">
                      <span className="text-xs text-gray-700 font-medium">Left Without Service (15m)</span>
                      <input
                        type="number"
                        value={abandoned15m}
                        onChange={(e) => setAbandoned15m(Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-16 text-right font-mono font-bold bg-white px-2 py-1 rounded border border-gray-300 text-gray-900"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* SECTION 2: SERVICE QUEUE BREAKDOWN */}
              <div className="space-y-4 pt-4 border-t border-gray-200">
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                  2. Service-Wise Customer Queues
                </h3>

                <div className="bg-white rounded-md border border-gray-200 overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-gray-50 text-gray-600 font-semibold border-b border-gray-200">
                      <tr>
                        <th className="p-3">Service Category</th>
                        <th className="p-3 text-center">Customers Waiting</th>
                        <th className="p-3 text-center">Being Served</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 text-gray-800 font-medium">
                      {[
                        { key: 'cash_transactions', label: 'Cash Transactions & Teller', defaultMins: '6.5 min' },
                        { key: 'account_opening', label: 'New Account & Deposit Services', defaultMins: '26 min' },
                        { key: 'kyc_verification', label: 'KYC Verification & Records', defaultMins: '14 min' },
                        { key: 'loans_advisory', label: 'Loans, Mortgages & Credit', defaultMins: '35 min' },
                        { key: 'cards_issuance', label: 'Debit / Credit Card Services', defaultMins: '12 min' },
                        { key: 'other', label: 'Other General Services', defaultMins: '10 min' }
                      ].map((item) => (
                        <tr key={item.key} className="hover:bg-gray-50 transition-colors">
                          <td className="p-3 font-bold text-gray-900">
                            {item.label}
                            <span className="text-[10px] text-gray-500 font-normal block">Avg duration: {item.defaultMins}</span>
                          </td>
                          <td className="p-3 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleQueueCountChange(item.key, 'waiting', -1)}
                                className="p-1 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded text-gray-700"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-8 font-mono font-bold text-amber-700 text-sm">
                                {serviceQueues[item.key]?.waiting || 0}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleQueueCountChange(item.key, 'waiting', 1)}
                                className="p-1 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded text-gray-700"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                          <td className="p-3 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleQueueCountChange(item.key, 'being_served', -1)}
                                className="p-1 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded text-gray-700"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-8 font-mono font-bold text-blue-700 text-sm">
                                {serviceQueues[item.key]?.being_served || 0}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleQueueCountChange(item.key, 'being_served', 1)}
                                className="p-1 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded text-gray-700"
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

              {/* SECTION 3: STAFF SUMMARY */}
              <div className="space-y-4 pt-4 border-t border-gray-200">
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                  3. Current Staff Operational Summary
                </h3>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
                    <span className="text-xs text-gray-600 block font-medium">Available Staff</span>
                    <div className="flex items-center justify-between mt-1">
                      <button
                        onClick={() => setStaffAvailable((v) => Math.max(0, v - 1))}
                        className="p-1 bg-white hover:bg-gray-100 border border-gray-300 rounded text-gray-700"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-mono font-bold text-emerald-700 text-lg">{staffAvailable}</span>
                      <button
                        onClick={() => setStaffAvailable((v) => v + 1)}
                        className="p-1 bg-white hover:bg-gray-100 border border-gray-300 rounded text-gray-700"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
                    <span className="text-xs text-gray-600 block font-medium">Busy / Serving</span>
                    <div className="flex items-center justify-between mt-1">
                      <button
                        onClick={() => setStaffBusy((v) => Math.max(0, v - 1))}
                        className="p-1 bg-white hover:bg-gray-100 border border-gray-300 rounded text-gray-700"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-mono font-bold text-blue-700 text-lg">{staffBusy}</span>
                      <button
                        onClick={() => setStaffBusy((v) => v + 1)}
                        className="p-1 bg-white hover:bg-gray-100 border border-gray-300 rounded text-gray-700"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
                    <span className="text-xs text-gray-600 block font-medium">On Break</span>
                    <div className="flex items-center justify-between mt-1">
                      <button
                        onClick={() => setStaffBreak((v) => Math.max(0, v - 1))}
                        className="p-1 bg-white hover:bg-gray-100 border border-gray-300 rounded text-gray-700"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-mono font-bold text-amber-700 text-lg">{staffBreak}</span>
                      <button
                        onClick={() => setStaffBreak((v) => v + 1)}
                        className="p-1 bg-white hover:bg-gray-100 border border-gray-300 rounded text-gray-700"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
                    <span className="text-xs text-gray-600 block font-medium">Offline / Unavailable</span>
                    <div className="flex items-center justify-between mt-1">
                      <button
                        onClick={() => setStaffOffline((v) => Math.max(0, v - 1))}
                        className="p-1 bg-white hover:bg-gray-100 border border-gray-300 rounded text-gray-700"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-mono font-bold text-gray-600 text-lg">{staffOffline}</span>
                      <button
                        onClick={() => setStaffOffline((v) => v + 1)}
                        className="p-1 bg-white hover:bg-gray-100 border border-gray-300 rounded text-gray-700"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* OPERATIONAL NOTES */}
              <div className="space-y-2 pt-4 border-t border-gray-200">
                <label className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-[#1D4ED8]" />
                  <span>Operational Note (Optional for Command Center Context)</span>
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Heavy account opening traffic due to university admissions / 2 staff on training"
                  className="w-full bg-white border border-gray-300 rounded-md px-3.5 py-2 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#1D4ED8] focus:ring-1 focus:ring-[#1D4ED8]"
                />
              </div>

              {/* SUBMIT BUTTON */}
              <div className="pt-4 border-t border-gray-200 flex items-center justify-between">
                <div className="text-xs text-gray-500">
                  <span>Persistence file: </span>
                  <span className="font-mono text-gray-700 font-semibold">live_operations.json</span>
                </div>

                <button
                  type="button"
                  onClick={handleSubmitUpdate}
                  disabled={submitting}
                  className="py-2.5 px-6 bg-[#1D4ED8] hover:bg-[#1E3A8A] text-white font-semibold text-xs rounded-md shadow-xs flex items-center gap-2 transition-colors disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'Broadcasting Update...' : 'Submit Live Update'}</span>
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
            <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-xs space-y-6">
              <h2 className="text-base font-bold text-gray-900">CURRENT BRANCH OPERATIONAL SNAPSHOT — {branchName}</h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gray-50 p-6 rounded-md border border-gray-200 text-center space-y-2">
                  <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold">People Inside Branch</span>
                  <span className="text-3xl font-bold font-mono text-emerald-700 block">{peopleInBranch}</span>
                </div>

                <div className="bg-gray-50 p-6 rounded-md border border-gray-200 text-center space-y-2">
                  <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Customers Waiting</span>
                  <span className="text-3xl font-bold font-mono text-amber-700 block">{customersWaiting}</span>
                </div>

                <div className="bg-gray-50 p-6 rounded-md border border-gray-200 text-center space-y-2">
                  <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Customers Being Served</span>
                  <span className="text-3xl font-bold font-mono text-blue-700 block">{customersBeingServed}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div className="bg-gray-50 p-5 rounded-md border border-gray-200 space-y-3">
                  <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Staff Summary</h3>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between p-2 bg-white rounded border border-gray-200">
                      <span className="text-gray-600">Staff Available:</span>
                      <span className="font-bold text-emerald-700 font-mono">{staffAvailable}</span>
                    </div>
                    <div className="flex justify-between p-2 bg-white rounded border border-gray-200">
                      <span className="text-gray-600">Staff Busy:</span>
                      <span className="font-bold text-blue-700 font-mono">{staffBusy}</span>
                    </div>
                    <div className="flex justify-between p-2 bg-white rounded border border-gray-200">
                      <span className="text-gray-600">On Break:</span>
                      <span className="font-bold text-amber-700 font-mono">{staffBreak}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 p-5 rounded-md border border-gray-200 space-y-3">
                  <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Operational Notes</h3>
                  <p className="text-xs text-gray-700 italic bg-white p-3 rounded border border-gray-200">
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
            <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-xs space-y-4">
              <h2 className="text-base font-bold text-gray-900">SERVICE-WISE QUEUE WORKLOAD</h2>
              <div className="bg-white rounded-md border border-gray-200 overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 text-gray-600 font-semibold border-b border-gray-200">
                    <tr>
                      <th className="p-3">Service Category</th>
                      <th className="p-3 text-center">Waiting</th>
                      <th className="p-3 text-center">Being Served</th>
                      <th className="p-3 text-right">Est Duration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 text-gray-800">
                    {Object.entries(serviceQueues).map(([key, val]) => (
                      <tr key={key} className="hover:bg-gray-50">
                        <td className="p-3 font-bold uppercase">{key.replace('_', ' ')}</td>
                        <td className="p-3 text-center font-mono font-bold text-amber-700">{val.waiting}</td>
                        <td className="p-3 text-center font-mono font-bold text-blue-700">{val.being_served}</td>
                        <td className="p-3 text-right text-gray-500">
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
            <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-xs space-y-4">
              <div>
                <h2 className="text-base font-bold text-gray-900">BRANCH STAFF OPERATIONAL STATES</h2>
                <p className="text-xs text-gray-500">Update current shift status and counter assignments for branch personnel</p>
              </div>

              <div className="bg-white rounded-md border border-gray-200 overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 text-gray-600 font-semibold border-b border-gray-200">
                    <tr>
                      <th className="p-3">Staff ID & Name</th>
                      <th className="p-3">Role</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Current Assignment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 text-gray-800">
                    {staffList.map((st) => (
                      <tr key={st.staff_id} className="hover:bg-gray-50">
                        <td className="p-3">
                          <span className="font-bold text-gray-900 block">{st.name}</span>
                          <span className="text-[10px] font-mono text-gray-500">{st.staff_id}</span>
                        </td>
                        <td className="p-3 font-medium text-gray-600">{st.role}</td>
                        <td className="p-3">
                          <select
                            value={st.status}
                            onChange={(e) => handleStaffStatusChange(st.staff_id, e.target.value)}
                            className="bg-white border border-gray-300 rounded px-2.5 py-1 text-xs font-semibold text-gray-900 focus:outline-none"
                          >
                            <option value="AVAILABLE">AVAILABLE</option>
                            <option value="BUSY">BUSY</option>
                            <option value="BREAK">BREAK</option>
                            <option value="OFFLINE">OFFLINE</option>
                          </select>
                        </td>
                        <td className="p-3">
                          <select
                            value={st.current_assignment}
                            onChange={(e) => handleStaffAssignmentChange(st.staff_id, e.target.value)}
                            className="bg-white border border-gray-300 rounded px-2.5 py-1 text-xs text-gray-900 focus:outline-none"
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
            <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-xs space-y-4">
              <h2 className="text-base font-bold text-gray-900">OPERATIONAL UPDATE HISTORY — {branchName}</h2>

              {updateHistory.length === 0 ? (
                <div className="text-xs text-gray-500 text-center py-12">No operator updates submitted yet today.</div>
              ) : (
                <div className="bg-white rounded-md border border-gray-200 overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-gray-50 text-gray-600 font-semibold border-b border-gray-200">
                      <tr>
                        <th className="p-3">Timestamp</th>
                        <th className="p-3">Operator</th>
                        <th className="p-3 text-center">People Inside</th>
                        <th className="p-3 text-center">Waiting</th>
                        <th className="p-3 text-center">Staff Avail</th>
                        <th className="p-3">Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 text-gray-800">
                      {updateHistory.slice().reverse().map((h) => (
                        <tr key={h.update_id || h.timestamp} className="hover:bg-gray-50">
                          <td className="p-3 font-mono font-bold text-blue-700">{h.timestamp}</td>
                          <td className="p-3 font-mono text-gray-600">{h.operator_id}</td>
                          <td className="p-3 text-center font-bold text-gray-900">{h.people_in_branch}</td>
                          <td className="p-3 text-center font-bold text-amber-700">{h.customers_waiting}</td>
                          <td className="p-3 text-center font-bold text-emerald-700">{h.staff_available}</td>
                          <td className="p-3 text-gray-500 text-[11px] truncate max-w-xs">{h.notes || '—'}</td>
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
      <footer className="bg-white border-t border-gray-200 p-4 text-center text-xs text-gray-500">
        BranchFlow Live Operator Data Overlay • Baseline historical dataset remains 100% immutable.
      </footer>
    </div>
  );
}
