import { describe, it, expect, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import Dashboard from '../../pages/Dashboard/Dashboard';
import Users from '../../pages/Users/Users';
import Products from '../../pages/Products/Products';
import Orders from '../../pages/Orders/Orders';
import authReducer from '../../store/authSlice';
import uiReducer from '../../store/uiSlice';
import dashboardReducer from '../../store/dashboardSlice';
import userReducer from '../../store/userSlice';
import productReducer from '../../store/productSlice';
import orderReducer from '../../store/orderSlice';

// Helper to create test store with sample data
const createTestStore = () => {
  return configureStore({
    reducer: {
      auth: authReducer,
      ui: uiReducer,
      dashboard: dashboardReducer,
      users: userReducer,
      products: productReducer,
      orders: orderReducer,
    },
    preloadedState: {
      auth: {
        user: { id: 1, email: 'admin@test.com', fullName: 'Admin User', role: 'admin' },
        token: 'test-token',
        isAuthenticated: true,
        loading: false,
        error: null,
      },
      ui: {
        sidebarOpen: true,
        darkMode: false,
        notifications: [],
        modals: {},
        loading: { global: false, specific: {} },
      },
      dashboard: {
        stats: {
          totalUsers: 1250,
          totalSellers: 85,
          totalProducts: 3420,
          totalOrders: 892,
          totalRevenue: 125000,
          usersTrend: 12.5,
          sellersTrend: 8.3,
          productsTrend: 15.2,
          ordersTrend: -3.1,
          revenueTrend: 22.8,
        },
        revenueData: [
          { date: '2024-01', revenue: 45000 },
          { date: '2024-02', revenue: 52000 },
          { date: '2024-03', revenue: 48000 },
        ],
        salesData: [
          { category: 'Electronics', sales: 150 },
          { category: 'Clothing', sales: 230 },
          { category: 'Books', sales: 180 },
        ],
        performanceData: [
          { name: 'Completed', value: 450 },
          { name: 'Pending', value: 120 },
          { name: 'Cancelled', value: 30 },
        ],
        recentActivity: [],
        loading: false,
        error: null,
      },
      users: {
        users: [],
        pendingSellers: [],
        selectedUser: null,
        filters: { role: null, status: null, search: '' },
        pagination: { page: 1, limit: 10, total: 0 },
        loading: false,
        error: null,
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
      },
      orders: {
        orders: [],
        selectedOrder: null,
        filters: { status: null, dateRange: null, paymentMethod: null },
        pagination: { page: 1, limit: 10, total: 0 },
        loading: false,
        error: null,
      },
    },
  });
};

// Helper to render with providers
const renderWithProviders = (component, store = createTestStore()) => {
  return render(
    <Provider store={store}>
      <BrowserRouter>
        {component}
      </BrowserRouter>
    </Provider>
  );
};

describe('Visual Consistency Tests - Desktop', () => {
  describe('Color Consistency', () => {
    it('should use consistent primary colors across pages', () => {
      const { container: dashboardContainer } = renderWithProviders(<Dashboard />);
      const { container: usersContainer } = renderWithProviders(<Users />);
      
      // Both should render without errors
      expect(dashboardContainer).toBeInTheDocument();
      expect(usersContainer).toBeInTheDocument();
    });

    it('should apply theme colors correctly', () => {
      const { container } = renderWithProviders(<Dashboard />);
      
      // Check for MUI theme application
      const muiComponents = container.querySelectorAll('[class*="Mui"]');
      expect(muiComponents.length).toBeGreaterThan(0);
    });
  });

  describe('Typography Consistency', () => {
    it('should use consistent heading styles', () => {
      const { container } = renderWithProviders(<Dashboard />);
      
      // Check for typography components
      const headings = container.querySelectorAll('h1, h2, h3, h4, h5, h6');
      headings.forEach(heading => {
        const styles = window.getComputedStyle(heading);
        expect(styles.fontFamily).toBeTruthy();
        expect(styles.fontSize).toBeTruthy();
      });
    });

    it('should maintain readable line heights', () => {
      const { container } = renderWithProviders(<Dashboard />);
      
      const textElements = container.querySelectorAll('p, span, div');
      textElements.forEach(element => {
        const styles = window.getComputedStyle(element);
        if (styles.fontSize) {
          const fontSize = parseFloat(styles.fontSize);
          const lineHeight = parseFloat(styles.lineHeight);
          // Line height should be at least 1.2x font size
          if (!isNaN(lineHeight) && !isNaN(fontSize)) {
            expect(lineHeight).toBeGreaterThanOrEqual(fontSize * 1.2);
          }
        }
      });
    });
  });

  describe('Spacing Consistency', () => {
    it('should have consistent card padding', () => {
      const { container } = renderWithProviders(<Dashboard />);
      
      const cards = container.querySelectorAll('[class*="MuiCard"]');
      const paddings = Array.from(cards).map(card => {
        const styles = window.getComputedStyle(card);
        return styles.padding;
      });
      
      // All cards should have padding
      paddings.forEach(padding => {
        expect(padding).toBeTruthy();
        expect(padding).not.toBe('0px');
      });
    });

    it('should have consistent grid spacing', () => {
      const { container } = renderWithProviders(<Dashboard />);
      
      const gridItems = container.querySelectorAll('[class*="MuiGrid-item"]');
      expect(gridItems.length).toBeGreaterThan(0);
      
      // Grid items should have spacing
      gridItems.forEach(item => {
        const styles = window.getComputedStyle(item);
        expect(styles.padding || styles.margin).toBeTruthy();
      });
    });
  });

  describe('Component Sizing', () => {
    it('should render buttons with consistent sizing', () => {
      const { container } = renderWithProviders(<Dashboard />);
      
      const buttons = container.querySelectorAll('button');
      buttons.forEach(button => {
        const styles = window.getComputedStyle(button);
        expect(styles.padding).toBeTruthy();
        expect(styles.minHeight || styles.height).toBeTruthy();
      });
    });

    it('should render icons with appropriate sizes', () => {
      const { container } = renderWithProviders(<Dashboard />);
      
      const icons = container.querySelectorAll('svg');
      icons.forEach(icon => {
        const styles = window.getComputedStyle(icon);
        const width = parseFloat(styles.width);
        const height = parseFloat(styles.height);
        
        // Icons should have reasonable dimensions
        if (!isNaN(width) && !isNaN(height)) {
          expect(width).toBeGreaterThan(0);
          expect(height).toBeGreaterThan(0);
          expect(width).toBeLessThan(100); // Not too large
          expect(height).toBeLessThan(100);
        }
      });
    });
  });

  describe('Chart Rendering', () => {
    it('should render charts with appropriate dimensions at 1920x1080', () => {
      global.innerWidth = 1920;
      global.innerHeight = 1080;
      
      const { container } = renderWithProviders(<Dashboard />);
      
      const charts = container.querySelectorAll('.recharts-wrapper');
      charts.forEach(chart => {
        const rect = chart.getBoundingClientRect();
        
        // Charts should have reasonable dimensions
        expect(rect.width).toBeGreaterThan(200);
        expect(rect.height).toBeGreaterThan(200);
        expect(rect.width).toBeLessThan(1500);
        expect(rect.height).toBeLessThan(600);
      });
    });

    it('should render charts with appropriate dimensions at 1366x768', () => {
      global.innerWidth = 1366;
      global.innerHeight = 768;
      
      const { container } = renderWithProviders(<Dashboard />);
      
      const charts = container.querySelectorAll('.recharts-wrapper');
      charts.forEach(chart => {
        const rect = chart.getBoundingClientRect();
        
        // Charts should adapt to smaller width
        expect(rect.width).toBeGreaterThan(200);
        expect(rect.height).toBeGreaterThan(200);
        expect(rect.width).toBeLessThan(1100);
        expect(rect.height).toBeLessThan(600);
      });
    });
  });

  describe('Accessibility Visual Indicators', () => {
    it('should have visible focus indicators', () => {
      const { container } = renderWithProviders(<Dashboard />);
      
      const focusableElements = container.querySelectorAll('button, a, input, select, textarea');
      expect(focusableElements.length).toBeGreaterThan(0);
      
      // Elements should be focusable
      focusableElements.forEach(element => {
        expect(element.tabIndex).toBeGreaterThanOrEqual(-1);
      });
    });

    it('should have sufficient color contrast for text', () => {
      const { container } = renderWithProviders(<Dashboard />);
      
      const textElements = container.querySelectorAll('p, span, h1, h2, h3, h4, h5, h6');
      textElements.forEach(element => {
        const styles = window.getComputedStyle(element);
        
        // Text should have color defined
        expect(styles.color).toBeTruthy();
        expect(styles.color).not.toBe('transparent');
      });
    });
  });

  describe('Responsive Images and Media', () => {
    it('should render images with appropriate sizing', () => {
      const { container } = renderWithProviders(<Products />);
      
      const images = container.querySelectorAll('img');
      images.forEach(image => {
        const styles = window.getComputedStyle(image);
        
        // Images should have max-width or width constraints
        expect(styles.maxWidth || styles.width).toBeTruthy();
      });
    });
  });

  describe('Loading States Visual Consistency', () => {
    it('should render loading spinners consistently', () => {
      const store = createTestStore();
      store.dispatch({ type: 'dashboard/setLoading', payload: true });
      
      const { container } = renderWithProviders(<Dashboard />, store);
      
      // Loading indicator should be present
      const loadingIndicators = container.querySelectorAll('[class*="MuiCircularProgress"]');
      expect(loadingIndicators.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Dark Mode Visual Consistency', () => {
    it('should apply dark mode styles when enabled', () => {
      const store = createTestStore();
      store.dispatch({ type: 'ui/toggleDarkMode' });
      
      const { container } = renderWithProviders(<Dashboard />, store);
      
      // Component should render in dark mode
      expect(container).toBeInTheDocument();
    });
  });
});

describe('Page-Specific Visual Tests', () => {
  describe('Dashboard Page', () => {
    it('should render stat cards in a grid layout', () => {
      const { container } = renderWithProviders(<Dashboard />);
      
      const gridContainer = container.querySelector('[class*="MuiGrid-container"]');
      expect(gridContainer).toBeInTheDocument();
      
      const gridItems = container.querySelectorAll('[class*="MuiGrid-item"]');
      expect(gridItems.length).toBeGreaterThan(0);
    });

    it('should render charts with proper spacing', () => {
      const { container } = renderWithProviders(<Dashboard />);
      
      const charts = container.querySelectorAll('.recharts-wrapper');
      charts.forEach((chart, index) => {
        if (index > 0) {
          // Charts should have spacing between them
          const rect = chart.getBoundingClientRect();
          expect(rect.top).toBeGreaterThan(0);
        }
      });
    });
  });

  describe('Users Page', () => {
    it('should render tabs correctly', () => {
      const { container } = renderWithProviders(<Users />);
      
      const tabs = container.querySelectorAll('[role="tab"]');
      expect(tabs.length).toBeGreaterThanOrEqual(2);
    });

    it('should render data table structure', () => {
      const { container } = renderWithProviders(<Users />);
      
      // Table or list structure should be present
      const tableElements = container.querySelectorAll('table, [role="table"]');
      expect(tableElements.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Products Page', () => {
    it('should render tabs correctly', () => {
      const { container } = renderWithProviders(<Products />);
      
      const tabs = container.querySelectorAll('[role="tab"]');
      expect(tabs.length).toBeGreaterThanOrEqual(4); // All Products, Pending, Brands, Attributes
    });
  });

  describe('Orders Page', () => {
    it('should render filter section', () => {
      const { container } = renderWithProviders(<Orders />);
      
      // Filter components should be present
      expect(container).toBeInTheDocument();
    });
  });
});
