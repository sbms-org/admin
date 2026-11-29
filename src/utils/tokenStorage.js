/**
 * Token Storage Utility
 * Handles secure storage and retrieval of authentication tokens
 */

const TOKEN_KEY = 'adminToken';
const REFRESH_TOKEN_KEY = 'adminRefreshToken';
const REMEMBER_ME_KEY = 'rememberMe';
const TOKEN_EXPIRY_KEY = 'tokenExpiry';

/**
 * Storage manager - uses localStorage or sessionStorage based on remember me preference
 */
class TokenStorage {
  /**
   * Get the appropriate storage based on remember me preference
   */
  getStorage() {
    const rememberMe = localStorage.getItem(REMEMBER_ME_KEY) === 'true';
    return rememberMe ? localStorage : sessionStorage;
  }

  /**
   * Store access token
   * @param {string} token - JWT access token
   * @param {boolean} rememberMe - Whether to persist token across sessions
   */
  setToken(token, rememberMe = false) {
    if (!token) {
      console.warn('Attempted to store empty token');
      return;
    }

    // Store remember me preference in localStorage (always persistent)
    if (rememberMe) {
      localStorage.setItem(REMEMBER_ME_KEY, 'true');
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(REMEMBER_ME_KEY);
      sessionStorage.setItem(TOKEN_KEY, token);
    }

    // Calculate and store token expiry (assuming JWT with exp claim)
    try {
      const payload = this.decodeToken(token);
      if (payload && payload.exp) {
        const expiryTime = payload.exp * 1000; // Convert to milliseconds
        this.getStorage().setItem(TOKEN_EXPIRY_KEY, expiryTime.toString());
      }
    } catch (error) {
      console.error('Error decoding token:', error);
    }
  }

  /**
   * Get access token
   * @returns {string|null} - JWT access token or null
   */
  getToken() {
    // Check localStorage first (for remember me)
    const localToken = localStorage.getItem(TOKEN_KEY);
    if (localToken) {
      return localToken;
    }

    // Check sessionStorage
    const sessionToken = sessionStorage.getItem(TOKEN_KEY);
    return sessionToken;
  }

  /**
   * Store refresh token
   * @param {string} refreshToken - JWT refresh token
   */
  setRefreshToken(refreshToken) {
    if (!refreshToken) {
      console.warn('Attempted to store empty refresh token');
      return;
    }

    const storage = this.getStorage();
    storage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  }

  /**
   * Get refresh token
   * @returns {string|null} - JWT refresh token or null
   */
  getRefreshToken() {
    // Check localStorage first
    const localRefreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
    if (localRefreshToken) {
      return localRefreshToken;
    }

    // Check sessionStorage
    const sessionRefreshToken = sessionStorage.getItem(REFRESH_TOKEN_KEY);
    return sessionRefreshToken;
  }

  /**
   * Remove all tokens and clear authentication data
   */
  clearTokens() {
    // Clear from both storages to be safe
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(TOKEN_EXPIRY_KEY);
    localStorage.removeItem(REMEMBER_ME_KEY);
    
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(REFRESH_TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_EXPIRY_KEY);
  }

  /**
   * Check if token exists
   * @returns {boolean}
   */
  hasToken() {
    return !!this.getToken();
  }

  /**
   * Check if token is expired
   * @returns {boolean}
   */
  isTokenExpired() {
    const token = this.getToken();
    if (!token) {
      return true;
    }

    try {
      const payload = this.decodeToken(token);
      if (!payload || !payload.exp) {
        return false; // Can't determine expiry, assume valid
      }

      const currentTime = Date.now();
      const expiryTime = payload.exp * 1000; // Convert to milliseconds
      
      // Add 60 second buffer to refresh before actual expiry
      return currentTime >= (expiryTime - 60000);
    } catch (error) {
      console.error('Error checking token expiry:', error);
      return true; // Assume expired on error
    }
  }

  /**
   * Get token expiry time
   * @returns {number|null} - Expiry timestamp in milliseconds or null
   */
  getTokenExpiry() {
    const storage = this.getStorage();
    const expiry = storage.getItem(TOKEN_EXPIRY_KEY);
    return expiry ? parseInt(expiry, 10) : null;
  }

  /**
   * Get time until token expires
   * @returns {number} - Milliseconds until expiry, or 0 if expired
   */
  getTimeUntilExpiry() {
    const expiry = this.getTokenExpiry();
    if (!expiry) {
      return 0;
    }

    const timeRemaining = expiry - Date.now();
    return Math.max(0, timeRemaining);
  }

  /**
   * Decode JWT token (without verification)
   * @param {string} token - JWT token
   * @returns {object|null} - Decoded payload or null
   */
  decodeToken(token) {
    if (!token) {
      return null;
    }

    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        throw new Error('Invalid token format');
      }

      const payload = parts[1];
      const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
      return JSON.parse(decoded);
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  }

  /**
   * Get user data from token
   * @returns {object|null} - User data from token payload or null
   */
  getUserFromToken() {
    const token = this.getToken();
    if (!token) {
      return null;
    }

    const payload = this.decodeToken(token);
    return payload || null;
  }

  /**
   * Check if remember me is enabled
   * @returns {boolean}
   */
  isRememberMeEnabled() {
    return localStorage.getItem(REMEMBER_ME_KEY) === 'true';
  }
}

// Export singleton instance
export const tokenStorage = new TokenStorage();

// Export individual functions for convenience
export const setToken = (token, rememberMe) => tokenStorage.setToken(token, rememberMe);
export const getToken = () => tokenStorage.getToken();
export const setRefreshToken = (refreshToken) => tokenStorage.setRefreshToken(refreshToken);
export const getRefreshToken = () => tokenStorage.getRefreshToken();
export const clearTokens = () => tokenStorage.clearTokens();
export const hasToken = () => tokenStorage.hasToken();
export const isTokenExpired = () => tokenStorage.isTokenExpired();
export const getTokenExpiry = () => tokenStorage.getTokenExpiry();
export const getTimeUntilExpiry = () => tokenStorage.getTimeUntilExpiry();
export const decodeToken = (token) => tokenStorage.decodeToken(token);
export const getUserFromToken = () => tokenStorage.getUserFromToken();
export const isRememberMeEnabled = () => tokenStorage.isRememberMeEnabled();

export default tokenStorage;
