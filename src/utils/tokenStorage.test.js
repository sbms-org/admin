import { describe, it, expect, beforeEach, vi } from 'vitest';
import { tokenStorage } from './tokenStorage';

describe('TokenStorage', () => {
  beforeEach(() => {
    // Clear all storage before each test
    localStorage.clear();
    sessionStorage.clear();
  });

  describe('setToken and getToken', () => {
    it('should store token in sessionStorage when rememberMe is false', () => {
      const token = 'test-token-123';
      tokenStorage.setToken(token, false);
      
      expect(sessionStorage.getItem('adminToken')).toBe(token);
      expect(localStorage.getItem('adminToken')).toBeNull();
      expect(tokenStorage.getToken()).toBe(token);
    });

    it('should store token in localStorage when rememberMe is true', () => {
      const token = 'test-token-456';
      tokenStorage.setToken(token, true);
      
      expect(localStorage.getItem('adminToken')).toBe(token);
      expect(localStorage.getItem('rememberMe')).toBe('true');
      expect(tokenStorage.getToken()).toBe(token);
    });

    it('should not store empty token', () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      
      tokenStorage.setToken('', false);
      
      expect(sessionStorage.getItem('adminToken')).toBeNull();
      expect(consoleSpy).toHaveBeenCalledWith('Attempted to store empty token');
      
      consoleSpy.mockRestore();
    });

    it('should retrieve token from localStorage first if present', () => {
      localStorage.setItem('adminToken', 'local-token');
      sessionStorage.setItem('adminToken', 'session-token');
      
      expect(tokenStorage.getToken()).toBe('local-token');
    });

    it('should retrieve token from sessionStorage if not in localStorage', () => {
      sessionStorage.setItem('adminToken', 'session-token');
      
      expect(tokenStorage.getToken()).toBe('session-token');
    });
  });

  describe('setRefreshToken and getRefreshToken', () => {
    it('should store and retrieve refresh token', () => {
      const refreshToken = 'refresh-token-123';
      tokenStorage.setRefreshToken(refreshToken);
      
      expect(tokenStorage.getRefreshToken()).toBe(refreshToken);
    });

    it('should not store empty refresh token', () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      
      tokenStorage.setRefreshToken('');
      
      expect(tokenStorage.getRefreshToken()).toBeNull();
      expect(consoleSpy).toHaveBeenCalledWith('Attempted to store empty refresh token');
      
      consoleSpy.mockRestore();
    });
  });

  describe('clearTokens', () => {
    it('should clear all tokens from both storages', () => {
      localStorage.setItem('adminToken', 'token1');
      localStorage.setItem('adminRefreshToken', 'refresh1');
      localStorage.setItem('rememberMe', 'true');
      sessionStorage.setItem('adminToken', 'token2');
      
      tokenStorage.clearTokens();
      
      expect(localStorage.getItem('adminToken')).toBeNull();
      expect(localStorage.getItem('adminRefreshToken')).toBeNull();
      expect(localStorage.getItem('rememberMe')).toBeNull();
      expect(sessionStorage.getItem('adminToken')).toBeNull();
    });
  });

  describe('hasToken', () => {
    it('should return true when token exists', () => {
      tokenStorage.setToken('test-token', false);
      expect(tokenStorage.hasToken()).toBe(true);
    });

    it('should return false when no token exists', () => {
      expect(tokenStorage.hasToken()).toBe(false);
    });
  });

  describe('decodeToken', () => {
    it('should decode valid JWT token', () => {
      // Create a simple JWT-like token (header.payload.signature)
      const payload = { userId: 123, role: 'admin', exp: Math.floor(Date.now() / 1000) + 3600 };
      const encodedPayload = btoa(JSON.stringify(payload));
      const token = `header.${encodedPayload}.signature`;
      
      const decoded = tokenStorage.decodeToken(token);
      
      expect(decoded).toEqual(payload);
    });

    it('should return null for invalid token', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      
      const decoded = tokenStorage.decodeToken('invalid-token');
      
      expect(decoded).toBeNull();
      
      consoleSpy.mockRestore();
    });

    it('should return null for empty token', () => {
      const decoded = tokenStorage.decodeToken('');
      expect(decoded).toBeNull();
    });
  });

  describe('isTokenExpired', () => {
    it('should return true when no token exists', () => {
      expect(tokenStorage.isTokenExpired()).toBe(true);
    });

    it('should return true when token is expired', () => {
      // Create expired token (exp in the past)
      const payload = { userId: 123, exp: Math.floor(Date.now() / 1000) - 3600 };
      const encodedPayload = btoa(JSON.stringify(payload));
      const token = `header.${encodedPayload}.signature`;
      
      tokenStorage.setToken(token, false);
      
      expect(tokenStorage.isTokenExpired()).toBe(true);
    });

    it('should return false when token is valid', () => {
      // Create valid token (exp in the future)
      const payload = { userId: 123, exp: Math.floor(Date.now() / 1000) + 3600 };
      const encodedPayload = btoa(JSON.stringify(payload));
      const token = `header.${encodedPayload}.signature`;
      
      tokenStorage.setToken(token, false);
      
      expect(tokenStorage.isTokenExpired()).toBe(false);
    });

    it('should return false when token has no exp claim', () => {
      // Create token without exp
      const payload = { userId: 123, role: 'admin' };
      const encodedPayload = btoa(JSON.stringify(payload));
      const token = `header.${encodedPayload}.signature`;
      
      tokenStorage.setToken(token, false);
      
      expect(tokenStorage.isTokenExpired()).toBe(false);
    });
  });

  describe('getUserFromToken', () => {
    it('should extract user data from token', () => {
      const payload = { userId: 123, role: 'admin', email: 'admin@test.com' };
      const encodedPayload = btoa(JSON.stringify(payload));
      const token = `header.${encodedPayload}.signature`;
      
      tokenStorage.setToken(token, false);
      
      const user = tokenStorage.getUserFromToken();
      expect(user).toEqual(payload);
    });

    it('should return null when no token exists', () => {
      const user = tokenStorage.getUserFromToken();
      expect(user).toBeNull();
    });
  });

  describe('isRememberMeEnabled', () => {
    it('should return true when remember me is enabled', () => {
      localStorage.setItem('rememberMe', 'true');
      expect(tokenStorage.isRememberMeEnabled()).toBe(true);
    });

    it('should return false when remember me is not enabled', () => {
      expect(tokenStorage.isRememberMeEnabled()).toBe(false);
    });
  });

  describe('getTimeUntilExpiry', () => {
    it('should return time remaining until expiry', () => {
      const futureTime = Date.now() + 3600000; // 1 hour from now
      const payload = { userId: 123, exp: Math.floor(futureTime / 1000) };
      const encodedPayload = btoa(JSON.stringify(payload));
      const token = `header.${encodedPayload}.signature`;
      
      tokenStorage.setToken(token, false);
      
      const timeRemaining = tokenStorage.getTimeUntilExpiry();
      expect(timeRemaining).toBeGreaterThan(0);
      expect(timeRemaining).toBeLessThanOrEqual(3600000);
    });

    it('should return 0 when token is expired', () => {
      const pastTime = Date.now() - 3600000; // 1 hour ago
      const payload = { userId: 123, exp: Math.floor(pastTime / 1000) };
      const encodedPayload = btoa(JSON.stringify(payload));
      const token = `header.${encodedPayload}.signature`;
      
      tokenStorage.setToken(token, false);
      
      const timeRemaining = tokenStorage.getTimeUntilExpiry();
      expect(timeRemaining).toBe(0);
    });
  });
});
