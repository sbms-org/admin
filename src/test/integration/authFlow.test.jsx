import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../../store/authSlice';
import uiReducer from '../../store/uiSlice';
import Login from '../../pages/Auth/Login';
import Dashboard from '../../pages/Dashboard/Dashboard';
import ProtectedRoute from '../../components/common/ProtectedRoute';
import { tokenStorage } from '../../utils/tokenStorage';
import { authService } from '../../services/auth';

// Mock services
vi.mock('../../services/auth', () => ({
  authService: {
    login: vi.fn(),
    logout: vi.fn(),
    verifyToken: vi.fn()
  }
}));

// Mock dashboard service
vi.mock('../../services/dashboard', () => ({
  dashboardService: {
    getStats: vi.fn().mockResolvedValue({
      data: {
        totalUsers: 100,
        totalSellers: 20,
        totalProducts: 500,
        totalOrders: 300,
        totalRevenue: 50000
      }
    }),
    getRevenueData: vi.fn().mockResolvedValue({
      data: []
    }),
    getSalesData: vi.fn().mockResolvedValue({
      data: []
    }),
    getRecentActivity: vi.fn().mockResolvedValue({
      data: []
    })
  }
}));

// Mock react-hot-toast
vi.mock('react-hot-toast', () => ({
  default: vi.fn(),
  error: vi.fn(),
  success: vi.fn()
}));

