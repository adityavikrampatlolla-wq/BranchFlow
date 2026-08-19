import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => {
    return localStorage.getItem('branchflow_admin_auth') === 'true';
  });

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

  return (
    <AuthContext.Provider value={{ isAdminAuthenticated, loginAdmin, logoutAdmin }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
