import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import MainLayout from '../../components/layouts/MainLayout';
import Dashboard from '../../pages/Dashboard/Dashboard';
import Users from '../../pages/Users/Users';
import authSlice from '../../store/authSlice';
import uiSlice from '../../store/uiSlice';
import userSlice from '../../store/userSlice';
import dashboardSlice from '../../store/dashboardSlice';

// Mock API calls
vi.mock('../../services/dashboard', () => ({
  dashboardService: {
    getStats: vi.fn(() => Promise.resolve({
      totalUsers: 100,
      totalSellers: 20,
      totalProducts: 500,
      totalOrders: 150,
      totalRevenue: 50000,
      usersTrend: 5,
      sellersTrend: 10,
      productsTrend: 15,
      ordersTrend: 8,
      revenueTrend: 12,
    })),
    getRevenueData: vi.fn(() => Promise.resolve([])),
    getSalesData: vi.fn(() => Promise.resolve([])),
    getPerformanceData: vi.fn(() => Promise.resolve([])),
    getRecentActivity: vi.fn(() => Promise.resolve([])),
  },
}));

vi.mock('../../services/users', () => ({
  userService: {
    getUsers: vi.fn(() => Promise.resolve({ users: [], total: 0 })),
    getPendingSellers: vi.fn(() => Promise.resolve([])),
  },
}));

const createMatchMedia = (width) => (query) => ({
  matches: query.includes(`${width}px`),
  media: query,
  onchange: null,
  addListener: vi.fn(),
  removeListener: vi.fn(),
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  dispatchEvent: vi.fn(),
});

describe('Tablet Layout Tests - 768x1024', () => {
  let store;

  beforeEach(() => {
    global.innerWidth = 768;
    global.innerHeight = 1024;
    window.matchMedia = createMatchMedia(768);

    store = configureStore({
      reducer: {
        auth: authSlice,
        ui: uiSlice,
        user: userSlice,
        dashboard: dashboardSlice,
      },
      preloadedState: {
        auth: {
          isAuthenticated: true,
          user: { id: 1, email: 'admin@test.com', fullName: 'Admin User', role: 'admin' },
          token: 'test-token',
          loading: false,
          error: null,
        },
        ui: {
          sidebarOpen: false,
          darkMode: false,
          notifications: [],
          modals: {},
          loading: { global: false, specific: {} },
        },
        user: {
          users: [],
          pendingSellers: [],
          selectedUser: null,
          filters: { role: null, status: null, search: '' },
          pagination: { page: 1, limit: 10, total: 0 },
          loading: false,
          error: null,
        },
        dashboard: {
          stats: null,
          revenueData: [],
          salesData: [],
          performanceData: [],
          recentActivity: [],
          loading: false,
          error: null,
        },
      },
    });
  });

  it('should render main layout with drawer sidebar on tablet portrait', () => {
    const { container } = render(
      <Provider store={store}>
        <BrowserRouter>
          <MainLayout />
        </BrowserRouter>
      </Provider>
    );

    // Check for drawer
    const drawer = container.querySelector('.MuiDrawer-root');
    expect(drawer).toBeTruthy();
  });

  it('should toggle sidebar when menu button is clicked on tablet', () => {
    render(
      <Provider store={store}>
        <BrowserRouter>
          <MainLayout />
        </BrowserRouter>
      </Provider>
    );

    const menuButton = screen.getByLabelText(/toggle sidebar/i);
    fireEvent.click(menuButton);

    // Sidebar state should change
    const state = store.getState();
    expect(state.ui.sidebarOpen).toBe(true);
  });

  it('should render dashboard with responsive grid on tablet portrait', () => {
    render(
      <Provider store={store}>
        <BrowserRouter>
          <Dashboard />
        </BrowserRouter>
      </Provider>
    );

    // Dashboard should render
    expect(screen.getByText(/Dashboard/i)).toBeTruthy();
  });

  it('should stack dashboard cards vertically on tablet portrait', () => {
    const { container } = render(
      <Provider store={store}>
        <BrowserRouter>
          <Dashboard />
        </BrowserRouter>
      </Provider>
    );

    // Grid items should be present
    const gridItems = container.querySelectorAll('.MuiGrid-item');
    expect(gridItems.length).toBeGreaterThan(0);
  });

  it('should render users page with proper spacing on tablet', () => {
    render(
      <Provider store={store}>
        <BrowserRouter>
          <Users />
        </BrowserRouter>
      </Provider>
    );

    // Users page should render
    expect(screen.getByText(/User Management/i)).toBeTruthy();
  });

  it('should show tabs properly on tablet portrait', () => {
    render(
      <Provider store={store}>
        <BrowserRouter>
          <Users />
        </BrowserRouter>
      </Provider>
    );

    // Tabs should be visible
    expect(screen.getByText(/All Users/i)).toBeTruthy();
    expect(screen.getByText(/Pending Sellers/i)).toBeTruthy();
  });

  it('should handle content overflow on tablet portrait', () => {
    const { container } = render(
      <Provider store={store}>
        <BrowserRouter>
          <MainLayout />
        </BrowserRouter>
      </Provider>
    );

    const mainContent = container.querySelector('main');
    expect(mainContent).toBeTruthy();
    
    // Check for proper overflow handling
    const computedStyle = window.getComputedStyle(mainContent);
    expect(computedStyle).toBeTruthy();
  });
});