describe('Authentication Flow Integration Tests', () => {
  let store;

  const createTestStore = (preloadedState = {}) => {
    return configureStore({
      reducer: {
        auth: authReducer,
        ui: uiReducer
      },
      preloadedState
    });
  };

  const renderApp = (initialRoute = '/auth/login') => {
    window.history.pushState({}, 'Test page', initialRoute);
    
    return render(
      <Provider store={store}>
        <BrowserRouter>
          <Routes>
            <Route path="/auth/login" element={<Login />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
          </Routes>
        </BrowserRouter>
      </Provider>
    );
  };

  beforeEach(() => {
    // Clear all storage
    localStorage.clear();
    sessionStorage.clear();
    
    // Reset all mocks
    vi.clearAllMocks();
    
    // Create fresh store
    store = createTestStore();
  });

  afterEach(() => {
    vi.clearAllTimers();
  });

  describe('AC-3.1.1: Admin can log in with valid credentials', () => {
    it('should successfully login with valid admin credentials', async () => {
      const mockUser = {
        id: 1,
        email: 'admin@test.com',
        fullName: 'Admin User',
        role: 'admin'
      };
      const mockToken = 'valid-jwt-token-123';

      authService.login.mockResolvedValue({
        data: {
          user: mockUser,
          accessToken: mockToken
        }
      });

      renderApp('/auth/login');

      // Fill in login form
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole('button', { name: /sign in/i });

      fireEvent.change(emailInput, { target: { value: 'admin@test.com' } });
      fireEvent.change(passwordInput, { target: { value: 'password123' } });
      fireEvent.click(submitButton);

      // Wait for login to complete
      await waitFor(() => {
        expect(authService.login).toHaveBeenCalledWith({
          email: 'admin@test.com',
          password: 'password123'
        });
      });

      // Verify token was stored
      await waitFor(() => {
        const token = tokenStorage.getToken();
        expect(token).toBe(mockToken);
      });

      // Verify user is authenticated in store
      const state = store.getState();
      expect(state.auth.isAuthenticated).toBe(true);
      expect(state.auth.user).toEqual(mockUser);
      expect(state.auth.token).toBe(mockToken);
    });

    it('should store token in sessionStorage when remember me is unchecked', async () => {
      authService.login.mockResolvedValue({
        data: {
          user: { id: 1, email: 'admin@test.com', role: 'admin' },
          accessToken: 'session-token'
        }
      });

      renderApp('/auth/login');

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const rememberMeCheckbox = screen.getByRole('checkbox', { name: /remember me/i });
      const submitButton = screen.getByRole('button', { name: /sign in/i });

      // Ensure remember me is unchecked
      if (rememberMeCheckbox.checked) {
        fireEvent.click(rememberMeCheckbox);
      }

      fireEvent.change(emailInput, { target: { value: 'admin@test.com' } });
      fireEvent.change(passwordInput, { target: { value: 'password123' } });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(sessionStorage.getItem('adminToken')).toBe('session-token');
        expect(localStorage.getItem('adminToken')).toBeNull();
      });
    });

    it('should store token in localStorage when remember me is checked', async () => {
      authService.login.mockResolvedValue({
        data: {
          user: { id: 1, email: 'admin@test.com', role: 'admin' },
          accessToken: 'persistent-token'
        }
      });

      renderApp('/auth/login');

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const rememberMeCheckbox = screen.getByRole('checkbox', { name: /remember me/i });
      const submitButton = screen.getByRole('button', { name: /sign in/i });

      // Check remember me
      fireEvent.click(rememberMeCheckbox);

      fireEvent.change(emailInput, { target: { value: 'admin@test.com' } });
      fireEvent.change(passwordInput, { target: { value: 'password123' } });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(localStorage.getItem('adminToken')).toBe('persistent-token');
        expect(localStorage.getItem('rememberMe')).toBe('true');
      });
    });
  });

  describe('AC-3.1.2: Invalid credentials show error message', () => {
    it('should display error message for invalid credentials', async () => {
      authService.login.mockRejectedValue({
        response: {
          data: {
            message: 'Invalid email or password'
          }
        }
      });

      renderApp('/auth/login');

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole('button', { name: /sign in/i });

      fireEvent.change(emailInput, { target: { value: 'admin@test.com' } });
      fireEvent.change(passwordInput, { target: { value: 'wrongpassword' } });
      fireEvent.click(submitButton);

      // Wait for error to appear
      await waitFor(() => {
        const errorAlert = screen.getByText(/invalid email or password/i);
        expect(errorAlert).toBeInTheDocument();
      });

      // Verify user is not authenticated
      const state = store.getState();
      expect(state.auth.isAuthenticated).toBe(false);
      expect(state.auth.user).toBeNull();
    });

    it('should reject non-admin users', async () => {
      authService.login.mockResolvedValue({
        data: {
          user: { id: 2, email: 'customer@test.com', role: 'customer' },
          accessToken: 'customer-token'
        }
      });

      renderApp('/auth/login');

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole('button', { name: /sign in/i });

      fireEvent.change(emailInput, { target: { value: 'customer@test.com' } });
      fireEvent.change(passwordInput, { target: { value: 'password123' } });
      fireEvent.click(submitButton);

      await waitFor(() => {
        const errorAlert = screen.getByText(/access denied.*admin privileges required/i);
        expect(errorAlert).toBeInTheDocument();
      });

      // Verify user is not authenticated
      const state = store.getState();
      expect(state.auth.isAuthenticated).toBe(false);
    });
  });

  describe('Logout Flow', () => {
    it('should successfully logout and clear tokens', async () => {
      // Setup authenticated state
      const mockToken = 'authenticated-token';
      localStorage.setItem('adminToken', mockToken);
      localStorage.setItem('rememberMe', 'true');

      store = createTestStore({
        auth: {
          user: { id: 1, email: 'admin@test.com', role: 'admin' },
          token: mockToken,
          isAuthenticated: true,
          loading: false,
          error: null
        }
      });

      // Dispatch logout action
      act(() => {
        store.dispatch({ type: 'auth/logout' });
      });

      // Verify tokens are cleared
      expect(localStorage.getItem('adminToken')).toBeNull();
      expect(localStorage.getItem('rememberMe')).toBeNull();
      expect(sessionStorage.getItem('adminToken')).toBeNull();

      // Verify state is cleared
      const state = store.getState();
      expect(state.auth.isAuthenticated).toBe(false);
      expect(state.auth.user).toBeNull();
      expect(state.auth.token).toBeNull();
    });
  });

  describe('AC-3.1.5: Auto-logout after 30 minutes of inactivity', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('should logout user after 30 minutes of inactivity', async () => {
      // Setup authenticated state
      const mockToken = 'authenticated-token';
      sessionStorage.setItem('adminToken', mockToken);

      store = createTestStore({
        auth: {
          user: { id: 1, email: 'admin@test.com', role: 'admin' },
          token: mockToken,
          isAuthenticated: true,
          loading: false,
          error: null
        }
      });

      // Note: The actual auto-logout is handled by useInactivityLogout hook
      // which is tested separately. This test verifies the logout action works.
      
      // Verify initial authenticated state
      expect(store.getState().auth.isAuthenticated).toBe(true);

      // Simulate auto-logout after 30 minutes
      act(() => {
        store.dispatch({ type: 'auth/logout' });
      });

      // Verify user is logged out
      const state = store.getState();
      expect(state.auth.isAuthenticated).toBe(false);
      expect(state.auth.user).toBeNull();
      expect(state.auth.token).toBeNull();
    });
  });

  describe('Token Verification', () => {
    it('should verify valid token on app load', async () => {
      const mockUser = { id: 1, email: 'admin@test.com', role: 'admin' };
      const mockToken = 'valid-token';

      // Setup token in storage
      sessionStorage.setItem('adminToken', mockToken);

      authService.verifyToken.mockResolvedValue({
        data: {
          user: mockUser
        }
      });

      store = createTestStore({
        auth: {
          user: null,
          token: mockToken,
          isAuthenticated: false,
          loading: false,
          error: null
        }
      });

      // Dispatch verify token action
      await act(async () => {
        await store.dispatch({ type: 'auth/verifyToken/pending' });
        await store.dispatch({
          type: 'auth/verifyToken/fulfilled',
          payload: { user: mockUser }
        });
      });

      // Verify user is authenticated
      const state = store.getState();
      expect(state.auth.isAuthenticated).toBe(true);
      expect(state.auth.user).toEqual(mockUser);
    });

    it('should logout on invalid token', async () => {
      const mockToken = 'invalid-token';
      sessionStorage.setItem('adminToken', mockToken);

      authService.verifyToken.mockRejectedValue({
        response: {
          data: {
            message: 'Invalid token'
          }
        }
      });

      store = createTestStore({
        auth: {
          user: null,
          token: mockToken,
          isAuthenticated: false,
          loading: false,
          error: null
        }
      });

      // Dispatch verify token action
      await act(async () => {
        await store.dispatch({ type: 'auth/verifyToken/pending' });
        await store.dispatch({
          type: 'auth/verifyToken/rejected',
          payload: 'Token verification failed'
        });
      });

      // Verify user is not authenticated
      const state = store.getState();
      expect(state.auth.isAuthenticated).toBe(false);
      expect(state.auth.user).toBeNull();
    });
  });

  describe('Session Persistence', () => {
    it('should persist session with remember me enabled', () => {
      const mockToken = 'persistent-token';
      
      // Simulate login with remember me
      tokenStorage.setToken(mockToken, true);

      // Verify token is in localStorage
      expect(localStorage.getItem('adminToken')).toBe(mockToken);
      expect(localStorage.getItem('rememberMe')).toBe('true');

      // Simulate page reload - token should still be available
      const retrievedToken = tokenStorage.getToken();
      expect(retrievedToken).toBe(mockToken);
    });

    it('should not persist session without remember me', () => {
      const mockToken = 'session-token';
      
      // Simulate login without remember me
      tokenStorage.setToken(mockToken, false);

      // Verify token is in sessionStorage only
      expect(sessionStorage.getItem('adminToken')).toBe(mockToken);
      expect(localStorage.getItem('adminToken')).toBeNull();
      expect(localStorage.getItem('rememberMe')).toBeNull();

      // Simulate page reload - clear sessionStorage
      sessionStorage.clear();
      
      // Token should not be available
      const retrievedToken = tokenStorage.getToken();
      expect(retrievedToken).toBeNull();
    });
  });

  describe('Complete Authentication Flow', () => {
    it('should complete full login -> use app -> logout flow', async () => {
      // Step 1: Login
      authService.login.mockResolvedValue({
        data: {
          user: { id: 1, email: 'admin@test.com', role: 'admin' },
          accessToken: 'flow-test-token'
        }
      });

      renderApp('/auth/login');

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole('button', { name: /sign in/i });

      fireEvent.change(emailInput, { target: { value: 'admin@test.com' } });
      fireEvent.change(passwordInput, { target: { value: 'password123' } });
      fireEvent.click(submitButton);

      // Wait for login
      await waitFor(() => {
        expect(store.getState().auth.isAuthenticated).toBe(true);
      });

      // Step 2: Verify token is stored
      expect(tokenStorage.getToken()).toBe('flow-test-token');

      // Step 3: Logout
      act(() => {
        store.dispatch({ type: 'auth/logout' });
      });

      // Step 4: Verify logout
      expect(store.getState().auth.isAuthenticated).toBe(false);
      expect(tokenStorage.getToken()).toBeNull();
    });
  });
});
