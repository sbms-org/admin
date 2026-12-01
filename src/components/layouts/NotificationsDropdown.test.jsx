import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { BrowserRouter } from 'react-router-dom';
import Header from './Header';
import uiReducer from '../../store/uiSlice';
import authReducer from '../../store/authSlice';

// Mock date-fns
vi.mock('date-fns', () => ({
  formatDistanceToNow: vi.fn(() => '2 hours ago')
}));

const createMockStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      ui: uiReducer,
      auth: authReducer
    },
    preloadedState: {
      ui: {
        sidebarOpen: true,
        darkMode: false,
        notifications: [
          {
            id: 1,
            title: 'New Seller Application',
            message: 'A new seller has applied for approval',
            type: 'info',
            read: false,
            timestamp: new Date().toISOString()
          },
          {
            id: 2,
            title: 'Product Pending Approval',
            message: '5 products are waiting for your approval',
            type: 'warning',
            read: false,
            timestamp: new Date(Date.now() - 3600000).toISOString()
          },
          {
            id: 3,
            title: 'New Order Received',
            message: 'Order #12345 has been placed',
            type: 'success',
            read: true,
            timestamp: new Date(Date.now() - 7200000).toISOString()
          }
        ],
        modals: {
          confirmDelete: { open: false, data: null },
          userDetails: { open: false, userId: null },
          orderDetails: { open: false, orderId: null }
        },
        loading: {
          global: false,
          specific: {}
        }
      },
      auth: {
        user: {
          id: 1,
          email: 'admin@ServiceBook.com',
          fullName: 'Admin User',
          role: 'admin'
        },
        token: 'mock-token',
        isAuthenticated: true,
        loading: false,
        error: null
      },
      ...initialState
    }
  });
};

const renderWithProviders = (component, store) => {
  return render(
    <Provider store={store}>
      <BrowserRouter>
        {component}
      </BrowserRouter>
    </Provider>
  );
};

describe('Notifications Dropdown', () => {
  let store;

  beforeEach(() => {
    store = createMockStore();
  });

  it('should display notification badge with unread count', () => {
    renderWithProviders(<Header />, store);
    
    const badge = screen.getByLabelText(/show 2 new notifications/i);
    expect(badge).toBeInTheDocument();
  });

  it('should open notifications dropdown when clicking notification icon', async () => {
    renderWithProviders(<Header />, store);
    
    const notificationButton = screen.getByLabelText(/show 2 new notifications/i);
    fireEvent.click(notificationButton);
    
    await waitFor(() => {
      expect(screen.getByText('Notifications')).toBeInTheDocument();
    });
  });

  it('should display all notifications in the dropdown', async () => {
    renderWithProviders(<Header />, store);
    
    const notificationButton = screen.getByLabelText(/show 2 new notifications/i);
    fireEvent.click(notificationButton);
    
    await waitFor(() => {
      expect(screen.getByText('New Seller Application')).toBeInTheDocument();
      expect(screen.getByText('Product Pending Approval')).toBeInTheDocument();
      expect(screen.getByText('New Order Received')).toBeInTheDocument();
    });
  });

  it('should show "Mark all as read" button when there are unread notifications', async () => {
    renderWithProviders(<Header />, store);
    
    const notificationButton = screen.getByLabelText(/show 2 new notifications/i);
    fireEvent.click(notificationButton);
    
    await waitFor(() => {
      const markAllButton = screen.getByTitle('Mark all as read');
      expect(markAllButton).toBeInTheDocument();
    });
  });

  it('should mark notification as read when clicked', async () => {
    renderWithProviders(<Header />, store);
    
    const notificationButton = screen.getByLabelText(/show 2 new notifications/i);
    fireEvent.click(notificationButton);
    
    await waitFor(() => {
      const notification = screen.getByText('New Seller Application');
      fireEvent.click(notification.closest('li'));
    });
    
    const state = store.getState();
    const clickedNotification = state.ui.notifications.find(n => n.id === 1);
    expect(clickedNotification.read).toBe(true);
  });

  it('should mark all notifications as read when clicking mark all button', async () => {
    renderWithProviders(<Header />, store);
    
    const notificationButton = screen.getByLabelText(/show 2 new notifications/i);
    fireEvent.click(notificationButton);
    
    await waitFor(() => {
      const markAllButton = screen.getByTitle('Mark all as read');
      fireEvent.click(markAllButton);
    });
    
    const state = store.getState();
    const unreadNotifications = state.ui.notifications.filter(n => !n.read);
    expect(unreadNotifications.length).toBe(0);
  });

  it('should clear all notifications when clicking clear all button', async () => {
    renderWithProviders(<Header />, store);
    
    const notificationButton = screen.getByLabelText(/show 2 new notifications/i);
    fireEvent.click(notificationButton);
    
    await waitFor(() => {
      const clearAllButton = screen.getByText('Clear All');
      fireEvent.click(clearAllButton);
    });
    
    const state = store.getState();
    expect(state.ui.notifications.length).toBe(0);
  });

  it('should display "No notifications" message when there are no notifications', async () => {
    const emptyStore = createMockStore({
      ui: {
        sidebarOpen: true,
        darkMode: false,
        notifications: [],
        modals: {
          confirmDelete: { open: false, data: null },
          userDetails: { open: false, userId: null },
          orderDetails: { open: false, orderId: null }
        },
        loading: {
          global: false,
          specific: {}
        }
      }
    });
    
    renderWithProviders(<Header />, emptyStore);
    
    const notificationButton = screen.getByLabelText(/show 0 new notifications/i);
    fireEvent.click(notificationButton);
    
    await waitFor(() => {
      expect(screen.getByText('No notifications')).toBeInTheDocument();
    });
  });

  it('should display relative timestamps for notifications', async () => {
    renderWithProviders(<Header />, store);
    
    const notificationButton = screen.getByLabelText(/show 2 new notifications/i);
    fireEvent.click(notificationButton);
    
    await waitFor(() => {
      const timestamps = screen.getAllByText('2 hours ago');
      expect(timestamps.length).toBeGreaterThan(0);
    });
  });

  it('should highlight unread notifications with visual indicator', async () => {
    renderWithProviders(<Header />, store);
    
    const notificationButton = screen.getByLabelText(/show 2 new notifications/i);
    fireEvent.click(notificationButton);
    
    await waitFor(() => {
      const notification = screen.getByText('New Seller Application').closest('li');
      expect(notification).toHaveStyle({ borderLeft: '3px solid' });
    });
  });

  it('should close dropdown when clicking outside', async () => {
    renderWithProviders(<Header />, store);
    
    const notificationButton = screen.getByLabelText(/show 2 new notifications/i);
    fireEvent.click(notificationButton);
    
    await waitFor(() => {
      expect(screen.getByText('Notifications')).toBeInTheDocument();
    });
    
    // Click outside
    fireEvent.click(document.body);
    
    await waitFor(() => {
      expect(screen.queryByText('Notifications')).not.toBeInTheDocument();
    });
  });
});
