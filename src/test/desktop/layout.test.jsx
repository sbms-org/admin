import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import MainLayout from '../../components/layouts/MainLayout';
import Dashboard from '../../pages/Dashboard/Dashboard';
import authReducer from '../../store/authSlice';
import uiReducer from '../../store/uiSlice';
import dashboardReducer from '../../store/dashboardSlice';

// Mock window.matchMedia for responsive tests
const mockMatchMedia = (width) => {
  return (query) => ({
    matches: query.includes(`${width}px`),
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  });
};

// Helper to create test store
const createTestStore = () => {
  return configureStore({
    reducer: {
      auth: authReducer,
      ui: uiReducer,
      dashboard: dashboardReducer,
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
        revenueData: [],
        salesData: [],
        performanceData: [],
        recentActivity: [],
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

describe('Desktop Layout Tests - 1920x1080', () => {
  beforeEach(() => {
    // Set viewport to 1920x1080
    global.innerWidth = 1920;
    global.innerHeight = 1080;
    window.matchMedia = mockMatchMedia(1920);
  });

  describe('MainLayout Structure', () => {
    it('should render sidebar, header, and content area', () => {
      renderWithProviders(<MainLayout />);
      
      // Sidebar should be visible
      const sidebar = screen.getByRole('navigation');
      expect(sidebar).toBeInTheDocument();
      
      // Header should be present
      const header = document.querySelector('header');
      expect(header).toBeInTheDocument();
      
      // Main content area should be present
      const main = document.querySelector('main');
      expect(main).toBeInTheDocument();
    });

    it('should have sidebar with appropriate width', () => {
      renderWithProviders(<MainLayout />);
      
      const sidebar = screen.getByRole('navigation');
      const styles = window.getComputedStyle(sidebar);
      
      // Sidebar should have a defined width (typically 240-280px)
      expect(styles.width).toBeTruthy();
    });

    it('should display all navigation items', () => {
      renderWithProviders(<MainLayout />);
      
      // Check for main navigation items
      expect(screen.getByText(/dashboard/i)).toBeInTheDocument();
      expect(screen.getByText(/users/i)).toBeInTheDocument();
      expect(screen.getByText(/categories/i)).toBeInTheDocument();
      expect(screen.getByText(/products/i)).toBeInTheDocument();
      expect(screen.getByText(/orders/i)).toBeInTheDocument();
    });
  });

  describe('Dashboard Page Layout', () => {
    it('should render all 5 stat cards', () => {
      renderWithProviders(<Dashboard />);
      
      // Wait for stats to load and check for all cards
      expect(screen.getByText(/total users/i)).toBeInTheDocument();
      expect(screen.getByText(/total sellers/i)).toBeInTheDocument();
      expect(screen.getByText(/total products/i)).toBeInTheDocument();
      expect(screen.getByText(/total orders/i)).toBeInTheDocument();
      expect(screen.getByText(/total revenue/i)).toBeInTheDocument();
    });

    it('should display stat values correctly', () => {
      renderWithProviders(<Dashboard />);
      
      // Check if stat values are displayed
      expect(screen.getByText('1,250')).toBeInTheDocument(); // Total Users
      expect(screen.getByText('85')).toBeInTheDocument(); // Total Sellers
      expect(screen.getByText('3,420')).toBeInTheDocument(); // Total Products
      expect(screen.getByText('892')).toBeInTheDocument(); // Total Orders
    });

    it('should render charts section', () => {
      renderWithProviders(<Dashboard />);
      
      // Check for chart containers
      const chartContainers = document.querySelectorAll('.recharts-wrapper');
      expect(chartContainers.length).toBeGreaterThan(0);
    });

    it('should have proper grid layout for stats cards', () => {
      const { container } = renderWithProviders(<Dashboard />);
      
      // Check for grid container
      const gridContainer = container.querySelector('[class*="MuiGrid-container"]');
      expect(gridContainer).toBeInTheDocument();
    });
  });

  describe('Responsive Behavior at 1920x1080', () => {
    it('should keep sidebar open by default', () => {
      const store = createTestStore();
      renderWithProviders(<MainLayout />, store);
      
      const state = store.getState();
      expect(state.ui.sidebarOpen).toBe(true);
    });

    it('should not show mobile menu button', () => {
      renderWithProviders(<MainLayout />);
      
      // Mobile menu button should not be visible at desktop resolution
      const menuButtons = screen.queryAllByRole('button', { name: /menu/i });
      // If menu button exists, it should be hidden or not rendered
      menuButtons.forEach(button => {
        const styles = window.getComputedStyle(button);
        if (styles.display !== 'none') {
          // Button might be rendered but hidden via CSS
          expect(styles.visibility === 'hidden' || styles.opacity === '0').toBeTruthy();
        }
      });
    });

    it('should have adequate spacing between components', () => {
      const { container } = renderWithProviders(<Dashboard />);
      
      // Check for spacing in grid items
      const gridItems = container.querySelectorAll('[class*="MuiGrid-item"]');
      expect(gridItems.length).toBeGreaterThan(0);
      
      // Grid items should have spacing
      gridItems.forEach(item => {
        const styles = window.getComputedStyle(item);
        expect(styles.padding || styles.margin).toBeTruthy();
      });
    });
  });

  describe('Content Width and Overflow', () => {
    it('should not cause horizontal overflow', () => {
      const { container } = renderWithProviders(<Dashboard />);
      
      // Check that content doesn't exceed viewport width
      const mainContent = container.querySelector('main');
      if (mainContent) {
        const rect = mainContent.getBoundingClientRect();
        expect(rect.width).toBeLessThanOrEqual(global.innerWidth);
      }
    });

    it('should have reasonable maximum content width', () => {
      const { container } = renderWithProviders(<Dashboard />);
      
      const mainContent = container.querySelector('main');
      if (mainContent) {
        const styles = window.getComputedStyle(mainContent);
        // Content should have max-width or be constrained
        expect(styles.maxWidth || styles.width).toBeTruthy();
      }
    });
  });
});

describe('Desktop Layout Tests - 1366x768', () => {
  beforeEach(() => {
    // Set viewport to 1366x768
    global.innerWidth = 1366;
    global.innerHeight = 768;
    window.matchMedia = mockMatchMedia(1366);
  });

  describe('MainLayout Structure', () => {
    it('should render sidebar, header, and content area', () => {
      renderWithProviders(<MainLayout />);
      
      // Sidebar should be visible
      const sidebar = screen.getByRole('navigation');
      expect(sidebar).toBeInTheDocument();
      
      // Header should be present
      const header = document.querySelector('header');
      expect(header).toBeInTheDocument();
      
      // Main content area should be present
      const main = document.querySelector('main');
      expect(main).toBeInTheDocument();
    });

    it('should maintain sidebar visibility', () => {
      const store = createTestStore();
      renderWithProviders(<MainLayout />, store);
      
      const state = store.getState();
      // At 1366px, sidebar should still be open by default
      expect(state.ui.sidebarOpen).toBe(true);
    });

    it('should display all navigation items', () => {
      renderWithProviders(<MainLayout />);
      
      // Check for main navigation items
      expect(screen.getByText(/dashboard/i)).toBeInTheDocument();
      expect(screen.getByText(/users/i)).toBeInTheDocument();
      expect(screen.getByText(/categories/i)).toBeInTheDocument();
      expect(screen.getByText(/products/i)).toBeInTheDocument();
      expect(screen.getByText(/orders/i)).toBeInTheDocument();
    });
  });

  describe('Dashboard Page Layout', () => {
    it('should render all 5 stat cards', () => {
      renderWithProviders(<Dashboard />);
      
      // All stat cards should still be visible
      expect(screen.getByText(/total users/i)).toBeInTheDocument();
      expect(screen.getByText(/total sellers/i)).toBeInTheDocument();
      expect(screen.getByText(/total products/i)).toBeInTheDocument();
      expect(screen.getByText(/total orders/i)).toBeInTheDocument();
      expect(screen.getByText(/total revenue/i)).toBeInTheDocument();
    });

    it('should adapt grid layout for smaller width', () => {
      const { container } = renderWithProviders(<Dashboard />);
      
      // Grid should still be present
      const gridContainer = container.querySelector('[class*="MuiGrid-container"]');
      expect(gridContainer).toBeInTheDocument();
      
      // Grid items should adapt to smaller width
      const gridItems = container.querySelectorAll('[class*="MuiGrid-item"]');
      expect(gridItems.length).toBeGreaterThan(0);
    });

    it('should render charts with appropriate sizing', () => {
      renderWithProviders(<Dashboard />);
      
      // Charts should still be rendered
      const chartContainers = document.querySelectorAll('.recharts-wrapper');
      expect(chartContainers.length).toBeGreaterThan(0);
    });
  });

  describe('Content Fit and Overflow', () => {
    it('should not cause horizontal overflow', () => {
      const { container } = renderWithProviders(<Dashboard />);
      
      // Check that content doesn't exceed viewport width
      const mainContent = container.querySelector('main');
      if (mainContent) {
        const rect = mainContent.getBoundingClientRect();
        expect(rect.width).toBeLessThanOrEqual(global.innerWidth);
      }
    });

    it('should maintain readable spacing', () => {
      const { container } = renderWithProviders(<Dashboard />);
      
      // Check for spacing in grid items
      const gridItems = container.querySelectorAll('[class*="MuiGrid-item"]');
      expect(gridItems.length).toBeGreaterThan(0);
      
      // Grid items should still have spacing
      gridItems.forEach(item => {
        const styles = window.getComputedStyle(item);
        expect(styles.padding || styles.margin).toBeTruthy();
      });
    });
  });

  describe('Typography and Readability', () => {
    it('should maintain readable font sizes', () => {
      renderWithProviders(<Dashboard />);
      
      // Check stat card titles
      const titles = screen.getAllByText(/total/i);
      titles.forEach(title => {
        const styles = window.getComputedStyle(title);
        const fontSize = parseFloat(styles.fontSize);
        // Font size should be at least 12px for readability
        expect(fontSize).toBeGreaterThanOrEqual(12);
      });
    });

    it('should not truncate important text', () => {
      renderWithProviders(<Dashboard />);
      
      // Check that stat values are fully visible
      expect(screen.getByText('1,250')).toBeInTheDocument();
      expect(screen.getByText('85')).toBeInTheDocument();
      expect(screen.getByText('3,420')).toBeInTheDocument();
      expect(screen.getByText('892')).toBeInTheDocument();
    });
  });
});

describe('Cross-Resolution Consistency', () => {
  it('should maintain component hierarchy across resolutions', () => {
    // Test at 1920x1080
    global.innerWidth = 1920;
    const { container: container1920 } = renderWithProviders(<Dashboard />);
    const components1920 = container1920.querySelectorAll('[class*="MuiGrid-item"]');
    
    // Test at 1366x768
    global.innerWidth = 1366;
    const { container: container1366 } = renderWithProviders(<Dashboard />);
    const components1366 = container1366.querySelectorAll('[class*="MuiGrid-item"]');
    
    // Same number of components should be rendered
    expect(components1920.length).toBe(components1366.length);
  });

  it('should display same content across resolutions', () => {
    // Test at 1920x1080
    global.innerWidth = 1920;
    const { unmount: unmount1920 } = renderWithProviders(<Dashboard />);
    expect(screen.getByText(/total users/i)).toBeInTheDocument();
    unmount1920();
    
    // Test at 1366x768
    global.innerWidth = 1366;
    renderWithProviders(<Dashboard />);
    expect(screen.getByText(/total users/i)).toBeInTheDocument();
  });
});
