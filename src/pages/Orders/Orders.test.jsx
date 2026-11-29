import { render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import Orders from './Orders';
import orderReducer from '../../store/orderSlice';
import { orderService } from '../../services/orders';

// Mock the order service
vi.mock('../../services/orders', () => ({
  orderService: {
    getOrders: vi.fn()
  }
}));

// Mock child components
vi.mock('../../components/common/PageTitle', () => ({
  default: ({ title }) => <div data-testid="page-title">{title}</div>
}));

vi.mock('../../components/orders/OrderFilters', () => ({
  default: () => <div data-testid="order-filters">Order Filters</div>
}));

vi.mock('../../components/orders/OrderList', () => ({
  default: () => <div data-testid="order-list">Order List</div>
}));

vi.mock('../../components/orders/OrderDetailsModal', () => ({
  default: ({ open, orderId, onClose }) => (
    open ? (
      <div data-testid="order-details-modal">
        <div data-testid="modal-order-id">{orderId}</div>
        <button onClick={onClose}>Close Modal</button>
      </div>
    ) : null
  )
}));

describe('Orders Page', () => {
  let store;

  beforeEach(() => {
    vi.clearAllMocks();
    
    // Default mock implementation
    orderService.getOrders.mockResolvedValue({
      orders: [],
      total: 0
    });
    
    store = configureStore({
      reducer: {
        orders: orderReducer
      }
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  const renderOrders = () => {
    return render(
      <Provider store={store}>
        <Orders />
      </Provider>
    );
  };

  it('renders page title', async () => {
    renderOrders();
    expect(screen.getByTestId('page-title')).toHaveTextContent('Order Management');
    
    // Wait for async operations to complete
    await waitFor(() => {
      expect(orderService.getOrders).toHaveBeenCalled();
    });
  });

  it('renders OrderFilters component', async () => {
    renderOrders();
    expect(screen.getByTestId('order-filters')).toBeInTheDocument();
    
    await waitFor(() => {
      expect(orderService.getOrders).toHaveBeenCalled();
    });
  });

  it('renders OrderList component', async () => {
    renderOrders();
    expect(screen.getByTestId('order-list')).toBeInTheDocument();
    
    await waitFor(() => {
      expect(orderService.getOrders).toHaveBeenCalled();
    });
  });

  it('dispatches fetchOrders on mount with correct parameters', async () => {
    renderOrders();

    await waitFor(() => {
      expect(orderService.getOrders).toHaveBeenCalledWith({
        status: null,
        dateRange: { start: null, end: null },
        paymentMethod: null,
        page: 1,
        limit: 10
      });
    });
  });

  it('has proper layout structure', async () => {
    const { container } = renderOrders();
    
    // Wait for loading to complete
    await waitFor(() => {
      expect(orderService.getOrders).toHaveBeenCalled();
    });
    
    // Check that the layout structure exists
    const boxes = container.querySelectorAll('.MuiBox-root');
    expect(boxes.length).toBeGreaterThan(0);
  });

  it('handles successful data fetch', async () => {
    const mockOrders = [
      { id: 1, orderNumber: 'ORD-001', status: 'pending' },
      { id: 2, orderNumber: 'ORD-002', status: 'confirmed' }
    ];

    orderService.getOrders.mockResolvedValue({
      orders: mockOrders,
      total: 2
    });

    renderOrders();

    await waitFor(() => {
      const state = store.getState();
      expect(state.orders.orders).toEqual(mockOrders);
      expect(state.orders.pagination.total).toBe(2);
      expect(state.orders.loading).toBe(false);
    });
  });

  it('does not show modal when no order is selected', async () => {
    renderOrders();

    await waitFor(() => {
      expect(orderService.getOrders).toHaveBeenCalled();
    });

    expect(screen.queryByTestId('order-details-modal')).not.toBeInTheDocument();
  });

  it('shows modal when an order is selected', async () => {
    const mockOrder = { id: 1, orderNumber: 'ORD-001', status: 'pending' };
    
    store = configureStore({
      reducer: {
        orders: orderReducer
      },
      preloadedState: {
        orders: {
          orders: [mockOrder],
          selectedOrder: mockOrder,
          filters: {
            status: null,
            dateRange: { start: null, end: null },
            paymentMethod: null
          },
          pagination: {
            page: 1,
            limit: 10,
            total: 1
          },
          loading: false,
          error: null
        }
      }
    });

    renderOrders();

    await waitFor(() => {
      expect(screen.getByTestId('order-details-modal')).toBeInTheDocument();
      expect(screen.getByTestId('modal-order-id')).toHaveTextContent('1');
    });
  });

  it('closes modal when close handler is called', async () => {
    const mockOrder = { id: 1, orderNumber: 'ORD-001', status: 'pending' };
    
    store = configureStore({
      reducer: {
        orders: orderReducer
      },
      preloadedState: {
        orders: {
          orders: [mockOrder],
          selectedOrder: mockOrder,
          filters: {
            status: null,
            dateRange: { start: null, end: null },
            paymentMethod: null
          },
          pagination: {
            page: 1,
            limit: 10,
            total: 1
          },
          loading: false,
          error: null
        }
      }
    });

    renderOrders();

    await waitFor(() => {
      expect(screen.getByTestId('order-details-modal')).toBeInTheDocument();
    });

    const closeButton = screen.getByText('Close Modal');
    closeButton.click();

    await waitFor(() => {
      const state = store.getState();
      expect(state.orders.selectedOrder).toBeNull();
    });
  });
});
