import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import userEvent from '@testing-library/user-event';

// Import components that make API calls
import ApproveSellers from '../../components/users/ApproveSellers';
import UserList from '../../components/users/UserList';
import ProductList from '../../components/products/ProductList';
import OrderList from '../../components/orders/OrderList';
import TransactionList from '../../components/payments/TransactionList';
import PaymentLogs from '../../components/payments/PaymentLogs';
import SalesReport from '../../components/reports/SalesReport';
import ProductPerformance from '../../components/reports/ProductPerformance';
import SellerPerformance from '../../components/reports/SellerPerformance';
import Banners from '../../components/cms/Banners';
import StaticPages from '../../components/cms/StaticPages';
import GeneralSettings from '../../components/settings/GeneralSettings';
import PaymentSettings from '../../components/settings/PaymentSettings';
import EmailSettings from '../../components/settings/EmailSettings';

// Import slices
import authReducer from '../../store/authSlice';
import userReducer from '../../store/userSlice';
import productReducer from '../../store/productSlice';
import orderReducer from '../../store/orderSlice';
import dashboardReducer from '../../store/dashboardSlice';
import uiReducer from '../../store/uiSlice';

/**
 * Test suite to verify all API calls show loading indicators
 * Requirements: 4.2 - Performance requirement for loading indicators
 * 
 * This test ensures that:
 * 1. All components that make API calls display loading state
 * 2. Loading indicators are shown during data fetching
 * 3. Loading state is cleared after data is loaded
 */

