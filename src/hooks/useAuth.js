import { useSelector, useDispatch } from 'react-redux';
import { login as loginAction, logout as logoutAction, verifyToken, clearError } from '../store/authSlice';

/**
 * Custom hook for authentication
 * Wraps auth state and actions from Redux
 * Provides login, logout, and auth status
 */
export const useAuth = () => {
  const dispatch = useDispatch();
  const auth = useSelector(state => state.auth);
  
  /**
   * Handle user login
   * @param {Object} credentials - User credentials (email, password)
   * @param {boolean} rememberMe - Whether to persist the session
   * @returns {Promise} - Resolves with user data or rejects with error
   */
  const handleLogin = async (credentials, rememberMe = false) => {
    return dispatch(loginAction({ credentials, rememberMe })).unwrap();
  };
  
  /**
   * Handle user logout
   * Clears auth state and removes tokens
   */
  const handleLogout = () => {
    dispatch(logoutAction());
  };
  
  /**
   * Verify the current token
   * @returns {Promise} - Resolves if token is valid, rejects otherwise
   */
  const handleVerifyToken = async () => {
    return dispatch(verifyToken()).unwrap();
  };
  
  /**
   * Clear any authentication errors
   */
  const handleClearError = () => {
    dispatch(clearError());
  };
  
  return {
    // Auth state
    user: auth.user,
    token: auth.token,
    isAuthenticated: auth.isAuthenticated,
    loading: auth.loading,
    error: auth.error,
    
    // Auth actions
    login: handleLogin,
    logout: handleLogout,
    verifyToken: handleVerifyToken,
    clearError: handleClearError
  };
};
