import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiClient } from '../api/client';

const AuthContext = createContext();

const DEMO_OPERATORS = {
  'KUK-OP-001': { branch_id: 'BR005', branch_name: 'Kukatpally', password: 'branchflow123' },
  'BAN-OP-001': { branch_id: 'BR002', branch_name: 'Banjara Hills', password: 'branchflow123' },
  'HIT-OP-001': { branch_id: 'BR003', branch_name: 'Hitech City', password: 'branchflow123' },
  'HYD-OP-001': { branch_id: 'BR001', branch_name: 'Hyderabad Central', password: 'branchflow123' },
  'SEC-OP-001': { branch_id: 'BR004', branch_name: 'Secunderabad Main', password: 'branchflow123' },
};

export function AuthProvider({ children }) {
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => {
    return localStorage.getItem('branchflow_admin_auth') === 'true';
  });

  const [operatorInfo, setOperatorInfo] = useState(() => {
    const saved = localStorage.getItem('branchflow_operator_info');
    return saved ? JSON.parse(saved) : null;
  });

  const isOperatorAuthenticated = !!operatorInfo;

  const loginAdmin = (email, password) => {
    if (email === 'manager@branchflow.demo' && password === 'branchflow123') {
      localStorage.setItem('branchflow_admin_auth', 'true');
      setIsAdminAuthenticated(true);
      return { success: true };
    }
    return { success: false, error: 'Invalid credentials. Use manager@branchflow.demo / branchflow123' };
  };

  const logoutAdmin = () => {
    localStorage.removeItem('branchflow_admin_auth');
    setIsAdminAuthenticated(false);
  };

  const loginOperator = async (operatorId, password) => {
    try {
      const res = await apiClient.operatorLogin(operatorId, password);
      const info = {
        operator_id: res.operator_id,
        branch_id: res.branch_id,
        branch_name: res.branch_name,
        role: res.role || 'BRANCH_OPERATOR'
      };
      localStorage.setItem('branchflow_operator_info', JSON.stringify(info));
      setOperatorInfo(info);
      return { success: true, info };
    } catch (err) {
      // Fallback for offline/demo if API fails
      if (DEMO_OPERATORS[operatorId] && DEMO_OPERATORS[operatorId].password === password) {
        const op = DEMO_OPERATORS[operatorId];
        const info = {
          operator_id: operatorId,
          branch_id: op.branch_id,
          branch_name: op.branch_name,
          role: 'BRANCH_OPERATOR'
        };
        localStorage.setItem('branchflow_operator_info', JSON.stringify(info));
        setOperatorInfo(info);
        return { success: true, info };
      }
      return {
        success: false,
        error: err.response?.data?.detail || 'Invalid operator credentials. Use KUK-OP-001 / branchflow123'
      };
    }
  };

  const logoutOperator = () => {
    localStorage.removeItem('branchflow_operator_info');
    setOperatorInfo(null);
  };

  return (
    <AuthContext.Provider
      value={{
        isAdminAuthenticated,
        loginAdmin,
        logoutAdmin,
        isOperatorAuthenticated,
        operatorInfo,
        loginOperator,
        logoutOperator
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
