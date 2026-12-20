import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export const AuthModal = () => {
  const { isAuthModalOpen, closeAuthModal, login } = useAuth();

  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });
  const [popupMsg, setPopupMsg] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  if (!isAuthModalOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const showPopup = (msg) => {
    setPopupMsg(msg);
    setTimeout(() => {
      setPopupMsg(null);
      closeAuthModal();
    }, 1500);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { name, email, password } = formData;

    if (mode === 'signup' && !name.trim()) {
      alert('Please fill your name!');
      return;
    }

    if (!email.trim() || !password.trim()) {
      alert('Please fill all fields!');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      alert('Please enter a valid email address!');
      return;
    }

    if (password.length < 4) {
      alert('Password must be at least 4 characters long');
      return;
    }

    try {
      setSubmitting(true);
      if (mode === 'signup') {
        const res = await api.signup(name.trim(), email.trim(), password);
        const userObj = res?.data?.user || { name: name.trim(), email: email.trim() };
        const token = res?.data?.token || '';
        login(userObj, email.trim(), token);
        showPopup('Your account is created!');
      } else {
        const res = await api.signin(email.trim(), password);
        const userObj = res?.data?.user || { name: name || email.split('@')[0], email: email.trim() };
        const token = res?.data?.token || '';
        login(userObj, email.trim(), token);
        showPopup(`Welcome back, ${userObj.name}!`);
      }
    } catch (err) {
      // Only fall back to offline demo login when backend is unreachable (Failed to fetch)
      const isNetworkFailure = err?.message === 'Failed to fetch' || err?.name === 'TypeError';
      if (isNetworkFailure) {
        const fallbackName = mode === 'signup' ? name.trim() : (name || email.split('@')[0]);
        login({ name: fallbackName, email: email.trim() }, email.trim(), '');
        showPopup(mode === 'signup' ? 'Account created (offline mode)!' : `Welcome back, ${fallbackName}!`);
      } else {
        alert(err.message || 'Authentication failed');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={(e) => e.target.classList.contains('modal-backdrop') && closeAuthModal()}>
      <div className="auth-modal-card">
        {/* Close Button */}
        <button
          type="button"
          className="auth-close-btn"
          onClick={closeAuthModal}
          aria-label="Close"
        >
          &times;
        </button>

        {/* Top Boy Image Banner */}
        <div className="auth-top">
          <img src="/images/boy1.png" alt="Foody Character" />
        </div>

        {/* Form Inputs & Submit */}
        <form onSubmit={handleSubmit} className="auth-bottom">
          {mode === 'signup' && (
            <input
              type="text"
              name="name"
              placeholder="Name"
              value={formData.name}
              onChange={handleChange}
              autoComplete="name"
            />
          )}

          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            autoComplete="email"
            required
          />

          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            autoComplete="current-password"
            required
          />

          <div className="auth-action-row">
            <span>{mode === 'signin' ? 'Sign In' : 'Sign Up'}</span>
            <button type="submit" className="auth-arrow-btn" aria-label="Submit" disabled={submitting}>
              {submitting ? '...' : '➜'}
            </button>
          </div>

          <div
            className="auth-toggle-link"
            onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
          >
            {mode === 'signin'
              ? "Don't have an account? Sign Up"
              : 'Already have an account? Sign In'}
          </div>
        </form>

        {/* Popup Notification */}
        {popupMsg && (
          <div className="popup popup-show">
            {popupMsg}
          </div>
        )}
      </div>
    </div>
  );
};
