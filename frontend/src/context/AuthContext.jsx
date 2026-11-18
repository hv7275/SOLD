import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('trendfit_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('trendfit_access_token');
    if (token) {
      authService.getProfile()
        .then((userData) => {
          setUser(userData);
          localStorage.setItem('trendfit_user', JSON.stringify(userData));
        })
        .catch(() => {
          logout();
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const data = await authService.login(email, password);
    localStorage.setItem('trendfit_access_token', data.access);
    localStorage.setItem('trendfit_refresh_token', data.refresh);
    const profile = await authService.getProfile();
    setUser(profile);
    localStorage.setItem('trendfit_user', JSON.stringify(profile));
    return profile;
  };

  const loginWithFirebase = async (idToken) => {
    const data = await authService.firebaseLogin(idToken);
    localStorage.setItem('trendfit_access_token', data.tokens.access);
    localStorage.setItem('trendfit_refresh_token', data.tokens.refresh);
    setUser(data.user);
    localStorage.setItem('trendfit_user', JSON.stringify(data.user));
    return data.user;
  };

  const register = async (userData) => {
    const data = await authService.register(userData);
    localStorage.setItem('trendfit_access_token', data.tokens.access);
    localStorage.setItem('trendfit_refresh_token', data.tokens.refresh);
    setUser(data.user);
    localStorage.setItem('trendfit_user', JSON.stringify(data.user));
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('trendfit_access_token');
    localStorage.removeItem('trendfit_refresh_token');
    localStorage.removeItem('trendfit_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, loginWithFirebase, logout, isAuthenticated: !!user, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
