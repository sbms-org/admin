import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import Login from './Login';
import authReducer from '../../store/authSlice';
import { tokenStorage } from '../../utils/tokenStorage';

// Mock the auth service
vi.mock('../../services/auth', () => ({
  authService: {
    login: vi.fn()
  }
}));

// Mock react-router-dom navigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate
  };
});

describe('Login Component - Remember Me Functionality', () => {
  let store;

  beforeEach(() => {
    // Clear all storage before each test
    localStorage.clear();
    sessionStorage.clear();
    
    // Reset mocks
    mockNavigate.mockClear();
    
    // Create a fresh store for each test
    store = configureStore({
      reducer: {
        auth: authReducer
      }
    });
  });

  const renderLogin = () => {
    return render(
      <Provider store={store}>
        <BrowserRouter>
          <Login />
        </BrowserRouter>
      </Provider>
    );
  };

  describe('Remember Me Checkbox', () => {
    it('should render remember me checkbox', () => {
      renderLogin();
      
      const checkbox = screen.getByRole('checkbox', { name: /remember me/i });
      expect(checkbox).toBeDefined();
    });

    it('should be unchecked by default when no previous session', () => {
      renderLogin();
      
      const checkbox = screen.getByRole('checkbox', { name: /remember me/i });
      expect(checkbox.checked).toBe(false);
    });

    it('should be checked if remember me was previously enabled', () => {
      // Simulate previous session with remember me
      localStorage.setItem('rememberMe', 'true');
      
      renderLogin();
      
      const checkbox = screen.getByRole('checkbox', { name: /remember me/i });
      expect(checkbox.checked).toBe(true);
    });

    it('should toggle when clicked', () => {
      renderLogin();
      
      const checkbox = screen.getByRole('checkbox', { name: /remember me/i });
      
      // Initially unchecked
      expect(checkbox.checked).toBe(false);
      
      // Click to check
      fireEvent.click(checkbox);
      expect(checkbox.checked).toBe(true);
      
      // Click to uncheck
      fireEvent.click(checkbox);
      expect(checkbox.checked).toBe(false);
    });
  });

  describe('Token Storage with Remember Me', () => {
    it('should store token in sessionStorage when remember me is unchecked', async () => {
      const { authService } = await import('../../services/auth');
      
      // Mock successful login
      authService.login.mockResolvedValue({
        data: {
          user: { id: 1, email: 'admin@test.com', role: 'admin' },
          accessToken: 'test-token-123'
        }
      });

      renderLogin();
      
      // Fill in credentials
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole('button', { name: /sign in/i });
      
      fireEvent.change(emailInput, { target: { value: 'admin@test.com' } });
      fireEvent.change(passwordInput, { target: { value: 'password123' } });
      
      // Ensure remember me is unchecked
      const checkbox = screen.getByRole('checkbox', { name: /remember me/i });
      if (checkbox.checked) {
        fireEvent.click(checkbox);
      }
      
      // Submit form
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(sessionStorage.getItem('adminToken')).toBe('test-token-123');
        expect(localStorage.getItem('adminToken')).toBeNull();
        expect(localStorage.getItem('rememberMe')).toBeNull();
      });
    });

    it('should store token in localStorage when remember me is checked', async () => {
      const { authService } = await import('../../services/auth');
      
      // Mock successful login
      authService.login.mockResolvedValue({
        data: {
          user: { id: 1, email: 'admin@test.com', role: 'admin' },
          accessToken: 'test-token-456'
        }
      });

      renderLogin();
      
      // Fill in credentials
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const checkbox = screen.getByRole('checkbox', { name: /remember me/i });
      const submitButton = screen.getByRole('button', { name: /sign in/i });
      
      fireEvent.change(emailInput, { target: { value: 'admin@test.com' } });
      fireEvent.change(passwordInput, { target: { value: 'password123' } });
      
      // Check remember me
      fireEvent.click(checkbox);
      
      // Submit form
      fireEvent.click(submitButton);
      
      await waitFor(() => {
        expect(localStorage.getItem('adminToken')).toBe('test-token-456');
        expect(localStorage.getItem('rememberMe')).toBe('true');
        expect(sessionStorage.getItem('adminToken')).toBeNull();
      });
    });
  });

  describe('Remember Me Persistence', () => {
    it('should persist remember me preference across component remounts', () => {
      // First render with remember me enabled
      localStorage.setItem('rememberMe', 'true');
      
      const { unmount } = renderLogin();
      
      let checkbox = screen.getByRole('checkbox', { name: /remember me/i });
      expect(checkbox.checked).toBe(true);
      
      // Unmount and remount
      unmount();
      renderLogin();
      
      checkbox = screen.getByRole('checkbox', { name: /remember me/i });
      expect(checkbox.checked).toBe(true);
    });

    it('should not persist remember me when it was disabled', () => {
      // First render without remember me
      const { unmount } = renderLogin();
      
      let checkbox = screen.getByRole('checkbox', { name: /remember me/i });
      expect(checkbox.checked).toBe(false);
      
      // Unmount and remount
      unmount();
      renderLogin();
      
      checkbox = screen.getByRole('checkbox', { name: /remember me/i });
      expect(checkbox.checked).toBe(false);
    });
  });

  describe('Form Validation', () => {
    it('should disable remember me checkbox while submitting', async () => {
      const { authService } = await import('../../services/auth');
      
      // Mock slow login
      authService.login.mockImplementation(() => 
        new Promise(resolve => setTimeout(() => resolve({
          data: {
            user: { id: 1, email: 'admin@test.com', role: 'admin' },
            accessToken: 'test-token'
          }
        }), 100))
      );

      renderLogin();
      
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const checkbox = screen.getByRole('checkbox', { name: /remember me/i });
      const submitButton = screen.getByRole('button', { name: /sign in/i });
      
      fireEvent.change(emailInput, { target: { value: 'admin@test.com' } });
      fireEvent.change(passwordInput, { target: { value: 'password123' } });
      
      // Submit form
      fireEvent.click(submitButton);
      
      // Checkbox should be disabled during submission
      expect(checkbox.disabled).toBe(true);
      
      // Wait for submission to complete
      await waitFor(() => {
        expect(checkbox.disabled).toBe(false);
      });
    });
  });
});
