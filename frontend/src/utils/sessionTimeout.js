import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

const DEFAULT_TIMEOUT_MINUTES = 15;

export const useSessionTimeout = (timeoutMinutes = DEFAULT_TIMEOUT_MINUTES) => {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let timeoutId;

    const resetTimeout = () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (isAuthenticated) {
        timeoutId = setTimeout(() => {
          toast.error('Session expirée pour inactivité');
          logout('SESSION_TIMEOUT');
          navigate('/login', { replace: true });
        }, timeoutMinutes * 60 * 1000);
      }
    };

    const events = ['mousemove', 'mousedown', 'keypress', 'keydown', 'click', 'scroll', 'touchstart'];
    events.forEach((event) => document.addEventListener(event, resetTimeout));
    resetTimeout();

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      events.forEach((event) => document.removeEventListener(event, resetTimeout));
    };
  }, [isAuthenticated, logout, navigate, timeoutMinutes]);
};
