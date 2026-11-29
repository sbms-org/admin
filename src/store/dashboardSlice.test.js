import { configureStore } from '@reduxjs/toolkit';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import dashboardReducer, { 
  fetchDashboardStats, 
  fetchDashboardOverview,
  clearDashboardError,
  resetDashboard
} from './dashboardSlice';
import { dashboardService } from '../services/dashboard';

// Mock the dashboard service
vi.mock('../services/dashboard');

describe('dashboardSlice', () => {
  let store;

  beforeEach(() => {
    store = configureStore({
      reducer: {
        dashboard: dashboardReducer
      }
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('initial state', () => {
    it('should have correct initial state', () => {
      const state = store.getState().dashboard;
      
      expect(state.loading).toBe(false);
      expect(state.error).toBe(null);
      expect(state.lastUpdated).toBe(null);
      expect(state.stats).toEqual({
        totalUsers: 0,
        totalSellers: 0,
        totalProducts: 0,
        totalOrders: 0,
        totalRevenue: 0,
        usersTrend: { value: 0, direction: 'up' },
        sellersTrend: { value: 0, direction: 'up' },
        productsTrend: { value: 0, direction: 'up' },
        ordersTrend: { value: 0, direction: 'up' },
        revenueTrend: { value: 0, direction: 'up' }
      });
      expect(state.overview).toEqual({
        pendingApprovals: {
          sellers: 0,
          products: 0,
          total: 0
        },
        recentOrders: 0,
        revenueByStatus: []
      });
    });
  });

  describe('fetchDashboardStats', () => {
    it('should handle successful stats fetch', async () => {
      const mockStats = {
        totalUsers: 150,
        totalSellers: 25,
        totalProducts: 500,
        totalOrders: 300,
        totalRevenue: 50000,
        usersTrend: { value: 12.5, direction: 'up' },
        sellersTrend: { value: 8.3, direction: 'up' },
        productsTrend: { value: 15.2, direction: 'up' },
        ordersTrend: { value: 5.7, direction: 'down' },
        revenueTrend: { value: 20.1, direction: 'up' }
      };

      dashboardService.getStats.mockResolvedValue({
        success: true,
        data: mockStats
      });

      await store.dispatch(fetchDashboardStats());
      const state = store.getState().dashboard;

      expect(state.loading).toBe(false);
      expect(state.error).toBe(null);
      expect(state.stats).toEqual(mockStats);
      expect(state.lastUpdated).toBeTruthy();
    });

    it('should handle stats fetch failure', async () => {
      const errorMessage = 'Failed to fetch dashboard stats';
      
      dashboardService.getStats.mockRejectedValue({
        response: {
          data: {
            message: errorMessage
          }
        }
      });

      await store.dispatch(fetchDashboardStats());
      const state = store.getState().dashboard;

      expect(state.loading).toBe(false);
      expect(state.error).toBe(errorMessage);
    });

    it('should set loading to true while fetching', () => {
      dashboardService.getStats.mockImplementation(() => new Promise(() => {}));
      
      store.dispatch(fetchDashboardStats());
      const state = store.getState().dashboard;

      expect(state.loading).toBe(true);
      expect(state.error).toBe(null);
    });
  });

  describe('fetchDashboardOverview', () => {
    it('should handle successful overview fetch', async () => {
      const mockOverview = {
        pendingApprovals: {
          sellers: 5,
          products: 12,
          total: 17
        },
        recentOrders: 45,
        revenueByStatus: [
          { status: 'completed', total: 25000 },
          { status: 'processing', total: 8000 },
          { status: 'pending', total: 3000 }
        ]
      };

      dashboardService.getOverview.mockResolvedValue({
        success: true,
        data: mockOverview
      });

      await store.dispatch(fetchDashboardOverview());
      const state = store.getState().dashboard;

      expect(state.loading).toBe(false);
      expect(state.error).toBe(null);
      expect(state.overview).toEqual(mockOverview);
    });

    it('should handle overview fetch failure', async () => {
      const errorMessage = 'Failed to fetch dashboard overview';
      
      dashboardService.getOverview.mockRejectedValue({
        response: {
          data: {
            message: errorMessage
          }
        }
      });

      await store.dispatch(fetchDashboardOverview());
      const state = store.getState().dashboard;

      expect(state.loading).toBe(false);
      expect(state.error).toBe(errorMessage);
    });
  });

  describe('reducers', () => {
    it('should clear dashboard error', () => {
      // Set an error first
      store.dispatch({ 
        type: fetchDashboardStats.rejected.type, 
        payload: 'Test error' 
      });
      
      expect(store.getState().dashboard.error).toBe('Test error');
      
      // Clear the error
      store.dispatch(clearDashboardError());
      
      expect(store.getState().dashboard.error).toBe(null);
    });

    it('should reset dashboard to initial state', () => {
      // Modify state
      store.dispatch({ 
        type: fetchDashboardStats.fulfilled.type, 
        payload: {
          totalUsers: 100,
          totalSellers: 20,
          totalProducts: 300,
          totalOrders: 150,
          totalRevenue: 30000,
          usersTrend: { value: 10, direction: 'up' },
          sellersTrend: { value: 5, direction: 'up' },
          productsTrend: { value: 15, direction: 'up' },
          ordersTrend: { value: 8, direction: 'up' },
          revenueTrend: { value: 12, direction: 'up' }
        }
      });
      
      expect(store.getState().dashboard.stats.totalUsers).toBe(100);
      
      // Reset
      store.dispatch(resetDashboard());
      
      const state = store.getState().dashboard;
      expect(state.stats.totalUsers).toBe(0);
      expect(state.loading).toBe(false);
      expect(state.error).toBe(null);
      expect(state.lastUpdated).toBe(null);
    });
  });
});