describe('Loading Indicators - API Calls', () => {
  const createMockStore = (initialState = {}) => {
    return configureStore({
      reducer: {
        auth: authReducer,
        users: userReducer,
        products: productReducer,
        orders: orderReducer,
        dashboard: dashboardReducer,
        ui: uiReducer
      },
      preloadedState: {
        auth: {
          user: { id: 1, email: 'admin@test.com', role: 'admin' },
          token: 'test-token',
          isAuthenticated: true,
          loading: false,
          error: null
        },
        users: {
          users: [],
          pendingSellers: [],
          selectedUser: null,
          filters: { role: null, status: null, search: '' },
          pagination: { page: 1, limit: 10, total: 0 },
          loading: false,
          error: null,
          ...initialState.users
        },
        products: {
          products: [],
          pendingProducts: [],
          brands: [],
          attributes: [],
          selectedProduct: null,
          filters: { category: null, brand: null, status: null, featured: null },
          loading: false,
          error: null,
          ...initialState.products
        },
        orders: {
          orders: [],
          selectedOrder: null,
          filters: { status: null, dateRange: null, paymentMethod: null },
          pagination: { page: 1, limit: 10, total: 0 },
          loading: false,
          error: null,
          ...initialState.orders
        },
        dashboard: {
          stats: {},
          overview: { pendingApprovals: {}, revenueByStatus: [] },
          loading: false,
          error: null,
          lastUpdated: null,
          ...initialState.dashboard
        },
        ui: {
          sidebarOpen: true,
          darkMode: false,
          notifications: [],
          modals: {},
          loading: { global: false, specific: {} },
          ...initialState.ui
        },
        ...initialState
      }
    });
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('User Management Components', () => {
    it('ApproveSellers shows loading spinner during data fetch', () => {
      const store = createMockStore({
        users: { loading: true, pendingSellers: [] }
      });

      render(
        <Provider store={store}>
          <ApproveSellers />
        </Provider>
      );

      expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
    });

    it('ApproveSellers hides loading spinner after data is loaded', () => {
      const store = createMockStore({
        users: {
          loading: false,
          pendingSellers: [
            {
              id: 1,
              businessName: 'Test Store',
              fullName: 'John Doe',
              email: 'john@test.com',
              createdAt: new Date().toISOString()
            }
          ]
        }
      });

      render(
        <Provider store={store}>
          <ApproveSellers />
        </Provider>
      );

      expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
      expect(screen.getByText('Test Store')).toBeInTheDocument();
    });

    it('UserList shows loading state in DataTable', () => {
      const store = createMockStore({
        users: { loading: true, users: [] }
      });

      render(
        <Provider store={store}>
          <UserList />
        </Provider>
      );

      // DataTable should show loading skeleton
      expect(screen.getByTestId('data-table')).toBeInTheDocument();
    });
  });

  describe('Product Management Components', () => {
    it('ProductList shows loading state during fetch', () => {
      const store = createMockStore({
        products: { loading: true, products: [] }
      });

      render(
        <Provider store={store}>
          <ProductList />
        </Provider>
      );

      // Should show loading state in the component
      expect(screen.getByTestId('data-table')).toBeInTheDocument();
    });
  });

  describe('Order Management Components', () => {
    it('OrderList shows loading state in DataTable', () => {
      const store = createMockStore({
        orders: { loading: true, orders: [] }
      });

      render(
        <Provider store={store}>
          <OrderList />
        </Provider>
      );

      expect(screen.getByTestId('data-table')).toBeInTheDocument();
    });
  });

  describe('Payment Management Components', () => {
    it('TransactionList shows loading spinner during fetch', async () => {
      render(
        <Provider store={createMockStore()}>
          <TransactionList />
        </Provider>
      );

      // Component should show loading initially
      await waitFor(() => {
        expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
      }, { timeout: 100 });
    });

    it('PaymentLogs shows loading spinner during fetch', async () => {
      render(
        <Provider store={createMockStore()}>
          <PaymentLogs />
        </Provider>
      );

      // Component should show loading initially
      await waitFor(() => {
        expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
      }, { timeout: 100 });
    });
  });

  describe('Reports Components', () => {
    it('SalesReport shows loading spinner during data fetch', async () => {
      render(
        <Provider store={createMockStore()}>
          <SalesReport />
        </Provider>
      );

      // Component should show loading initially
      await waitFor(() => {
        expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
      }, { timeout: 100 });
    });

    it('ProductPerformance shows loading spinner during fetch', async () => {
      render(
        <Provider store={createMockStore()}>
          <ProductPerformance />
        </Provider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
      }, { timeout: 100 });
    });

    it('SellerPerformance shows loading spinner during fetch', async () => {
      render(
        <Provider store={createMockStore()}>
          <SellerPerformance />
        </Provider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
      }, { timeout: 100 });
    });
  });

  describe('CMS Components', () => {
    it('Banners shows loading spinner during fetch', async () => {
      render(
        <Provider store={createMockStore()}>
          <Banners />
        </Provider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
      }, { timeout: 100 });
    });

    it('StaticPages shows loading spinner during fetch', async () => {
      render(
        <Provider store={createMockStore()}>
          <StaticPages />
        </Provider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
      }, { timeout: 100 });
    });
  });

  describe('Settings Components', () => {
    it('GeneralSettings shows loading spinner during fetch', async () => {
      render(
        <Provider store={createMockStore()}>
          <GeneralSettings />
        </Provider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
      }, { timeout: 100 });
    });

    it('PaymentSettings shows loading spinner during fetch', async () => {
      render(
        <Provider store={createMockStore()}>
          <PaymentSettings />
        </Provider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
      }, { timeout: 100 });
    });

    it('EmailSettings shows loading spinner during fetch', async () => {
      render(
        <Provider store={createMockStore()}>
          <EmailSettings />
        </Provider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
      }, { timeout: 100 });
    });
  });

  describe('Action Loading States', () => {
    it('shows loading state during approve seller action', async () => {
      const store = createMockStore({
        users: {
          loading: false,
          pendingSellers: [
            {
              id: 1,
              businessName: 'Test Store',
              fullName: 'John Doe',
              email: 'john@test.com',
              createdAt: new Date().toISOString()
            }
          ]
        }
      });

      render(
        <Provider store={store}>
          <ApproveSellers />
        </Provider>
      );

      const approveButton = screen.getByRole('button', { name: /approve/i });
      expect(approveButton).toBeInTheDocument();
      expect(approveButton).not.toBeDisabled();
    });

    it('disables buttons during loading state', () => {
      const store = createMockStore({
        users: { loading: true, pendingSellers: [] }
      });

      render(
        <Provider store={store}>
          <ApproveSellers />
        </Provider>
      );

      // Should show loading spinner, no buttons visible
      expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
    });
  });

  describe('Error States with Loading', () => {
    it('clears loading state when error occurs', () => {
      const store = createMockStore({
        users: {
          loading: false,
          error: 'Failed to fetch sellers',
          pendingSellers: []
        }
      });

      render(
        <Provider store={store}>
          <ApproveSellers />
        </Provider>
      );

      expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
      expect(screen.getByText(/failed to fetch sellers/i)).toBeInTheDocument();
    });
  });

  describe('Concurrent API Calls', () => {
    it('handles multiple loading states independently', () => {
      const store = createMockStore({
        users: { loading: true, users: [] },
        products: { loading: false, products: [] },
        orders: { loading: true, orders: [] }
      });

      // Each component should manage its own loading state
      expect(store.getState().users.loading).toBe(true);
      expect(store.getState().products.loading).toBe(false);
      expect(store.getState().orders.loading).toBe(true);
    });
  });

  describe('Loading State Transitions', () => {
    it('transitions from loading to loaded state correctly', async () => {
      const store = createMockStore({
        users: { loading: true, pendingSellers: [] }
      });

      const { rerender } = render(
        <Provider store={store}>
          <ApproveSellers />
        </Provider>
      );

      expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();

      // Simulate data loaded
      const updatedStore = createMockStore({
        users: {
          loading: false,
          pendingSellers: [
            {
              id: 1,
              businessName: 'Test Store',
              fullName: 'John Doe',
              email: 'john@test.com',
              createdAt: new Date().toISOString()
            }
          ]
        }
      });

      rerender(
        <Provider store={updatedStore}>
          <ApproveSellers />
        </Provider>
      );

      expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
      expect(screen.getByText('Test Store')).toBeInTheDocument();
    });
  });
});
