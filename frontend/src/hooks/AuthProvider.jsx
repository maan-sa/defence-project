import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/auth';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }
    setLoading(false);
  }, []);

  const login = async (credentials) => {
    const data = await authService.login(credentials);
    setUser({
      userId: data.userId,
      username: data.username,
      role: data.role
    });
    return data;
  };

  const loginWithBiometrics = async (username) => {
    const getHardwareProfile = () => `${navigator.platform} - ${navigator.userAgent.split(') ')[0].split(' (')[1] || 'Unknown Terminal'}`;
    const { cryptoUtils } = await import('../crypto/cryptoUtils');
    const terminalKeys = await cryptoUtils.getOrCreateTerminalKey();
    
    const data = await authService.loginWithBiometrics(username, {
        deviceName: getHardwareProfile(),
        devicePublicKey: terminalKeys.publicKey
    });
    setUser({
      userId: data.userId,
      username: data.username,
      role: data.role
    });
    return data;
  };

  const register = async (userData) => {
    const data = await authService.register(userData);
    setUser({
      userId: data.userId,
      username: data.username,
      role: data.role
    });
    return data;
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const value = {
    user,
    login,
    loginWithBiometrics,
    register,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuthHook = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth Hook must be used within an AuthProvider');
  }
  return context;
};
