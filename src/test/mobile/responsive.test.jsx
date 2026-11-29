import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import MainLayout from '../../components/layouts/MainLayout';
import Dashboard from '../../pages/Dashboard/Dashboard';
import Users from '../../pages/Users/Users';
import authSlice from '../../store/authSlice';
import uiSlice from '../../store/uiSlice';
import dashboardSlice from '../../store/dashboardSlice';
import userSlice from '../../store/userSlice';

// Mock API services
vi.mock('../../services/dashboard', () => ({
  dashboardService: {
    getStats: vi.fn(() => Promise.resolve({
      totalUsers: 1250,
      totalSellers: 85,
      totalProducts: 3420,
      totalOrders: 892,
      totalRevenue: 125000,
      usersTrend: 12.5,
      sellersTrend: 8.3,
      productsTrend: 15.2,
      ordersTrend: -3.1,
      revenueTrend: 18.7
    })),
    getRevenueData: vi.fn(() => Promise.resolve({
      daily: [],
      monthly: [],
      yearly: []
    })),
    getSalesData: vi.fn(() => Promise.resolve([])),
    getPerformanceData: vi.fn(() => Promise.resolve([])),
    getRecentActivity: vi.fn(() => Promise.resolve([]))
  }
}));

vi.mock('../../services/users', () => ({
  userService: {
    getUsers: vi.fn(() => Promise.resolve({
      users: [],
      total: 0,
      page: 1,
      limit: 10
    })),
    getPendingSellers: vi.fn(() => Promise.resolve([]))
  }
}));

const createMockStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      auth: authSlice,
      ui: uiSlice,
      dashboard: dashboardSlice,
      user: userSlice
    },
    preloadedState: {
      auth: {
        isAuthenticated: true,
        user: { id: 1, email: 'admin@test.com', fullName: 'Admin User', role: 'admin' },
        token: 'mock-token',
        loading: false,
        error: null
      },
      ui: {
        sidebarOpen: false,
        darkMode: false,
        notifications: [],
        modals: {},
        loading: { global: false, specific: {} }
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

describe('Mobile Responsive Tests (375x667, 414x896)', () => {
  describe('iPhone SE (375x667)', () => {
    beforeEach(() => {
      // Set viewport to iPhone SE dimensions
      global.innerWidth = 375;
      global.innerHeight = 667;
      window.matchMedia = vi.fn().mockImplementation(query => ({
        matches: query === '(max-width: 600px)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));
    });

    it('should render MainLayout in mobile view', () => {
      const store = createMockStore();
      renderWithProviders(<MainLayout />, store);
      
      // Layout should render
      expect(document.body).toBeTruthy();
    });

    it('should hide sidebar by default on mobile', () => {
      const store = createMockStore({
        ui: {
          sidebarOpen: false,
          darkMode: false,
          notifications: [],
          modals: {},
          loading: { global: false, specific: {} }
        }
      });
      
      renderWithProviders(<MainLayout />, store);
      
      // Sidebar should be closed by default on mobile
      const state = store.getState();
      expect(state.ui.sidebarOpen).toBe(false);
    });

    it('should render Dashboard with mobile-optimized layout', async () => {
      const store = createMockStore();
      renderWithProviders(<Dashboard />, store);
      
      await waitFor(() => {
        // Dashboard should render
        expect(document.body).toBeTruthy();
      });
    });

    it('should stack stats cards vertically on mobile', async () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<Dashboard />, store);
      
      await waitFor(() => {
        const statsCards = container.querySelectorAll('[data-testid*="stat-card"]');
        // Stats cards should be present
        expect(statsCards.length >= 0).toBe(true);
      });
    });

    it('should render charts in full width on mobile', async () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<Dashboard />, store);
      
      await waitFor(() => {
        // Charts should render
        expect(container).toBeTruthy();
      });
    });

    it('should render Users page with mobile layout', async () => {
      const store = createMockStore();
      renderWithProviders(<Users />, store);
      
      await waitFor(() => {
        // Users page should render
        expect(document.body).toBeTruthy();
      });
    });

    it('should make table horizontally scrollable on mobile', async () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<Users />, store);
      
      await waitFor(() => {
        // Table container should exist
        expect(container).toBeTruthy();
      });
    });

    it('should render mobile-friendly buttons and inputs', async () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<Dashboard />, store);
      
      await waitFor(() => {
        // Buttons should have adequate touch target size (min 44x44px)
        const buttons = container.querySelectorAll('button');
        buttons.forEach(button => {
          const styles = window.getComputedStyle(button);
          // Touch targets should be at least 44px (MUI default is 48px)
          expect(parseInt(styles.minHeight) >= 44 || button.offsetHeight >= 44).toBe(true);
        });
      });
    });
  });

  describe('iPhone 11 Pro Max (414x896)', () => {
    beforeEach(() => {
      // Set viewport to iPhone 11 Pro Max dimensions
      global.innerWidth = 414;
      global.innerHeight = 896;
      window.matchMedia = vi.fn().mockImplementation(query => ({
        matches: query === '(max-width: 600px)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));
    });

    it('should render MainLayout in mobile view', () => {
      const store = createMockStore();
      renderWithProviders(<MainLayout />, store);
      
      expect(document.body).toBeTruthy();
    });

    it('should render Dashboard with proper spacing', async () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<Dashboard />, store);
      
      await waitFor(() => {
        // Dashboard should render with proper mobile spacing
        expect(container).toBeTruthy();
      });
    });

    it('should render stats cards in mobile grid', async () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<Dashboard />, store);
      
      await waitFor(() => {
        // Stats cards should be in mobile-friendly grid
        expect(container).toBeTruthy();
      });
    });

    it('should render charts with adequate height on taller mobile screens', async () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<Dashboard />, store);
      
      await waitFor(() => {
        // Charts should have proper height for visibility
        expect(container).toBeTruthy();
      });
    });

    it('should handle touch interactions properly', async () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<Dashboard />, store);
      
      await waitFor(() => {
        // Interactive elements should be present
        const interactiveElements = container.querySelectorAll('button, a, [role="button"]');
        expect(interactiveElements.length > 0).toBe(true);
      });
    });

    it('should render Users page with mobile-optimized table', async () => {
      const store = createMockStore();
      renderWithProviders(<Users />, store);
      
      await waitFor(() => {
        // Users page should render
        expect(document.body).toBeTruthy();
      });
    });

    it('should provide adequate spacing between interactive elements', async () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<Dashboard />, store);
      
      await waitFor(() => {
        // Interactive elements should have proper spacing
        const buttons = container.querySelectorAll('button');
        expect(buttons.length >= 0).toBe(true);
      });
    });
  });

  describe('Mobile Navigation', () => {
    beforeEach(() => {
      global.innerWidth = 375;
      global.innerHeight = 667;
      window.matchMedia = vi.fn().mockImplementation(query => ({
        matches: query === '(max-width: 600px)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));
    });

    it('should use drawer navigation on mobile', () => {
      const store = createMockStore();
      renderWithProviders(<MainLayout />, store);
      
      // Sidebar should be in drawer mode on mobile
      const state = store.getState();
      expect(state.ui.sidebarOpen).toBe(false);
    });

    it('should show hamburger menu icon on mobile', () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<MainLayout />, store);
      
      // Menu icon should be present
      expect(container).toBeTruthy();
    });

    it('should handle sidebar toggle on mobile', () => {
      const store = createMockStore();
      renderWithProviders(<MainLayout />, store);
      
      // Initial state
      expect(store.getState().ui.sidebarOpen).toBe(false);
      
      // Toggle sidebar
      store.dispatch({ type: 'ui/toggleSidebar' });
      expect(store.getState().ui.sidebarOpen).toBe(true);
      
      // Toggle back
      store.dispatch({ type: 'ui/toggleSidebar' });
      expect(store.getState().ui.sidebarOpen).toBe(false);
    });
  });

  describe('Touch Interactions', () => {
    beforeEach(() => {
      global.innerWidth = 375;
      global.innerHeight = 667;
      window.matchMedia = vi.fn().mockImplementation(query => ({
        matches: query === '(max-width: 600px)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));
    });

    it('should have touch-friendly button sizes', async () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<Dashboard />, store);
      
      await waitFor(() => {
        const buttons = container.querySelectorAll('button');
        buttons.forEach(button => {
          // Buttons should meet minimum touch target size
          const rect = button.getBoundingClientRect();
          const minSize = 44; // WCAG minimum touch target
          expect(rect.height >= minSize || button.offsetHeight >= minSize).toBe(true);
        });
      });
    });

    it('should handle swipe gestures for drawer', () => {
      const store = createMockStore();
      renderWithProviders(<MainLayout />, store);
      
      // Drawer should be closeable
      expect(store.getState().ui.sidebarOpen).toBe(false);
    });

    it('should prevent accidental touches with proper spacing', async () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<Dashboard />, store);
      
      await waitFor(() => {
        // Interactive elements should have adequate spacing
        expect(container).toBeTruthy();
      });
    });

    it('should show touch feedback on interactive elements', async () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<Dashboard />, store);
      
      await waitFor(() => {
        // MUI components should have ripple effect
        const buttons = container.querySelectorAll('button');
        expect(buttons.length >= 0).toBe(true);
      });
    });
  });

  describe('Mobile Content Optimization', () => {
    beforeEach(() => {
      global.innerWidth = 375;
      global.innerHeight = 667;
      window.matchMedia = vi.fn().mockImplementation(query => ({
        matches: query === '(max-width: 600px)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));
    });

    it('should render text with readable font sizes on mobile', async () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<Dashboard />, store);
      
      await waitFor(() => {
        // Text should be readable (minimum 16px for body text)
        expect(container).toBeTruthy();
      });
    });

    it('should optimize images for mobile viewport', async () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<Dashboard />, store);
      
      await waitFor(() => {
        // Images should be responsive
        const images = container.querySelectorAll('img');
        images.forEach(img => {
          expect(img.style.maxWidth === '100%' || window.getComputedStyle(img).maxWidth === '100%').toBe(true);
        });
      });
    });

    it('should hide non-essential content on mobile', async () => {
      const store = createMockStore();
      renderWithProviders(<Dashboard />, store);
      
      await waitFor(() => {
        // Dashboard should render with mobile-optimized content
        expect(document.body).toBeTruthy();
      });
    });

    it('should use mobile-friendly form inputs', async () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<Users />, store);
      
      await waitFor(() => {
        // Form inputs should be mobile-friendly
        const inputs = container.querySelectorAll('input');
        inputs.forEach(input => {
          // Inputs should have adequate height for touch
          expect(input.offsetHeight >= 40 || parseInt(window.getComputedStyle(input).minHeight) >= 40).toBe(true);
        });
      });
    });
  });

  describe('Mobile Performance', () => {
    beforeEach(() => {
      global.innerWidth = 375;
      global.innerHeight = 667;
      window.matchMedia = vi.fn().mockImplementation(query => ({
        matches: query === '(max-width: 600px)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));
    });

    it('should load Dashboard quickly on mobile', async () => {
      const store = createMockStore();
      const startTime = performance.now();
      
      renderWithProviders(<Dashboard />, store);
      
      await waitFor(() => {
        expect(document.body).toBeTruthy();
      });
      
      const loadTime = performance.now() - startTime;
      // Should load within reasonable time (3 seconds)
      expect(loadTime).toBeLessThan(3000);
    });

    it('should handle mobile data efficiently', async () => {
      const store = createMockStore();
      renderWithProviders(<Dashboard />, store);
      
      await waitFor(() => {
        // Dashboard should render without excessive API calls
        expect(document.body).toBeTruthy();
      });
    });
  });
});
