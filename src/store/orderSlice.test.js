import { describe, it, expect, beforeEach, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import orderReducer, {
  setFilters,
  setPagination,
  setSelectedOrder,
  clearError,
  fetchOrders
} from './orderSlice';
import { orderService } from '../services/orders';

// Mock the order service
vi.mock('../services/orders');

describe('orderSlice', () => {
  let store;

  beforeEach(() => {
    store = configureStore({
      reducer: {
        orders: orderReducer
      }
    });
    vi.clearAllMocks();
  });

  describe('initial state', () => {
    it('should have correct initial state', () => {
      const state = store.getState().orders;
      expect(state).toEqual({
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
      });
    });
  });

  describe('reducers', () => {
    it('should handle setFilters', () => {
      store.dispatch(setFilters({ status: 'pending', paymentMethod: 'chapa' }));
      const state = store.getState().orders;
      expect(state.filters.status).toBe('pending');
      expect(state.filters.paymentMethod).toBe('chapa');
      expect(state.filters.dateRange).toEqual({ start: null, end: null });
    });

    it('should handle setFilters with date range', () => {
      const dateRange = { start: new Date('2024-01-01'), end: new Date('2024-01-31') };
      store.dispatch(setFilters({ dateRange }));
      const state = store.getState().orders;
      expect(state.filters.dateRange).toEqual(dateRange);
    });

    it('should merge filters without overwriting unspecified fields', () => {
      store.dispatch(setFilters({ status: 'pending' }));
      store.dispatch(setFilters({ paymentMethod: 'chapa' }));
      const state = store.getState().orders;
      expect(state.filters.status).toBe('pending');
      expect(state.filters.paymentMethod).toBe('chapa');
    });

    it('should handle setPagination', () => {
      store.dispatch(setPagination({ page: 2, limit: 25 }));
      const state = store.getState().orders;
      expect(state.pagination.page).toBe(2);
      expect(state.pagination.limit).toBe(25);
      expect(state.pagination.total).toBe(0); // Should not change
    });

    it('should merge pagination without overwriting unspecified fields', () => {
      store.dispatch(setPagination({ page: 3 }));
      const state = store.getState().orders;
      expect(state.pagination.page).toBe(3);
      expect(state.pagination.limit).toBe(10); // Should remain default
    });

    it('should handle setSelectedOrder', () => {
      const order = { 
        id: 1, 
        orderNumber: 'ORD-001', 
        customer: 'John Doe',
        total: 100.00
      };
      store.dispatch(setSelectedOrder(order));
      const state = store.getState().orders;
      expect(state.selectedOrder).toEqual(order);
    });

    it('should handle setSelectedOrder with null', () => {
      // First set an order
      store.dispatch(setSelectedOrder({ id: 1, orderNumber: 'ORD-001' }));
      expect(store.getState().orders.selectedOrder).not.toBeNull();
      
      // Then clear it
      store.dispatch(setSelectedOrder(null));
      expect(store.getState().orders.selectedOrder).toBeNull();
    });

    it('should handle clearError', () => {
      // First set an error
      store.dispatch({ type: 'orders/fetchOrders/rejected', payload: 'Test error' });
      expect(store.getState().orders.error).toBe('Test error');
      
      // Then clear it
      store.dispatch(clearError());
      expect(store.getState().orders.error).toBeNull();
    });
  });

  describe('async thunks', () => {
    describe('fetchOrders', () => {
      it('should fetch orders successfully with orders array in response', async () => {
        const mockOrders = [
          { id: 1, orderNumber: 'ORD-001', customer: 'John Doe', total: 100.00 },
          { id: 2, orderNumber: 'ORD-002', customer: 'Jane Smith', total: 200.00 }
        ];
        orderService.getOrders.mockResolvedValue({ orders: mockOrders, total: 2 });

        await store.dispatch(fetchOrders({ page: 1, limit: 10 }));
        
        const state = store.getState().orders;
        expect(state.orders).toEqual(mockOrders);
        expect(state.pagination.total).toBe(2);
        expect(state.loading).toBe(false);
        expect(state.error).toBeNull();
      });

      it('should fetch orders successfully with direct array response', async () => {
        const mockOrders = [
          { id: 1, orderNumber: 'ORD-001' },
          { id: 2, orderNumber: 'ORD-002' },
          { id: 3, orderNumber: 'ORD-003' }
        ];
        orderService.getOrders.mockResolvedValue(mockOrders);

        await store.dispatch(fetchOrders({ page: 1, limit: 10 }));
        
        const state = store.getState().orders;
        expect(state.orders).toEqual(mockOrders);
        expect(state.pagination.total).toBe(3); // Should use array length
        expect(state.loading).toBe(false);
      });

      it('should handle fetch orders with filters', async () => {
        const mockOrders = [
          { id: 1, orderNumber: 'ORD-001', status: 'pending' }
        ];
        orderService.getOrders.mockResolvedValue({ orders: mockOrders, total: 1 });

        const params = {
          page: 1,
          limit: 10,
          status: 'pending',
          paymentMethod: 'chapa'
        };
        await store.dispatch(fetchOrders(params));
        
        expect(orderService.getOrders).toHaveBeenCalledWith(params);
        const state = store.getState().orders;
        expect(state.orders).toEqual(mockOrders);
      });

      it('should handle fetch orders error', async () => {
        const errorMessage = 'Failed to fetch orders';
        orderService.getOrders.mockRejectedValue({
          response: { data: { message: errorMessage } }
        });

        await store.dispatch(fetchOrders({ page: 1, limit: 10 }));
        
        const state = store.getState().orders;
        expect(state.loading).toBe(false);
        expect(state.error).toBe(errorMessage);
        expect(state.orders).toEqual([]); // Should remain empty
      });

      it('should handle fetch orders error without response message', async () => {
        orderService.getOrders.mockRejectedValue(new Error('Network error'));

        await store.dispatch(fetchOrders({ page: 1, limit: 10 }));
        
        const state = store.getState().orders;
        expect(state.error).toBe('Failed to fetch orders');
      });

      it('should set loading state while fetching', () => {
        orderService.getOrders.mockImplementation(() => new Promise(() => {}));
        
        store.dispatch(fetchOrders({ page: 1, limit: 10 }));
        
        const state = store.getState().orders;
        expect(state.loading).toBe(true);
        expect(state.error).toBeNull();
      });

      it('should clear error on new fetch attempt', async () => {
        // First failed fetch
        orderService.getOrders.mockRejectedValue({
          response: { data: { message: 'Error' } }
        });
        await store.dispatch(fetchOrders({ page: 1, limit: 10 }));
        expect(store.getState().orders.error).toBe('Error');

        // Second fetch should clear error
        orderService.getOrders.mockImplementation(() => new Promise(() => {}));
        store.dispatch(fetchOrders({ page: 1, limit: 10 }));
        
        const state = store.getState().orders;
        expect(state.error).toBeNull();
      });

      it('should handle empty orders response', async () => {
        orderService.getOrders.mockResolvedValue([]);

        await store.dispatch(fetchOrders({ page: 1, limit: 10 }));
        
        const state = store.getState().orders;
        expect(state.orders).toEqual([]);
        expect(state.pagination.total).toBe(0);
        expect(state.loading).toBe(false);
      });

      it('should handle pagination parameters', async () => {
        const mockOrders = Array.from({ length: 25 }, (_, i) => ({
          id: i + 1,
          orderNumber: `ORD-${String(i + 1).padStart(3, '0')}`
        }));
        orderService.getOrders.mockResolvedValue({ orders: mockOrders.slice(0, 10), total: 25 });

        await store.dispatch(fetchOrders({ page: 1, limit: 10 }));
        
        const state = store.getState().orders;
        expect(state.orders).toHaveLength(10);
        expect(state.pagination.total).toBe(25);
      });

      it('should handle date range filter', async () => {
        const mockOrders = [{ id: 1, orderNumber: 'ORD-001' }];
        orderService.getOrders.mockResolvedValue({ orders: mockOrders, total: 1 });

        const params = {
          page: 1,
          limit: 10,
          startDate: '2024-01-01',
          endDate: '2024-01-31'
        };
        await store.dispatch(fetchOrders(params));
        
        expect(orderService.getOrders).toHaveBeenCalledWith(params);
      });
    });
  });

  describe('edge cases', () => {
    it('should handle multiple filter updates', () => {
      store.dispatch(setFilters({ status: 'pending' }));
      store.dispatch(setFilters({ paymentMethod: 'chapa' }));
      store.dispatch(setFilters({ status: 'completed' }));
      
      const state = store.getState().orders;
      expect(state.filters.status).toBe('completed');
      expect(state.filters.paymentMethod).toBe('chapa');
    });

    it('should handle resetting filters', () => {
      store.dispatch(setFilters({ status: 'pending', paymentMethod: 'chapa' }));
      store.dispatch(setFilters({ 
        status: null, 
        paymentMethod: null,
        dateRange: { start: null, end: null }
      }));
      
      const state = store.getState().orders;
      expect(state.filters).toEqual({
        status: null,
        dateRange: { start: null, end: null },
        paymentMethod: null
      });
    });

    it('should handle pagination reset', () => {
      store.dispatch(setPagination({ page: 5, limit: 50 }));
      store.dispatch(setPagination({ page: 1, limit: 10 }));
      
      const state = store.getState().orders;
      expect(state.pagination.page).toBe(1);
      expect(state.pagination.limit).toBe(10);
    });

    it('should handle concurrent fetch requests', async () => {
      const mockOrders1 = [{ id: 1, orderNumber: 'ORD-001' }];
      const mockOrders2 = [{ id: 2, orderNumber: 'ORD-002' }];
      
      orderService.getOrders
        .mockResolvedValueOnce({ orders: mockOrders1, total: 1 })
        .mockResolvedValueOnce({ orders: mockOrders2, total: 1 });

      await Promise.all([
        store.dispatch(fetchOrders({ page: 1 })),
        store.dispatch(fetchOrders({ page: 2 }))
      ]);
      
      // Last resolved should win
      const state = store.getState().orders;
      expect(state.orders).toBeDefined();
      expect(state.loading).toBe(false);
    });

    it('should preserve other state when updating filters', () => {
      // Setup initial state
      store.dispatch({
        type: 'orders/fetchOrders/fulfilled',
        payload: { orders: [{ id: 1 }], total: 1 }
      });
      store.dispatch(setSelectedOrder({ id: 1 }));
      
      // Update filters
      store.dispatch(setFilters({ status: 'pending' }));
      
      const state = store.getState().orders;
      expect(state.orders).toHaveLength(1);
      expect(state.selectedOrder).toEqual({ id: 1 });
    });
  });
});
