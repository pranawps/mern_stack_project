import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('ems_token'));
  const [admin, setAdmin] = useState(() => {
    const stored = localStorage.getItem('ems_admin');
    return stored ? JSON.parse(stored) : null;
  });

  useEffect(() => {
    if (token) {
      localStorage.setItem('ems_token', token);
    } else {
      localStorage.removeItem('ems_token');
    }
  }, [token]);

  useEffect(() => {
    if (admin) {
      localStorage.setItem('ems_admin', JSON.stringify(admin));
    } else {
      localStorage.removeItem('ems_admin');
    }
  }, [admin]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    setToken(data.token);
    setAdmin(data.admin);
  };

  const logout = () => {
    setToken(null);
    setAdmin(null);
  };

  const role = admin?.role || null;

  const value = useMemo(
    () => ({
      token,
      admin,
      role,
      isAuthenticated: Boolean(token),
      isBoss: role === 'Boss',
      isManager: role === 'Manager',
      isEmployeeAdmin: role === 'EmployeeAdmin',
      login,
      logout,
    }),
    [token, admin, role]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
