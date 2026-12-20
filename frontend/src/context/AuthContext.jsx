import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedProfile = localStorage.getItem('foody_user_profile');
      if (savedProfile) {
        return JSON.parse(savedProfile);
      }
      const savedName = localStorage.getItem('userName');
      const savedEmail = localStorage.getItem('userEmail');
      const savedId = localStorage.getItem('userId');
      if (savedName) {
        return { id: savedId || '', name: savedName, email: savedEmail || '' };
      }
    } catch {
      // ignore storage errors
    }
    return null;
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authNotification, setAuthNotification] = useState(null);

  // Hydrate latest user profile from backend if JWT token exists
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    api.getMe()
      .then((res) => {
        if (res?.data) {
          localStorage.setItem('foody_user_profile', JSON.stringify(res.data));
          localStorage.setItem('userName', res.data.name || '');
          localStorage.setItem('userEmail', res.data.email || '');
          if (res.data.id) localStorage.setItem('userId', res.data.id);
          setUser(res.data);
        }
      })
      .catch(() => {
        // Keep existing local state if offline
      });
  }, []);

  const showAuthToast = (msg) => {
    setAuthNotification(msg);
    setTimeout(() => setAuthNotification(null), 2500);
  };

  const login = (userOrName, email = '', token = '') => {
    const userObj = typeof userOrName === 'object' && userOrName !== null
      ? userOrName
      : { name: userOrName, email };

    localStorage.setItem('userName', userObj.name || '');
    if (userObj.email) localStorage.setItem('userEmail', userObj.email);
    if (userObj.id) localStorage.setItem('userId', userObj.id);
    localStorage.setItem('foody_user_profile', JSON.stringify(userObj));
    if (token) localStorage.setItem('token', token);

    setUser(userObj);
    showAuthToast(`Welcome back, ${userObj.name}!`);
  };

  const updateUserLocal = (updatedUser) => {
    if (!updatedUser) return;
    localStorage.setItem('foody_user_profile', JSON.stringify(updatedUser));
    if (updatedUser.name) localStorage.setItem('userName', updatedUser.name);
    if (updatedUser.email) localStorage.setItem('userEmail', updatedUser.email);
    setUser(updatedUser);
  };

  const logout = () => {
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userId');
    localStorage.removeItem('foody_user_profile');
    localStorage.removeItem('token');
    setUser(null);
    showAuthToast('Logged out successfully');
  };

  const openAuthModal = () => setIsAuthModalOpen(true);
  const closeAuthModal = () => setIsAuthModalOpen(false);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthModalOpen,
        openAuthModal,
        closeAuthModal,
        login,
        updateUserLocal,
        logout,
        authNotification,
        showAuthToast
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
