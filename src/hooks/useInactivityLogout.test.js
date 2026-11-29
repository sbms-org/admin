import { renderHook, act, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { useInactivityLogout } from './useInactivityLogout';
import authReducer, { logout } from '../store/authSlice';
import uiReducer from '../store/uiSlice';
import toast from 'react-hot-toast';

// Mock toast
jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: jest.fn(),
  error: jest.fn(),
}));

// Helper to create a mock store
const createMockStore = (isAuthenticated = true) => {
  return configureStore({
    reducer: {
      auth: authReducer,
      ui: uiReducer,
    },
    preloadedState: {
      auth: {
        user: isAuthenticated ? { id: 1, email: 'admin@test.com', role: 'admin' } : null,
        token: isAuthenticated ? 'mock-token' : null,
        isAuthenticated,
        loading: false,
        error: null,
      },
      ui: {
        darkMode: false,
        sidebarOpen: true,
        notifications: [],
        modals: {},
        loading: {},
      },
    },
  });
};

// Helper to render hook with Redux provider
const renderHookWithProvider = (isAuthenticated = true) => {
  const store = createMockStore(isAuthenticated);
  const wrapper = ({ children }) => <Provider store={store}>{children}</Provider>;
  return { ...renderHook(() => useInactivityLogout(), { wrapper }), store };
};

describe('useInactivityLogout', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it('should initialize without errors when authenticated', () => {
    const { result } = renderHookWithProvider(true);
    expect(result.current).toBeDefined();
    expect(result.current.resetTimer).toBeInstanceOf(Function);
  });

  it('should not set timers when not authenticated', () => {
    const { store } = renderHookWithProvider(false);
    
    // Fast-forward time
    act(() => {
      jest.advanceTimersByTime(31 * 60 * 1000); // 31 minutes
    });

    // Should still be logged out (no change)
    expect(store.getState().auth.isAuthenticated).toBe(false);
  });

  it('should show warning after 28 minutes of inactivity', async () => {
    renderHookWithProvider(true);

    // Fast-forward to 28 minutes
    act(() => {
      jest.advanceTimersByTime(28 * 60 * 1000);
    });

    // Wait for warning toast
    await waitFor(() => {
      expect(toast).toHaveBeenCalledWith(
        'You will be logged out in 2 minutes due to inactivity',
        expect.objectContaining({
          icon: '⚠️',
          duration: 5000,
        })
      );
    });
  });

  it('should logout after 30 minutes of inactivity', async () => {
    const { store } = renderHookWithProvider(true);

    // Verify initial state
    expect(store.getState().auth.isAuthenticated).toBe(true);

    // Fast-forward to 30 minutes
    act(() => {
      jest.advanceTimersByTime(30 * 60 * 1000);
    });

    // Wait for logout
    await waitFor(() => {
      expect(store.getState().auth.isAuthenticated).toBe(false);
      expect(store.getState().auth.user).toBeNull();
      expect(store.getState().auth.token).toBeNull();
    });

    // Verify error toast was shown
    expect(toast.error).toHaveBeenCalledWith('You have been logged out due to inactivity');
  });

  it('should reset timer on user activity', async () => {
    const { store } = renderHookWithProvider(true);

    // Fast-forward to 25 minutes
    act(() => {
      jest.advanceTimersByTime(25 * 60 * 1000);
    });

    // Simulate user activity (mouse click)
    act(() => {
      const event = new MouseEvent('click', { bubbles: true });
      document.dispatchEvent(event);
    });

    // Fast-forward another 25 minutes (total 50 minutes, but timer was reset)
    act(() => {
      jest.advanceTimersByTime(25 * 60 * 1000);
    });

    // Should still be authenticated (timer was reset at 25 minutes)
    expect(store.getState().auth.isAuthenticated).toBe(true);

    // Now fast-forward 5 more minutes to trigger logout (30 minutes from reset)
    act(() => {
      jest.advanceTimersByTime(5 * 60 * 1000);
    });

    // Now should be logged out
    await waitFor(() => {
      expect(store.getState().auth.isAuthenticated).toBe(false);
    });
  });

  it('should reset timer on keyboard activity', () => {
    const { store } = renderHookWithProvider(true);

    // Fast-forward to 29 minutes
    act(() => {
      jest.advanceTimersByTime(29 * 60 * 1000);
    });

    // Simulate keyboard activity
    act(() => {
      const event = new KeyboardEvent('keypress', { bubbles: true });
      document.dispatchEvent(event);
    });

    // Fast-forward 1 minute (would be 30 minutes without reset)
    act(() => {
      jest.advanceTimersByTime(1 * 60 * 1000);
    });

    // Should still be authenticated (timer was reset)
    expect(store.getState().auth.isAuthenticated).toBe(true);
  });

  it('should reset timer on scroll activity', () => {
    const { store } = renderHookWithProvider(true);

    // Fast-forward to 29 minutes
    act(() => {
      jest.advanceTimersByTime(29 * 60 * 1000);
    });

    // Simulate scroll activity
    act(() => {
      const event = new Event('scroll', { bubbles: true });
      document.dispatchEvent(event);
    });

    // Fast-forward 1 minute
    act(() => {
      jest.advanceTimersByTime(1 * 60 * 1000);
    });

    // Should still be authenticated
    expect(store.getState().auth.isAuthenticated).toBe(true);
  });

  it('should clean up timers on unmount', () => {
    const { unmount } = renderHookWithProvider(true);

    // Unmount the hook
    unmount();

    // Fast-forward time
    act(() => {
      jest.advanceTimersByTime(31 * 60 * 1000);
    });

    // No errors should occur and no logout should happen
    expect(toast.error).not.toHaveBeenCalled();
  });

  it('should handle multiple activity events efficiently', () => {
    const { store } = renderHookWithProvider(true);

    // Simulate rapid user activity
    act(() => {
      for (let i = 0; i < 10; i++) {
        const event = new MouseEvent('mousemove', { bubbles: true });
        document.dispatchEvent(event);
        jest.advanceTimersByTime(1000); // 1 second between each
      }
    });

    // Should still be authenticated
    expect(store.getState().auth.isAuthenticated).toBe(true);

    // Fast-forward to just before 30 minutes from last activity
    act(() => {
      jest.advanceTimersByTime(29 * 60 * 1000);
    });

    // Should still be authenticated
    expect(store.getState().auth.isAuthenticated).toBe(true);
  });
});
