import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Header from './Header';
import authReducer from '../../store/authSlice';
import uiReducer from '../../store/uiSlice';

// Mock useNavigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const theme = createTheme();

const createMockStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      auth: authReducer,
      ui: uiReducer,
    },
    preloadedState: {
      auth: {
        user: { id: 1, fullName: 'Test Admin', email: 'admin@test.com', role: 'admin' },
        token: 'test-token',
        isAuthenticated: true,
        loading: false,
        error: null,
        ...initialState.auth,
      },
      ui: {
        sidebarOpen: true,
        darkMode: false,
        notifications: [],
        modals: {
          confirmDelete: { open: false, data: null },
          userDetails: { open: false, userId: null },
          orderDetails: { open: false, orderId: null },
        },
        loading: {
          global: false,
          specific: {},
        },
        ...initialState.ui,
      },
    },
  });
};

const renderHeader = (store = createMockStore()) => {
  return render(
    <Provider store={store}>
      <BrowserRouter>
        <ThemeProvider theme={theme}>
          <Header />
        </ThemeProvider>
      </BrowserRouter>
    </Provider>
  );
};

describe('Header Component', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  it('renders header with logo', () => {
    renderHeader();
    expect(screen.getByText('ServiceBook')).toBeInTheDocument();
  });

  it('renders menu toggle button', () => {
    renderHeader();
    const menuButton = screen.getByLabelText('toggle sidebar');
    expect(menuButton).toBeInTheDocument();
  });

  it('renders search bar on desktop', () => {
    renderHeader();
    const searchInput = screen.getByPlaceholderText('Search...');
    expect(searchInput).toBeInTheDocument();
  });

  it('renders dark mode toggle button', () => {
    renderHeader();
    const darkModeButton = screen.getByLabelText('toggle dark mode');
    expect(darkModeButton).toBeInTheDocument();
  });

  it('renders notifications button with badge', () => {
    const store = createMockStore({
      ui: {
        notifications: [
          { id: 1, title: 'Test', message: 'Test notification', read: false },
        ],
      },
    });
    renderHeader(store);
    
    const notificationsButton = screen.getByLabelText(/show 1 new notifications/i);
    expect(notificationsButton).toBeInTheDocument();
  });

  it('renders profile avatar with user initials', () => {
    renderHeader();
    expect(screen.getByText('TA')).toBeInTheDocument(); // Test Admin initials
  });

  it('toggles sidebar when menu button is clicked', () => {
    const store = createMockStore();
    renderHeader(store);
    
    const menuButton = screen.getByLabelText('toggle sidebar');
    fireEvent.click(menuButton);
    
    const state = store.getState();
    expect(state.ui.sidebarOpen).toBe(false);
  });

  it('toggles dark mode when dark mode button is clicked', () => {
    const store = createMockStore();
    renderHeader(store);
    
    const darkModeButton = screen.getByLabelText('toggle dark mode');
    fireEvent.click(darkModeButton);
    
    const state = store.getState();
    expect(state.ui.darkMode).toBe(true);
  });

  it('opens profile menu when avatar is clicked', async () => {
    renderHeader();
    
    const profileButton = screen.getByLabelText('account of current user');
    fireEvent.click(profileButton);
    
    await waitFor(() => {
      expect(screen.getByText('Test Admin')).toBeInTheDocument();
      expect(screen.getByText('admin@test.com')).toBeInTheDocument();
      expect(screen.getByText('Profile')).toBeInTheDocument();
      expect(screen.getByText('Settings')).toBeInTheDocument();
      expect(screen.getByText('Logout')).toBeInTheDocument();
    });
  });

  it('opens notifications menu when notifications button is clicked', async () => {
    const store = createMockStore({
      ui: {
        notifications: [
          { id: 1, title: 'Test Notification', message: 'Test message', read: false },
        ],
      },
    });
    renderHeader(store);
    
    const notificationsButton = screen.getByLabelText(/show 1 new notifications/i);
    fireEvent.click(notificationsButton);
    
    await waitFor(() => {
      expect(screen.getByText('Notifications')).toBeInTheDocument();
      expect(screen.getByText('Test Notification')).toBeInTheDocument();
      expect(screen.getByText('Test message')).toBeInTheDocument();
    });
  });

  it('shows "No notifications" when there are no notifications', async () => {
    renderHeader();
    
    const notificationsButton = screen.getByLabelText(/show 0 new notifications/i);
    fireEvent.click(notificationsButton);
    
    await waitFor(() => {
      expect(screen.getByText('No notifications')).toBeInTheDocument();
    });
  });

  it('navigates to settings when Settings menu item is clicked', async () => {
    renderHeader();
    
    const profileButton = screen.getByLabelText('account of current user');
    fireEvent.click(profileButton);
    
    await waitFor(() => {
      const settingsMenuItem = screen.getByText('Settings');
      fireEvent.click(settingsMenuItem);
    });
    
    expect(mockNavigate).toHaveBeenCalledWith('/settings');
  });

  it('logs out and navigates to login when Logout is clicked', async () => {
    const store = createMockStore();
    renderHeader(store);
    
    const profileButton = screen.getByLabelText('account of current user');
    fireEvent.click(profileButton);
    
    await waitFor(() => {
      const logoutMenuItem = screen.getByText('Logout');
      fireEvent.click(logoutMenuItem);
    });
    
    expect(mockNavigate).toHaveBeenCalledWith('/auth/login');
    
    const state = store.getState();
    expect(state.auth.isAuthenticated).toBe(false);
    expect(state.auth.user).toBeNull();
  });

  it('handles search input change', () => {
    renderHeader();
    
    const searchInput = screen.getByPlaceholderText('Search...');
    fireEvent.change(searchInput, { target: { value: 'test search' } });
    
    expect(searchInput.value).toBe('test search');
  });

  it('handles search form submission', () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    renderHeader();
    
    const searchInput = screen.getByPlaceholderText('Search...');
    fireEvent.change(searchInput, { target: { value: 'test search' } });
    
    const form = searchInput.closest('form');
    fireEvent.submit(form);
    
    expect(consoleSpy).toHaveBeenCalledWith('Search for:', 'test search');
    consoleSpy.mockRestore();
  });

  it('displays user initials correctly for single name', () => {
    const store = createMockStore({
      auth: {
        user: { id: 1, fullName: 'Admin', email: 'admin@test.com', role: 'admin' },
      },
    });
    renderHeader(store);
    
    expect(screen.getByText('A')).toBeInTheDocument();
  });

  it('displays email initial when fullName is not available', () => {
    const store = createMockStore({
      auth: {
        user: { id: 1, email: 'test@test.com', role: 'admin' },
      },
    });
    renderHeader(store);
    
    expect(screen.getByText('T')).toBeInTheDocument();
  });

  it('shows unread notification indicator', () => {
    const store = createMockStore({
      ui: {
        notifications: [
          { id: 1, title: 'Test 1', message: 'Message 1', read: false },
          { id: 2, title: 'Test 2', message: 'Message 2', read: true },
          { id: 3, title: 'Test 3', message: 'Message 3', read: false },
        ],
      },
    });
    renderHeader(store);
    
    const notificationsButton = screen.getByLabelText(/show 2 new notifications/i);
    expect(notificationsButton).toBeInTheDocument();
  });

  it('limits notifications display to 5 items', async () => {
    const notifications = Array.from({ length: 10 }, (_, i) => ({
      id: i + 1,
      title: `Notification ${i + 1}`,
      message: `Message ${i + 1}`,
      read: false,
    }));
    
    const store = createMockStore({
      ui: { notifications },
    });
    renderHeader(store);
    
    const notificationsButton = screen.getByLabelText(/show 10 new notifications/i);
    fireEvent.click(notificationsButton);
    
    await waitFor(() => {
      expect(screen.getByText('Notification 1')).toBeInTheDocument();
      expect(screen.getByText('Notification 5')).toBeInTheDocument();
      expect(screen.queryByText('Notification 6')).not.toBeInTheDocument();
      expect(screen.getByText('View all notifications')).toBeInTheDocument();
    });
  });
});
