import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

export const apiClient = {
  // Customer-Safe APIs
  getCustomerBranches: async (lat = 17.4100, lon = 78.4500) => {
    const res = await axios.get(`${API_BASE_URL}/customer/branches?lat=${lat}&lon=${lon}`);
    return res.data;
  },

  getCustomerServices: async () => {
    const res = await axios.get(`${API_BASE_URL}/customer/services`);
    return res.data;
  },

  getAccountOpeningTypes: async () => {
    const res = await axios.get(`${API_BASE_URL}/customer/account-types`);
    return res.data;
  },

  processCustomerIntent: async (query) => {
    const res = await axios.post(`${API_BASE_URL}/customer/intent`, { query });
    return res.data;
  },

  // Admin Operational APIs
  getBranches: async () => {
    const res = await axios.get(`${API_BASE_URL}/branches`);
    return res.data;
  },

  getBranchOverview: async (branchId = 'BR001') => {
    const res = await axios.get(`${API_BASE_URL}/branch/${branchId}/overview`);
    return res.data;
  },

  getServiceLoad: async (branchId = 'BR001') => {
    const res = await axios.get(`${API_BASE_URL}/branch/${branchId}/service-load`);
    return res.data;
  },

  getBranchForecast: async (branchId = 'BR001') => {
    const res = await axios.get(`${API_BASE_URL}/branch/${branchId}/forecast`);
    return res.data;
  },

  getBranchStaff: async (branchId = 'BR001') => {
    const res = await axios.get(`${API_BASE_URL}/branch/${branchId}/staff`);
    return res.data;
  },

  getBranchServices: async (branchId = 'BR001') => {
    const res = await axios.get(`${API_BASE_URL}/branch/${branchId}/services`);
    return res.data;
  },

  getRecommendations: async (branchId = 'BR001') => {
    const res = await axios.get(`${API_BASE_URL}/branch/${branchId}/recommendations`);
    return res.data;
  },

  getDecisionLog: async (branchId = 'BR001') => {
    const res = await axios.get(`${API_BASE_URL}/branch/${branchId}/decision-log`);
    return res.data;
  },

  getAIHealth: async (branchId = 'BR001') => {
    const res = await axios.get(`${API_BASE_URL}/branch/${branchId}/ai-health`);
    return res.data;
  },

  simulateSurge: async (branchId = 'BR001') => {
    const res = await axios.post(`${API_BASE_URL}/simulate/surge?branch_id=${branchId}`);
    return res.data;
  },

  simulateAction: async (branchId, staffId, targetService) => {
    const res = await axios.post(`${API_BASE_URL}/simulate/action`, {
      branch_id: branchId,
      staff_id: staffId,
      target_service: targetService
    });
    return res.data;
  },

  simulateWhatIf: async (params) => {
    const res = await axios.post(`${API_BASE_URL}/simulate/what-if`, params);
    return res.data;
  },

  resetDemo: async () => {
    const res = await axios.post(`${API_BASE_URL}/demo/reset`);
    return res.data;
  },

  startSimulation: async () => {
    const res = await axios.post(`${API_BASE_URL}/demo/start`);
    return res.data;
  },

  stopSimulation: async () => {
    const res = await axios.post(`${API_BASE_URL}/demo/stop`);
    return res.data;
  },

  // Branch Operator APIs
  operatorLogin: async (operatorId, password) => {
    const res = await axios.post(`${API_BASE_URL}/operator/login`, {
      operator_id: operatorId,
      password: password
    });
    return res.data;
  },

  getOperatorLiveState: async (branchId) => {
    const res = await axios.get(`${API_BASE_URL}/operator/live-state?branch_id=${branchId}`);
    return res.data;
  },

  submitOperatorUpdate: async (payload) => {
    const res = await axios.post(`${API_BASE_URL}/operator/live-update`, payload);
    return res.data;
  },

  getOperatorHistory: async (branchId) => {
    const res = await axios.get(`${API_BASE_URL}/operator/update-history?branch_id=${branchId}`);
    return res.data;
  },

  clearLiveOverride: async (branchId) => {
    const res = await axios.post(`${API_BASE_URL}/operator/clear-live-override?branch_id=${branchId}`);
    return res.data;
  }
};
