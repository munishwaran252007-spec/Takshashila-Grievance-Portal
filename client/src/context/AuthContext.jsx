import { createContext, useContext, useEffect, useState } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const getDashboardPathByRole = (role) => {
  switch (role) {
    case 'Student':
      return '/student/dashboard';
    case 'HOD':
      return '/hod/dashboard';
    case 'Dean / Admin':
      return '/admin/dashboard';
    default:
      return '/login';
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyStoredSession = async () => {
      const token = localStorage.getItem('tu_portal_token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const { data } = await authAPI.getMe();
        setUser(data.user);
      } catch {
        localStorage.removeItem('tu_portal_token');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    verifyStoredSession();
  }, []);

  const login = async (userId, password) => {
    const { data } = await authAPI.login({ userId, password });
    localStorage.setItem('tu_portal_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('tu_portal_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
};
