import { useEffect, useCallback, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { tokenStorage } from '../utils/tokenStorage';
import { logout, verifyToken } from '../store/authSlice';

/**
 * Custom hook for managing authentication tokens
 * Handles token expiry checking and automatic logout
 */
export const useTokenManager = () => {
  const dispatch = useDispatch();
  const { isAuthenticated, token } = useSelector(state => state.auth);
  const checkIntervalRef = useRef(null);

  /**
   * Check if token is expired and logout if necessary
   */
  const checkTokenExpiry = useCallback(() => {
    if (!isAuthenticated || !token) {
      return;
    }

    if (tokenStorage.isTokenExpired()) {
      console.log('Token expired, logging out...');
      dispatch(logout());
    }
  }, [isAuthenticated, token, dispatch]);

  /**
   * Setup periodic token expiry check
   */
  useEffect(() => {
    if (!isAuthenticated || !token) {
      // Clear interval if not authenticated
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current);
        checkIntervalRef.current = null;
      }
      return;
    }

    // Check immediately
    checkTokenExpiry();

    // Setup interval to check every minute
    checkIntervalRef.current = setInterval(() => {
      checkTokenExpiry();
    }, 60000); // Check every 60 seconds

    // Cleanup on unmount
    return () => {
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current);
      }
    };
  }, [isAuthenticated, token, checkTokenExpiry]);

  /**
   * Get time remaining until token expires
   */
  const getTimeUntilExpiry = useCallback(() => {
    return tokenStorage.getTimeUntilExpiry();
  }, []);

  /**
   * Check if token is about to expire (within 5 minutes)
   */
  const isTokenExpiringSoon = useCallback(() => {
    const timeRemaining = getTimeUntilExpiry();
    return timeRemaining > 0 && timeRemaining < 5 * 60 * 1000; // 5 minutes
  }, [getTimeUntilExpiry]);

  /**
   * Manually verify token with backend
   */
  const verifyCurrentToken = useCallback(async () => {
    if (!isAuthenticated || !token) {
      return false;
    }

    try {
      await dispatch(verifyToken()).unwrap();
      return true;
    } catch (error) {
      console.error('Token verification failed:', error);
      return false;
    }
  }, [isAuthenticated, token, dispatch]);

  return {
    checkTokenExpiry,
    getTimeUntilExpiry,
    isTokenExpiringSoon,
    verifyCurrentToken,
    isTokenExpired: tokenStorage.isTokenExpired()
  };
};

export default useTokenManager;
