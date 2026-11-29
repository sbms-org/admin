import { renderHook, act, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useAuth } from './useAuth';
import authReducer from '../store/authSlice';
import { authService } from '../services/auth';
import { tokenStorage } from '../utils/tokenStorage';

// Mock services
vi.mock('../services/auth');
vi.mock('../utils/tokenStorage');

describe('useAuth Hook', () => {
  let store;
  
  const createWrapper = () => {
    store = configureStore({
      reducer: {
        auth: authReducer
      },
      preloadedState: {
        auth: {
          user: null,
          token: null,
          isAuthenticated: false,
          loading: false,
          error: null
        }
      }
    });
    
    return ({ children }) => <Provider store={store}>{children}</Provider>;
  };
  
  beforeEach(() => {
    vi.clearAllMocks();
    tokenStorage.getUserFromToken = vi.fn().mockReturnValue(null);
    tokenStorage.getToken = vi.fn().mockReturnValue(null);
    tokenStorage.hasToken = vi.fn().mockReturnValue(false);
    tokenStorage.isTokenExpired = vi.fn().mockReturnValue(false);
    tokenStorage.setToken = vi.fn();
    tokenStorage.setRefreshToken = vi.fn();
    tokenStorage.clearTokens = vi.fn();
  });
  
  describe('Initial State', () => {
    it('should return initial auth state', () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useAuth(), { wrapper });
      
      expect(result.current.user).toBeNull();
      expect(result.current.token).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBeNull();
    });
  });
  
  describe('login', () => {
    it('should successfully login with valid credentials', async () => {
      const mockUser = { id: 1, email: 'admin@test.com', role: 'admin' };
      const mockToken = 'mock-access-token';
      
      authService.login = vi.fn().mockResolvedValue({
        data: {
          user: mockUser,
          accessToken: mockToken
        }
      });
      
      const wrapper = createWrapper();
      const { result } = renderHook(() => useAuth(), { wrapper });
      
      await act(async () => {
        await result.current.login({ email: 'admin@test.com', password: 'password' });
      });
      
      await waitFor(() => {
        expect(result.current.isAuthenticated).toBe(true);
        expect(result.current.user).toEqual(mockUser);
        expect(result.current.token).toBe(mockToken);
      });
      
      expect(tokenStorage.setToken).toHaveBeenCalledWith(mockToken, false);
    });
    
    it('should handle login failure', async () => {
      authService.login = vi.fn().mockRejectedValue({
        response: {
          data: {
            message: 'Invalid credentials'
          }
        }
      });
      
      const wrapper = createWrapper();
      const { result } = renderHook(() => useAuth(), { wrapper });
      
      await act(async () => {
        try {
          await result.current.login({ email: 'admin@test.com', password: 'wrong' });
        } catch (error) {
          expect(error).toBe('Invalid credentials');
        }
      });
      
      await waitFor(() => {
        expect(result.current.error).toBe('Invalid credentials');
      });
    });
    
    it('should handle rememberMe option during login', async () => {
      const mockUser = { id: 1, email: 'admin@test.com', role: 'admin' };
      const mockToken = 'mock-access-token';
      
      authService.login = vi.fn().mockResolvedValue({
        data: {
          user: mockUser,
          accessToken: mockToken
        }
      });
      
      const wrapper = createWrapper();
      const { result } = renderHook(() => useAuth(), { wrapper });
      
      await act(async () => {
        await result.current.login(
          { email: 'admin@test.com', password: 'password' },
          true // rememberMe = true
        );
      });
      
      await waitFor(() => {
        expect(result.current.isAuthenticated).toBe(true);
      });
      
      expect(tokenStorage.setToken).toHaveBeenCalledWith(mockToken, true);
    });
  });
  
  describe('logout', () => {
    it('should successfully logout user', () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useAuth(), { wrapper });
      
      act(() => {
        result.current.logout();
      });
      
      expect(result.current.user).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
      expect(tokenStorage.clearTokens).toHaveBeenCalled();
    });
  });
  
  describe('verifyToken', () => {
    it('should successfully verify valid token', async () => {
      const mockUser = { id: 1, email: 'admin@test.com', role: 'admin' };
      
      authService.verifyToken = vi.fn().mockResolvedValue({
        data: {
          user: mockUser
        }
      });
      
      const wrapper = createWrapper();
      const { result } = renderHook(() => useAuth(), { wrapper });
      
      await act(async () => {
        await result.current.verifyToken();
      });
      
      expect(authService.verifyToken).toHaveBeenCalled();
    });
    
    it('should handle token verification failure', async () => {
      authService.verifyToken = vi.fn().mockRejectedValue({
        response: {
          data: {
            message: 'Invalid token'
          }
        }
      });
      
      const wrapper = createWrapper();
      const { result } = renderHook(() => useAuth(), { wrapper });
      
      await act(async () => {
        try {
          await result.current.verifyToken();
        } catch (error) {
          expect(error).toBe('Token verification failed');
        }
      });
    });
  });
  
  describe('clearError', () => {
    it('should clear authentication error', async () => {
      // First, create an error state
      authService.login = vi.fn().mockRejectedValue({
        response: {
          data: {
            message: 'Invalid credentials'
          }
        }
      });
      
      const wrapper = createWrapper();
      const { result } = renderHook(() => useAuth(), { wrapper });
      
      // Trigger an error
      await act(async () => {
        try {
          await result.current.login({ email: 'admin@test.com', password: 'wrong' });
        } catch (error) {
          // Expected error
        }
      });
      
      await waitFor(() => {
        expect(result.current.error).toBe('Invalid credentials');
      });
      
      // Clear the error
      act(() => {
        result.current.clearError();
      });
      
      expect(result.current.error).toBeNull();
    });
  });
  
  describe('Hook Return Values', () => {
    it('should expose all required properties and methods', () => {
      const wrapper = createWrapper();
      const { result } = renderHook(() => useAuth(), { wrapper });
      
      expect(result.current).toHaveProperty('user');
      expect(result.current).toHaveProperty('token');
      expect(result.current).toHaveProperty('isAuthenticated');
      expect(result.current).toHaveProperty('loading');
      expect(result.current).toHaveProperty('error');
      expect(result.current).toHaveProperty('login');
      expect(result.current).toHaveProperty('logout');
      expect(result.current).toHaveProperty('verifyToken');
      expect(result.current).toHaveProperty('clearError');
      
      expect(typeof result.current.login).toBe('function');
      expect(typeof result.current.logout).toBe('function');
      expect(typeof result.current.verifyToken).toBe('function');
      expect(typeof result.current.clearError).toBe('function');
    });
  });
});
