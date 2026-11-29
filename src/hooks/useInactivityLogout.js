import { useEffect, useCallback, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/authSlice';
import toast from 'react-hot-toast';

/**
 * Custom hook for auto-logout on user inactivity
 * Logs out user after 30 minutes of inactivity
 */
export const useInactivityLogout = () => {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector(state => state.auth);
  const timeoutRef = useRef(null);
  const warningTimeoutRef = useRef(null);
  
  // Inactivity timeout: 30 minutes (in milliseconds)
  const INACTIVITY_TIMEOUT = 30 * 60 * 1000; // 30 minutes
  
  // Warning timeout: 28 minutes (show warning 2 minutes before logout)
  const WARNING_TIMEOUT = 28 * 60 * 1000; // 28 minutes

  /**
   * Show warning toast before auto-logout
   */
  const showWarning = useCallback(() => {
    toast('You will be logged out in 2 minutes due to inactivity', {
      icon: '⚠️',
      duration: 5000,
    });
  }, []);

  /**
   * Handle auto-logout
   */
  const handleAutoLogout = useCallback(() => {
    console.log('Auto-logout triggered due to inactivity');
    toast.error('You have been logged out due to inactivity');
    dispatch(logout());
  }, [dispatch]);

  /**
   * Reset inactivity timer
   */
  const resetTimer = useCallback(() => {
    // Clear existing timers
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    if (warningTimeoutRef.current) {
      clearTimeout(warningTimeoutRef.current);
    }

    // Only set timers if user is authenticated
    if (!isAuthenticated) {
      return;
    }

    // Set warning timer (2 minutes before logout)
    warningTimeoutRef.current = setTimeout(() => {
      showWarning();
    }, WARNING_TIMEOUT);

    // Set logout timer
    timeoutRef.current = setTimeout(() => {
      handleAutoLogout();
    }, INACTIVITY_TIMEOUT);
  }, [isAuthenticated, showWarning, handleAutoLogout]);

  /**
   * Setup event listeners for user activity
   */
  useEffect(() => {
    if (!isAuthenticated) {
      // Clear timers if not authenticated
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (warningTimeoutRef.current) {
        clearTimeout(warningTimeoutRef.current);
      }
      return;
    }

    // Events that indicate user activity
    const events = [
      'mousedown',
      'mousemove',
      'keypress',
      'scroll',
      'touchstart',
      'click',
    ];

    // Reset timer on any user activity
    events.forEach(event => {
      document.addEventListener(event, resetTimer);
    });

    // Initialize timer
    resetTimer();

    // Cleanup on unmount
    return () => {
      events.forEach(event => {
        document.removeEventListener(event, resetTimer);
      });
      
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (warningTimeoutRef.current) {
        clearTimeout(warningTimeoutRef.current);
      }
    };
  }, [isAuthenticated, resetTimer]);

  return {
    resetTimer,
  };
};

export default useInactivityLogout;
