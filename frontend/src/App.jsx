import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import CommandCenter from './components/CommandCenter';
import SurgeAlertModal from './components/SurgeAlertModal';
import CustomerAssistant from './components/CustomerAssistant';
import WhatIfSimulator from './components/WhatIfSimulator';
import DecisionLog from './components/DecisionLog';
import GovernancePanel from './components/GovernancePanel';
import BranchNetwork from './components/BranchNetwork';

import { apiClient } from './api/client';
import { BranchWebSocketSubscriber } from './api/websocket';

export default function App() {
  const [activeTab, setActiveTab] = useState('command_center');
  const [selectedBranch, setSelectedBranch] = useState('BR001');
  const [branches, setBranches] = useState([]);
  const [liveState, setLiveState] = useState(null);
  const [forecastData, setForecastData] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [surgeEvent, setSurgeEvent] = useState(null);
  const [showSurgeModal, setShowSurgeModal] = useState(false);
  const [wsStatus, setWsStatus] = useState({ connected: false, mode: 'Initializing' });
  const [isSimRunning, setIsSimRunning] = useState(true);

  // Load initial branch network list
  useEffect(() => {
    fetchInitialBranches();
  }, []);

  // Connect WebSocket subscriber when selected branch changes
  useEffect(() => {
    const subscriber = new BranchWebSocketSubscriber(
      selectedBranch,
      (data) => {
        setLiveState(data);
        if (data.surge_detected && data.pressure_score >= 80) {
          setShowSurgeModal(true);
        }
      },
      (status) => setWsStatus(status)
    );

    subscriber.connect();
    fetchBranchDetails(selectedBranch);

    return () => {
      subscriber.disconnect();
    };
  }, [selectedBranch]);

  const fetchInitialBranches = async () => {
    try {
      const data = await apiClient.getBranches();
      setBranches(data);
    } catch (err) {
      console.error('Failed to load branches:', err);
    }
  };

  const fetchBranchDetails = async (bId) => {
    try {
      const [overview, forecast, recs] = await Promise.all([
        apiClient.getBranchOverview(bId),
        apiClient.getBranchForecast(bId),
        apiClient.getRecommendations(bId)
      ]);
      setLiveState(overview);
      setForecastData(forecast);
      setRecommendations(recs);
    } catch (err) {
      console.error('Error fetching branch details:', err);
    }
  };

  // Hero Trigger Surge
  const handleTriggerSurge = async () => {
    try {
      const surge = await apiClient.simulateSurge(selectedBranch);
      setSurgeEvent(surge);
      setShowSurgeModal(true);
      fetchBranchDetails(selectedBranch);
    } catch (err) {
      console.error('Failed to trigger surge:', err);
    }
  };

  // Reset Demo
  const handleResetDemo = async () => {
    try {
      await apiClient.resetDemo();
      setShowSurgeModal(false);
      setSurgeEvent(null);
      fetchBranchDetails(selectedBranch);
    } catch (err) {
      console.error('Failed to reset demo:', err);
    }
  };

  // Toggle Simulation Play/Pause
  const handleToggleSim = async () => {
    try {
      if (isSimRunning) {
        await apiClient.stopSimulation();
        setIsSimRunning(false);
      } else {
        await apiClient.startSimulation();
        setIsSimRunning(true);
      }
    } catch (err) {
      console.error('Failed to toggle simulation:', err);
    }
  };

  // Action Simulation
  const handleSimulateAction = async (staffId, targetService) => {
    try {
      return await apiClient.simulateAction(selectedBranch, staffId, targetService);
    } catch (err) {
      console.error('Failed to simulate action:', err);
      return null;
    }
  };

  // Apply Action
  const handleApplyAction = async (staffId, targetService) => {
    try {
      await apiClient.simulateAction(selectedBranch, staffId, targetService);
      setShowSurgeModal(false);
      fetchBranchDetails(selectedBranch);
    } catch (err) {
      console.error('Failed to apply action:', err);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100 font-sans">
      {/* Navigation Sidebar */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky Header */}
        <Header
          branches={branches}
          selectedBranch={selectedBranch}
          setSelectedBranch={setSelectedBranch}
          liveState={liveState}
          wsStatus={wsStatus}
          onTriggerSurge={handleTriggerSurge}
          onResetDemo={handleResetDemo}
          onToggleSim={handleToggleSim}
          isSimRunning={isSimRunning}
        />

        {/* View Content */}
        <main className="flex-1 p-6 overflow-y-auto">
          {activeTab === 'command_center' && (
            <CommandCenter
              liveState={liveState}
              forecastData={forecastData}
              recommendations={recommendations}
              onSimulateAction={handleSimulateAction}
              onApplyAction={handleApplyAction}
            />
          )}

          {activeTab === 'surge_detection' && (
            <div className="space-y-6">
              <CommandCenter
                liveState={liveState}
                forecastData={forecastData}
                recommendations={recommendations}
                onSimulateAction={handleSimulateAction}
                onApplyAction={handleApplyAction}
              />
            </div>
          )}

          {activeTab === 'customer_assistant' && <CustomerAssistant />}

          {activeTab === 'what_if' && <WhatIfSimulator liveState={liveState} />}

          {activeTab === 'decision_log' && <DecisionLog branchId={selectedBranch} />}

          {activeTab === 'branch_network' && (
            <BranchNetwork
              branches={branches}
              selectedBranch={selectedBranch}
              onSelectBranch={setSelectedBranch}
            />
          )}

          {activeTab === 'governance' && <GovernancePanel />}
        </main>
      </div>

      {/* Real-time Hero Surge Alert Modal */}
      {showSurgeModal && (
        <SurgeAlertModal
          surgeData={
            surgeEvent || {
              surge_detected: true,
              deviation_percent: 80.0,
              queue_before: 8,
              queue_after: 27,
              pressure_before: 48.0,
              pressure_after: 91.0,
              wait_before: 6.8,
              wait_after: 24.8,
              root_cause_breakdown: {
                'Account Services': 0.43,
                'KYC Update': 0.29,
                'Cash Transactions': 0.18,
                'Loans & Advisory': 0.10
              }
            }
          }
          onApplyAction={handleApplyAction}
          onClose={() => setShowSurgeModal(false)}
        />
      )}
    </div>
  );
}
