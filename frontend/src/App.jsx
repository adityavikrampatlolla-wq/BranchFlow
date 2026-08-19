import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import LandingGateway from './pages/LandingGateway';
import AdminLogin from './pages/AdminLogin';
import OperatorLogin from './pages/OperatorLogin';
import OperatorPortal from './pages/OperatorPortal';

// Customer Portal Components
import CustomerLayout from './components/customer/CustomerLayout';
import CustomerHome from './components/customer/CustomerHome';
import CustomerServices from './components/customer/CustomerServices';
import CustomerAssistant from './components/CustomerAssistant';
import CustomerAccountOpening from './components/customer/CustomerAccountOpening';
import CustomerBranchFinder from './components/customer/CustomerBranchFinder';

// Admin Portal Components
import AdminLayout from './components/admin/AdminLayout';
import CommandCenter from './components/CommandCenter';
import SurgeAlertModal from './components/SurgeAlertModal';
import WhatIfSimulator from './components/WhatIfSimulator';
import DecisionLog from './components/DecisionLog';
import GovernancePanel from './components/GovernancePanel';
import BranchNetwork from './components/BranchNetwork';

import { apiClient } from './api/client';
import { BranchWebSocketSubscriber } from './api/websocket';

const DEFAULT_BRANCHES = [
  { branch_id: 'BR001', branch_name: 'Hyderabad Central', city: 'Hyderabad', area: 'Abids', latitude: 17.39, longitude: 78.4744, total_staff: 10, total_counters: 6 },
  { branch_id: 'BR002', branch_name: 'Banjara Hills', city: 'Hyderabad', area: 'Banjara Hills', latitude: 17.4156, longitude: 78.4347, total_staff: 8, total_counters: 5 },
  { branch_id: 'BR003', branch_name: 'Hitech City', city: 'Hyderabad', area: 'Hitech City', latitude: 17.4435, longitude: 78.3772, total_staff: 9, total_counters: 5 },
  { branch_id: 'BR004', branch_name: 'Secunderabad Main', city: 'Hyderabad', area: 'Secunderabad', latitude: 17.4399, longitude: 78.4983, total_staff: 8, total_counters: 5 },
  { branch_id: 'BR005', branch_name: 'Kukatpally', city: 'Hyderabad', area: 'Kukatpally', latitude: 17.4849, longitude: 78.401, total_staff: 7, total_counters: 4 }
];

