import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import OrderList from './OrderList';
import orderReducer from '../../store/orderSlice';

// Mock the DataTable component
vi.mock('../common/DataTable', () => ({
  default: ({ columns, data, loading, pagination, onPageChange, onRowsPerPageChange, onRowClick, actions }) => (
    <div data-testid="data-table">
      <div data-testid="loading">{loading ? 'Loading' : 'Not Loading'}</div>
      <div data-testid="data-count">{data.length}</div>
      <div data-testid="columns-count">{columns.length}</div>
      <div data-testid="actions-count">{actions.length}</div>
      <div data-testid="pagination">
        Page: {pagination.page}, Limit: {pagination.limit}, Total: {pagination.total}
      </div>
      <button onClick={() => onPageChange(2)}>Change Page</button>
      <button onClick={() => onRowsPerPageChange(25)}>Change Limit</button>
      {data.length > 0 && (
        <button onClick={() => onRowClick(data[0])}>Click Row</button>
      )}
    </div>
  )
}));

// Mock StatusBadge
vi.mock('../common/StatusBadge', () => ({
  default: ({ status }) => <span data-testid="status-badge">{status}</span>
}));

// Mock formatters
vi.mock('../../utils/formatters', () => ({
  formatCurrency: (amount) => `ETB ${amount}`,
  formatDate: (date) => date ? '2024-01-15' : ''
}));

describe('OrderList', () => {
  let store;

  const mockOrders = [
    {
      id: 1,
      orderNumber: 'ORD-001',
      customer: {
        fullName: 'John Doe',
        email: 'john@example.com'
      },
      createdAt: '2024-01-15T10:00:00Z',
      itemCount: 3,
      totalAmount: 1500,
      status: 'pending',
      paymentMethod: 'chapa',
      paymentStatus: 'completed'
    },
    {
      id: 2,
      orderNumber: 'ORD-002',
      customerName: 'Jane Smith',
      customerEmail: 'jane@example.com',
      orderDate: '2024-01-14T15:30:00Z',
      items: [{ id: 1 }, { id: 2 }],
      total: 2500,
      status: 'shipped',
      paymentMethod: 'cash'
    }
  ];

  beforeEach(() => {
    store = configureStore({
      reducer: {
        orders: orderReducer
      },
      preloadedState: {
        orders: {
          orders: mockOrders,
          selectedOrder: null,
          filters: {
            status: null,
            dateRange: { start: null, end: null },
            paymentMethod: null
          },
          pagination: {
            page: 1,
            limit: 10,
            total: 2
          },
          loading: false,
          error: null
        }
      }
    });
  });

  it('renders DataTable with correct props', () => {
    render(
      <Provider store={store}>
        <OrderList />
      </Provider>
    );

    expect(screen.getByTestId('data-table')).toBeInTheDocument();
    expect(screen.getByTestId('data-count')).toHaveTextContent('2');
    expect(screen.getByTestId('columns-count')).toHaveTextContent('7'); // 7 columns
    expect(screen.getByTestId('actions-count')).toHaveTextContent('2'); // 2 actions
  });

  it('displays loading state', () => {
    store = configureStore({
      reducer: {
        orders: orderReducer
      },
      preloadedState: {
        orders: {
          orders: [],
          selectedOrder: null,
          filters: {
            status: null,
            dateRange: { start: null, end: null },
            paymentMethod: null
          },
          pagination: {
            page: 1,
            limit: 10,
            total: 0
          },
          loading: true,
          error: null
        }
      }
    });

    render(
      <Provider store={store}>
        <OrderList />
      </Provider>
    );

    expect(screen.getByTestId('loading')).toHaveTextContent('Loading');
  });

  it('displays pagination information', () => {
    render(
      <Provider store={store}>
        <OrderList />
      </Provider>
    );

    expect(screen.getByTestId('pagination')).toHaveTextContent('Page: 1, Limit: 10, Total: 2');
  });

  it('handles page change', () => {
    render(
      <Provider store={store}>
        <OrderList />
      </Provider>
    );

    const changePageButton = screen.getByText('Change Page');
    fireEvent.click(changePageButton);

    const state = store.getState();
    expect(state.orders.pagination.page).toBe(2);
  });

  it('handles rows per page change', () => {
    render(
      <Provider store={store}>
        <OrderList />
      </Provider>
    );

    const changeLimitButton = screen.getByText('Change Limit');
    fireEvent.click(changeLimitButton);

    const state = store.getState();
    expect(state.orders.pagination.limit).toBe(25);
    expect(state.orders.pagination.page).toBe(1); // Should reset to page 1
  });

  it('handles row click', () => {
    render(
      <Provider store={store}>
        <OrderList />
      </Provider>
    );

    const clickRowButton = screen.getByText('Click Row');
    fireEvent.click(clickRowButton);

    const state = store.getState();
    expect(state.orders.selectedOrder).toEqual(mockOrders[0]);
  });

  it('renders with empty orders array', () => {
    store = configureStore({
      reducer: {
        orders: orderReducer
      },
      preloadedState: {
        orders: {
          orders: [],
          selectedOrder: null,
          filters: {
            status: null,
            dateRange: { start: null, end: null },
            paymentMethod: null
          },
          pagination: {
            page: 1,
            limit: 10,
            total: 0
          },
          loading: false,
          error: null
        }
      }
    });

    render(
      <Provider store={store}>
        <OrderList />
      </Provider>
    );

    expect(screen.getByTestId('data-count')).toHaveTextContent('0');
  });

  it('column definitions include all required columns', () => {
    render(
      <Provider store={store}>
        <OrderList />
      </Provider>
    );

    // Verify 7 columns are defined: Order Number, Customer, Date, Items, Total, Status, Payment
    expect(screen.getByTestId('columns-count')).toHaveTextContent('7');
  });

  it('action definitions include View Details and Update Status', () => {
    render(
      <Provider store={store}>
        <OrderList />
      </Provider>
    );

    // Verify 2 actions are defined
    expect(screen.getByTestId('actions-count')).toHaveTextContent('2');
  });
});