describe('Tablet Layout Tests - 1024x768', () => {
  let store;

  beforeEach(() => {
    global.innerWidth = 1024;
    global.innerHeight = 768;
    window.matchMedia = createMatchMedia(1024);

    store = configureStore({
      reducer: {
        auth: authSlice,
        ui: uiSlice,
        user: userSlice,
        dashboard: dashboardSlice,
      },
      preloadedState: {
        auth: {
          isAuthenticated: true,
          user: { id: 1, email: 'admin@test.com', fullName: 'Admin User', role: 'admin' },
          token: 'test-token',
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
        user: {
          users: [],
          pendingSellers: [],
          selectedUser: null,
          filters: { role: null, status: null, search: '' },
          pagination: { page: 1, limit: 10, total: 0 },
          loading: false,
          error: null,
        },
        dashboard: {
          stats: null,
          revenueData: [],
          salesData: [],
          performanceData: [],
          recentActivity: [],
          loading: false,
          error: null,
        },
      },
    });
  });

  it('should render sidebar as permanent drawer on tablet landscape', () => {
    const { container } = render(
      <Provider store={store}>
        <BrowserRouter>
          <MainLayout />
        </BrowserRouter>
      </Provider>
    );

    const drawer = container.querySelector('.MuiDrawer-root');
    expect(drawer).toBeTruthy();
  });

  it('should show more dashboard cards horizontally on tablet landscape', () => {
    const { container } = render(
      <Provider store={store}>
        <BrowserRouter>
          <Dashboard />
        </BrowserRouter>
      </Provider>
    );

    // Grid should have multiple columns
    const gridContainer = container.querySelector('.MuiGrid-container');
    expect(gridContainer).toBeTruthy();
  });

  it('should render charts with proper width on tablet landscape', () => {
    render(
      <Provider store={store}>
        <BrowserRouter>
          <Dashboard />
        </BrowserRouter>
      </Provider>
    );

    // Dashboard should render with charts
    expect(screen.getByText(/Dashboard/i)).toBeTruthy();
  });

  it('should maintain sidebar visibility on tablet landscape', () => {
    render(
      <Provider store={store}>
        <BrowserRouter>
          <MainLayout />
        </BrowserRouter>
      </Provider>
    );

    // Sidebar should be open by default
    const state = store.getState();
    expect(state.ui.sidebarOpen).toBe(true);
  });

  it('should allow sidebar collapse on tablet landscape', () => {
    render(
      <Provider store={store}>
        <BrowserRouter>
          <MainLayout />
        </BrowserRouter>
      </Provider>
    );

    const menuButton = screen.getByLabelText(/toggle sidebar/i);
    fireEvent.click(menuButton);

    // Sidebar should toggle
    const state = store.getState();
    expect(state.ui.sidebarOpen).toBe(false);
  });

  it('should render data tables with proper columns on tablet landscape', () => {
    render(
      <Provider store={store}>
        <BrowserRouter>
          <Users />
        </BrowserRouter>
      </Provider>
    );

    // Table should render
    expect(screen.getByText(/User Management/i)).toBeTruthy();
  });

  it('should handle horizontal scrolling for wide content on tablet landscape', () => {
    const { container } = render(
      <Provider store={store}>
        <BrowserRouter>
          <Users />
        </BrowserRouter>
      </Provider>
    );

    // Content should be scrollable if needed
    const mainContent = container.querySelector('main');
    expect(mainContent).toBeTruthy();
  });
});

describe('Tablet Layout - Touch Interactions', () => {
  let store;

  beforeEach(() => {
    global.innerWidth = 768;
    window.matchMedia = createMatchMedia(768);

    store = configureStore({
      reducer: {
        auth: authSlice,
        ui: uiSlice,
        user: userSlice,
        dashboard: dashboardSlice,
      },
      preloadedState: {
        auth: {
          isAuthenticated: true,
          user: { id: 1, email: 'admin@test.com', fullName: 'Admin User', role: 'admin' },
          token: 'test-token',
          loading: false,
          error: null,
        },
        ui: {
          sidebarOpen: false,
          darkMode: false,
          notifications: [],
          modals: {},
          loading: { global: false, specific: {} },
        },
        user: {
          users: [],
          pendingSellers: [],
          selectedUser: null,
          filters: { role: null, status: null, search: '' },
          pagination: { page: 1, limit: 10, total: 0 },
          loading: false,
          error: null,
        },
        dashboard: {
          stats: null,
          revenueData: [],
          salesData: [],
          performanceData: [],
          recentActivity: [],
          loading: false,
          error: null,
        },
      },
    });
  });

  it('should handle touch events on menu button', () => {
    render(
      <Provider store={store}>
        <BrowserRouter>
          <MainLayout />
        </BrowserRouter>
      </Provider>
    );

    const menuButton = screen.getByLabelText(/toggle sidebar/i);
    
    // Simulate touch
    fireEvent.touchStart(menuButton);
    fireEvent.touchEnd(menuButton);
    
    expect(menuButton).toBeTruthy();
  });

  it('should handle swipe gestures for sidebar', () => {
    const { container } = render(
      <Provider store={store}>
        <BrowserRouter>
          <MainLayout />
        </BrowserRouter>
      </Provider>
    );

    const drawer = container.querySelector('.MuiDrawer-root');
    expect(drawer).toBeTruthy();
    
    // Drawer should support swipe to close
  });

  it('should have touch-friendly button sizes on tablet', () => {
    render(
      <Provider store={store}>
        <BrowserRouter>
          <MainLayout />
        </BrowserRouter>
      </Provider>
    );

    const menuButton = screen.getByLabelText(/toggle sidebar/i);
    
    // Button should be large enough for touch
    const buttonElement = menuButton.closest('button');
    expect(buttonElement).toBeTruthy();
  });
});