function MainApp() {
  const { isAdminAuthenticated, logoutAdmin, isOperatorAuthenticated, logoutOperator } = useAuth();

  // Portal routing state: 'gateway' | 'admin_login' | 'operator_login' | 'customer' | 'admin' | 'operator'
  const [portalMode, setPortalMode] = useState(() => {
    const saved = localStorage.getItem('branchflow_portal_mode');
    return saved || 'gateway';
  });

  // Customer sub-tab: 'home' | 'services' | 'branch_finder' | 'account_opening' | 'assistant'
  const [customerTab, setCustomerTab] = useState('home');
  const [initialAssistantQuery, setInitialAssistantQuery] = useState('');

  // Admin sub-tab: 'command_center' | 'surge_detection' | 'what_if' | 'decision_log' | 'branch_network' | 'governance'
  const [adminTab, setAdminTab] = useState('command_center');
  const [selectedBranch, setSelectedBranch] = useState('BR001');

  // Admin State
  const [branches, setBranches] = useState(DEFAULT_BRANCHES);
  const [liveState, setLiveState] = useState(null);
  const [forecastData, setForecastData] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [surgeEvent, setSurgeEvent] = useState(null);
  const [showSurgeModal, setShowSurgeModal] = useState(false);
  const [wsStatus, setWsStatus] = useState({ connected: false, mode: 'Initializing' });
  const [isSimRunning, setIsSimRunning] = useState(true);

  useEffect(() => {
    fetchInitialBranches();
  }, []);

  useEffect(() => {
    localStorage.setItem('branchflow_portal_mode', portalMode);
  }, [portalMode]);

  // Connect WebSocket subscriber when in admin portal
  useEffect(() => {
    if (portalMode !== 'admin') return;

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
  }, [selectedBranch, portalMode]);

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
      const [overview, forecast, recs, branchList] = await Promise.all([
        apiClient.getBranchOverview(bId),
        apiClient.getBranchForecast(bId),
        apiClient.getRecommendations(bId),
        apiClient.getBranches()
      ]);
      setLiveState(overview);
      setForecastData(forecast);
      setRecommendations(recs);
      setBranches(branchList);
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

  const handleSimulateAction = async (staffId, targetService) => {
    try {
      return await apiClient.simulateAction(selectedBranch, staffId, targetService);
    } catch (err) {
      console.error('Failed to simulate action:', err);
      return null;
    }
  };

  const handleApplyAction = async (staffId, targetService) => {
    try {
      await apiClient.simulateAction(selectedBranch, staffId, targetService);
      setShowSurgeModal(false);
      fetchBranchDetails(selectedBranch);
    } catch (err) {
      console.error('Failed to apply action:', err);
    }
  };

  const handleNavigateAssistantWithQuery = (query) => {
    setInitialAssistantQuery(query);
    setCustomerTab('assistant');
  };

  // RENDER PORTALS
  if (portalMode === 'gateway') {
    return (
      <LandingGateway
        onSelectRole={(role) => {
          if (role === 'customer') {
            setPortalMode('customer');
          } else if (role === 'operator') {
            setPortalMode(isOperatorAuthenticated ? 'operator' : 'operator_login');
          } else {
            setPortalMode(isAdminAuthenticated ? 'admin' : 'admin_login');
          }
        }}
      />
    );
  }

  if (portalMode === 'admin_login') {
    return (
      <AdminLogin
        onSuccessLogin={() => setPortalMode('admin')}
        onBackToLanding={() => setPortalMode('gateway')}
      />
    );
  }

  if (portalMode === 'operator_login') {
    return (
      <OperatorLogin
        onSuccessLogin={() => setPortalMode('operator')}
        onBackToLanding={() => setPortalMode('gateway')}
      />
    );
  }

  // BRANCH OPERATOR PORTAL (Protected)
  if (portalMode === 'operator') {
    if (!isOperatorAuthenticated) {
      setPortalMode('operator_login');
      return null;
    }
    return (
      <OperatorPortal
        onLogout={() => {
          logoutOperator();
          setPortalMode('gateway');
        }}
      />
    );
  }

  // CUSTOMER PORTAL
  if (portalMode === 'customer') {
    return (
      <CustomerLayout
        activeTab={customerTab}
        setActiveTab={setCustomerTab}
        onNavigateAdmin={() => setPortalMode(isAdminAuthenticated ? 'admin' : 'admin_login')}
      >
        {customerTab === 'home' && (
          <CustomerHome
            onNavigateAssistant={handleNavigateAssistantWithQuery}
            onNavigateAccountOpening={() => setCustomerTab('account_opening')}
            onNavigateBranches={() => setCustomerTab('branch_finder')}
          />
        )}

        {customerTab === 'services' && (
          <CustomerServices
            onSelectService={(srvName) => handleNavigateAssistantWithQuery(`I need help with ${srvName}`)}
          />
        )}

        {customerTab === 'branch_finder' && <CustomerBranchFinder />}

        {customerTab === 'account_opening' && (
          <CustomerAccountOpening
            onNavigateAssistant={handleNavigateAssistantWithQuery}
            onNavigateBranches={() => setCustomerTab('branch_finder')}
          />
        )}

        {customerTab === 'assistant' && (
          <CustomerAssistant initialQuery={initialAssistantQuery} />
        )}
      </CustomerLayout>
    );
  }

  // ADMIN BRANCH PORTAL (Protected)
  if (portalMode === 'admin') {
    if (!isAdminAuthenticated) {
      setPortalMode('admin_login');
      return null;
    }

    return (
      <AdminLayout
        activeTab={adminTab}
        setActiveTab={setAdminTab}
        branches={branches}
        selectedBranch={selectedBranch}
        setSelectedBranch={setSelectedBranch}
        liveState={liveState}
        wsStatus={wsStatus}
        onTriggerSurge={handleTriggerSurge}
        onResetDemo={handleResetDemo}
        onToggleSim={handleToggleSim}
        isSimRunning={isSimRunning}
        onLogoutAdmin={() => {
          logoutAdmin();
          setPortalMode('gateway');
        }}
      >
        {adminTab === 'command_center' && (
          <CommandCenter
            liveState={liveState}
            forecastData={forecastData}
            recommendations={recommendations}
            onSimulateAction={handleSimulateAction}
            onApplyAction={handleApplyAction}
          />
        )}

        {adminTab === 'surge_detection' && (
          <CommandCenter
            liveState={liveState}
            forecastData={forecastData}
            recommendations={recommendations}
            onSimulateAction={handleSimulateAction}
            onApplyAction={handleApplyAction}
          />
        )}

        {adminTab === 'customer_assistant' && <CustomerAssistant />}

        {adminTab === 'what_if' && <WhatIfSimulator liveState={liveState} />}

        {adminTab === 'decision_log' && <DecisionLog branchId={selectedBranch} />}

        {adminTab === 'branch_network' && (
          <BranchNetwork
            branches={branches}
            selectedBranch={selectedBranch}
            onSelectBranch={setSelectedBranch}
          />
        )}

        {adminTab === 'governance' && <GovernancePanel />}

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
      </AdminLayout>
    );
  }

  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
