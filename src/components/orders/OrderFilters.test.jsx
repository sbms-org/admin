import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import OrderFilters from './OrderFilters';
import orderReducer from '../../store/orderSlice';

// Mock useDebounce hook
vi.mock('../../hooks/useDebounce', () => ({
  useDebounce: (value) => value
}));

const createMockStore = (initialState = {}) => {
  return configureStore({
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
        error: null,
        ...initialState
      }
    }
  });
};

const renderWithStore = (component, store) => {
  return render(
    <Provider store={store}>
      {component}
    </Provider>
  );
};

describe('OrderFilters', () => {
  let store;

  beforeEach(() => {
    store = createMockStore();
  });

  describe('Rendering', () => {
    it('should render all filter inputs', () => {
      renderWithStore(<OrderFilters />, store);

      expect(screen.getByLabelText(/search order number/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/status/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/payment method/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/start date/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/end date/i)).toBeInTheDocument();
    });

    it('should render filter icon and title', () => {
      renderWithStore(<OrderFilters />, store);

      expect(screen.getByText('Filters')).toBeInTheDocument();
    });

    it('should not show clear all button when no filters are active', () => {
      renderWithStore(<OrderFilters />, store);

      expect(screen.queryByText(/clear all/i)).not.toBeInTheDocument();
    });

    it('should not show active filters count when no filters are active', () => {
      renderWithStore(<OrderFilters />, store);

      expect(screen.queryByText(/active/i)).not.toBeInTheDocument();
    });
  });

  describe('Search Functionality', () => {
    it('should update search input value on change', () => {
      renderWithStore(<OrderFilters />, store);

      const searchInput = screen.getByLabelText(/search order number/i);
      fireEvent.change(searchInput, { target: { value: 'ORD-12345' } });

      expect(searchInput.value).toBe('ORD-12345');
    });

    it('should show search term in active filters', async () => {
      renderWithStore(<OrderFilters />, store);

      const searchInput = screen.getByLabelText(/search order number/i);
      fireEvent.change(searchInput, { target: { value: 'ORD-12345' } });

      await waitFor(() => {
        expect(screen.getByText(/order: ord-12345/i)).toBeInTheDocument();
      });
    });

    it('should clear search when clicking delete on search chip', async () => {
      renderWithStore(<OrderFilters />, store);

      const searchInput = screen.getByLabelText(/search order number/i);
      fireEvent.change(searchInput, { target: { value: 'ORD-12345' } });

      await waitFor(() => {
        expect(screen.getByText(/order: ord-12345/i)).toBeInTheDocument();
      });

      const deleteButton = screen.getByText(/order: ord-12345/i).parentElement.querySelector('[data-testid="CancelIcon"]');
      if (deleteButton) {
        fireEvent.click(deleteButton);
      }

      await waitFor(() => {
        expect(searchInput.value).toBe('');
      });
    });
  });

  describe('Status Filter', () => {
    it('should update status filter on selection', async () => {
      renderWithStore(<OrderFilters />, store);

      const statusSelect = screen.getByLabelText(/status/i);
      fireEvent.mouseDown(statusSelect);

      const pendingOption = await screen.findByText('Pending');
      fireEvent.click(pendingOption);

      await waitFor(() => {
        const state = store.getState();
        expect(state.orders.filters.status).toBe('pending');
      });
    });

    it('should show all status options', async () => {
      renderWithStore(<OrderFilters />, store);

      const statusSelect = screen.getByLabelText(/status/i);
      fireEvent.mouseDown(statusSelect);

      await waitFor(() => {
        expect(screen.getByText('All Status')).toBeInTheDocument();
        expect(screen.getByText('Pending')).toBeInTheDocument();
        expect(screen.getByText('Confirmed')).toBeInTheDocument();
        expect(screen.getByText('Processing')).toBeInTheDocument();
        expect(screen.getByText('Shipped')).toBeInTheDocument();
        expect(screen.getByText('Delivered')).toBeInTheDocument();
        expect(screen.getByText('Cancelled')).toBeInTheDocument();
      });
    });

    it('should show status in active filters when selected', async () => {
      renderWithStore(<OrderFilters />, store);

      const statusSelect = screen.getByLabelText(/status/i);
      fireEvent.mouseDown(statusSelect);

      const shippedOption = await screen.findByText('Shipped');
      fireEvent.click(shippedOption);

      await waitFor(() => {
        expect(screen.getByText(/status: shipped/i)).toBeInTheDocument();
      });
    });
  });

  describe('Payment Method Filter', () => {
    it('should update payment method filter on selection', async () => {
      renderWithStore(<OrderFilters />, store);

      const paymentSelect = screen.getByLabelText(/payment method/i);
      fireEvent.mouseDown(paymentSelect);

      const chapaOption = await screen.findByText('Chapa');
      fireEvent.click(chapaOption);

      await waitFor(() => {
        const state = store.getState();
        expect(state.orders.filters.paymentMethod).toBe('chapa');
      });
    });

    it('should show all payment method options', async () => {
      renderWithStore(<OrderFilters />, store);

      const paymentSelect = screen.getByLabelText(/payment method/i);
      fireEvent.mouseDown(paymentSelect);

      await waitFor(() => {
        expect(screen.getByText('All Methods')).toBeInTheDocument();
        expect(screen.getByText('Chapa')).toBeInTheDocument();
        expect(screen.getByText('Cash on Delivery')).toBeInTheDocument();
        expect(screen.getByText('Bank Transfer')).toBeInTheDocument();
      });
    });

    it('should show payment method in active filters when selected', async () => {
      renderWithStore(<OrderFilters />, store);

      const paymentSelect = screen.getByLabelText(/payment method/i);
      fireEvent.mouseDown(paymentSelect);

      const codOption = await screen.findByText('Cash on Delivery');
      fireEvent.click(codOption);

      await waitFor(() => {
        expect(screen.getByText(/payment: cash on delivery/i)).toBeInTheDocument();
      });
    });
  });

  describe('Date Range Filter', () => {
    it('should update start date on change', async () => {
      renderWithStore(<OrderFilters />, store);

      const startDateInput = screen.getByLabelText(/start date/i);
      fireEvent.change(startDateInput, { target: { value: '2024-01-01' } });

      await waitFor(() => {
        const state = store.getState();
        expect(state.orders.filters.dateRange.start).toBeTruthy();
      });
    });

    it('should update end date on change', async () => {
      renderWithStore(<OrderFilters />, store);

      const endDateInput = screen.getByLabelText(/end date/i);
      fireEvent.change(endDateInput, { target: { value: '2024-12-31' } });

      await waitFor(() => {
        const state = store.getState();
        expect(state.orders.filters.dateRange.end).toBeTruthy();
      });
    });

    it('should show start date in active filters', async () => {
      renderWithStore(<OrderFilters />, store);

      const startDateInput = screen.getByLabelText(/start date/i);
      fireEvent.change(startDateInput, { target: { value: '2024-01-01' } });

      await waitFor(() => {
        expect(screen.getByText(/from: jan 01, 2024/i)).toBeInTheDocument();
      });
    });

    it('should show end date in active filters', async () => {
      renderWithStore(<OrderFilters />, store);

      const endDateInput = screen.getByLabelText(/end date/i);
      fireEvent.change(endDateInput, { target: { value: '2024-12-31' } });

      await waitFor(() => {
        expect(screen.getByText(/to: dec 31, 2024/i)).toBeInTheDocument();
      });
    });
  });

  describe('Clear Filters', () => {
    it('should show clear all button when filters are active', async () => {
      renderWithStore(<OrderFilters />, store);

      const statusSelect = screen.getByLabelText(/status/i);
      fireEvent.mouseDown(statusSelect);

      const pendingOption = await screen.findByText('Pending');
      fireEvent.click(pendingOption);

      await waitFor(() => {
        expect(screen.getByText(/clear all/i)).toBeInTheDocument();
      });
    });

    it('should show active filters count', async () => {
      renderWithStore(<OrderFilters />, store);

      const statusSelect = screen.getByLabelText(/status/i);
      fireEvent.mouseDown(statusSelect);

      const pendingOption = await screen.findByText('Pending');
      fireEvent.click(pendingOption);

      await waitFor(() => {
        expect(screen.getByText(/1 active/i)).toBeInTheDocument();
      });
    });

    it('should clear all filters when clicking clear all button', async () => {
      renderWithStore(<OrderFilters />, store);

      // Set multiple filters
      const searchInput = screen.getByLabelText(/search order number/i);
      fireEvent.change(searchInput, { target: { value: 'ORD-12345' } });

      const statusSelect = screen.getByLabelText(/status/i);
      fireEvent.mouseDown(statusSelect);
      const pendingOption = await screen.findByText('Pending');
      fireEvent.click(pendingOption);

      await waitFor(() => {
        expect(screen.getByText(/clear all/i)).toBeInTheDocument();
      });

      const clearButton = screen.getByText(/clear all/i);
      fireEvent.click(clearButton);

      await waitFor(() => {
        const state = store.getState();
        expect(state.orders.filters.status).toBeNull();
        expect(state.orders.filters.paymentMethod).toBeNull();
        expect(state.orders.filters.dateRange.start).toBeNull();
        expect(state.orders.filters.dateRange.end).toBeNull();
        expect(searchInput.value).toBe('');
      });
    });

    it('should clear individual filter when clicking chip delete', async () => {
      renderWithStore(<OrderFilters />, store);

      const statusSelect = screen.getByLabelText(/status/i);
      fireEvent.mouseDown(statusSelect);

      const pendingOption = await screen.findByText('Pending');
      fireEvent.click(pendingOption);

      await waitFor(() => {
        expect(screen.getByText(/status: pending/i)).toBeInTheDocument();
      });

      const chipDeleteButton = screen.getByText(/status: pending/i).parentElement.querySelector('[data-testid="CancelIcon"]');
      if (chipDeleteButton) {
        fireEvent.click(chipDeleteButton);
      }

      await waitFor(() => {
        const state = store.getState();
        expect(state.orders.filters.status).toBeNull();
      });
    });
  });

  describe('Multiple Filters', () => {
    it('should handle multiple active filters correctly', async () => {
      renderWithStore(<OrderFilters />, store);

      // Set search
      const searchInput = screen.getByLabelText(/search order number/i);
      fireEvent.change(searchInput, { target: { value: 'ORD-12345' } });

      // Set status
      const statusSelect = screen.getByLabelText(/status/i);
      fireEvent.mouseDown(statusSelect);
      const pendingOption = await screen.findByText('Pending');
      fireEvent.click(pendingOption);

      // Set payment method
      const paymentSelect = screen.getByLabelText(/payment method/i);
      fireEvent.mouseDown(paymentSelect);
      const chapaOption = await screen.findByText('Chapa');
      fireEvent.click(chapaOption);

      await waitFor(() => {
        expect(screen.getByText(/3 active/i)).toBeInTheDocument();
        expect(screen.getByText(/order: ord-12345/i)).toBeInTheDocument();
        expect(screen.getByText(/status: pending/i)).toBeInTheDocument();
        expect(screen.getByText(/payment: chapa/i)).toBeInTheDocument();
      });
    });
  });

  describe('Accessibility', () => {
    it('should have proper labels for all inputs', () => {
      renderWithStore(<OrderFilters />, store);

      expect(screen.getByLabelText(/search order number/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/status/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/payment method/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/start date/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/end date/i)).toBeInTheDocument();
    });

    it('should have proper ARIA attributes', () => {
      renderWithStore(<OrderFilters />, store);

      const searchInput = screen.getByLabelText(/search order number/i);
      expect(searchInput).toHaveAttribute('type', 'text');

      const startDateInput = screen.getByLabelText(/start date/i);
      expect(startDateInput).toHaveAttribute('type', 'date');

      const endDateInput = screen.getByLabelText(/end date/i);
      expect(endDateInput).toHaveAttribute('type', 'date');
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty search input', () => {
      renderWithStore(<OrderFilters />, store);

      const searchInput = screen.getByLabelText(/search order number/i);
      fireEvent.change(searchInput, { target: { value: '' } });

      expect(searchInput.value).toBe('');
    });

    it('should handle clearing status filter by selecting "All Status"', async () => {
      renderWithStore(<OrderFilters />, store);

      const statusSelect = screen.getByLabelText(/status/i);
      
      // First select a status
      fireEvent.mouseDown(statusSelect);
      const pendingOption = await screen.findByText('Pending');
      fireEvent.click(pendingOption);

      await waitFor(() => {
        const state = store.getState();
        expect(state.orders.filters.status).toBe('pending');
      });

      // Then select "All Status"
      fireEvent.mouseDown(statusSelect);
      const allStatusOption = await screen.findByText('All Status');
      fireEvent.click(allStatusOption);

      await waitFor(() => {
        const state = store.getState();
        expect(state.orders.filters.status).toBeNull();
      });
    });

    it('should handle date range constraints', () => {
      renderWithStore(<OrderFilters />, store);

      const startDateInput = screen.getByLabelText(/start date/i);
      const endDateInput = screen.getByLabelText(/end date/i);

      fireEvent.change(startDateInput, { target: { value: '2024-01-01' } });

      // End date should have min constraint
      expect(endDateInput).toHaveAttribute('min');
    });
  });
});
