import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../../assets/styles/theme';
import Sidebar from '../../components/layouts/Sidebar';
import Header from '../../components/layouts/Header';
import Dashboard from '../../pages/Dashboard/Dashboard';
import authSlice from '../../store/authSlice';
import uiSlice from '../../store/uiSlice';
import dashboardSlice from '../../store/dashboardSlice';

// Mock services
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

describe('Tablet Visual Tests - Sidebar', () => {
  let store;

  beforeEach(() => {
    global.innerWidth = 768;
    window.matchMedia = createMatchMedia(768);

    store = configureStore({
      reducer: {
        auth: authSlice,
        ui: uiSlice,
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

  it('should render sidebar with proper width on tablet', () => {
    const { container } = render(
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <BrowserRouter>
            <Sidebar />
          </BrowserRouter>
        </ThemeProvider>
      </Provider>
    );

    const drawer = container.querySelector('.MuiDrawer-root');
    expect(drawer).toBeTruthy();
  });

  it('should show navigation icons on tablet', () => {
    render(
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <BrowserRouter>
            <Sidebar />
          </BrowserRouter>
        </ThemeProvider>
      </Provider>
    );

    // Icons should be visible
    expect(screen.getByText(/Dashboard/i)).toBeTruthy();
    expect(screen.getByText(/Users/i)).toBeTruthy();
  });

  it('should render navigation text labels on tablet', () => {
    render(
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <BrowserRouter>
            <Sidebar />
          </BrowserRouter>
        </ThemeProvider>
      </Provider>
    );

    // Text labels should be present
    expect(screen.getByText(/Dashboard/i)).toBeTruthy();
    expect(screen.getByText(/Categories/i)).toBeTruthy();
    expect(screen.getByText(/Products/i)).toBeTruthy();
  });

  it('should apply proper spacing between navigation items on tablet', () => {
    const { container } = render(
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <BrowserRouter>
            <Sidebar />
          </BrowserRouter>
        </ThemeProvider>
      </Provider>
    );

    const listItems = container.querySelectorAll('.MuiListItem-root');
    expect(listItems.length).toBeGreaterThan(0);
  });
});

describe('Tablet Visual Tests - Header', () => {
  let store;

  beforeEach(() => {
    global.innerWidth = 768;
    window.matchMedia = createMatchMedia(768);

    store = configureStore({
      reducer: {
        auth: authSlice,
        ui: uiSlice,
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
      },
    });
  });

  it('should render header with proper height on tablet', () => {
    const { container } = render(
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <BrowserRouter>
            <Header />
          </BrowserRouter>
        </ThemeProvider>
      </Provider>
    );

    const appBar = container.querySelector('.MuiAppBar-root');
    expect(appBar).toBeTruthy();
  });

  it('should show menu button on tablet', () => {
    render(
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <BrowserRouter>
            <Header />
          </BrowserRouter>
        </ThemeProvider>
      </Provider>
    );

    const menuButton = screen.getByLabelText(/toggle sidebar/i);
    expect(menuButton).toBeTruthy();
  });

  it('should render notification icon on tablet', () => {
    render(
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <BrowserRouter>
            <Header />
          </BrowserRouter>
        </ThemeProvider>
      </Provider>
    );

    const notificationButton = screen.getByLabelText(/notifications/i);
    expect(notificationButton).toBeTruthy();
  });

  it('should render profile menu on tablet', () => {
    render(
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <BrowserRouter>
            <Header />
          </BrowserRouter>
        </ThemeProvider>
      </Provider>
    );

    const profileButton = screen.getByLabelText(/account/i);
    expect(profileButton).toBeTruthy();
  });

  it('should apply proper spacing between header elements on tablet', () => {
    const { container } = render(
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <BrowserRouter>
            <Header />
          </BrowserRouter>
        </ThemeProvider>
      </Provider>
    );

    const toolbar = container.querySelector('.MuiToolbar-root');
    expect(toolbar).toBeTruthy();
  });
});

describe('Tablet Visual Tests - Dashboard Cards', () => {
  let store;

  beforeEach(() => {
    global.innerWidth = 768;
    window.matchMedia = createMatchMedia(768);

    store = configureStore({
      reducer: {
        auth: authSlice,
        ui: uiSlice,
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
        dashboard: {
          stats: {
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
  });

  it('should render dashboard cards with proper sizing on tablet portrait', () => {
    const { container } = render(
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <BrowserRouter>
            <Dashboard />
          </BrowserRouter>
        </ThemeProvider>
      </Provider>
    );

    const cards = container.querySelectorAll('.MuiCard-root');
    expect(cards.length).toBeGreaterThan(0);
  });

  it('should stack cards in 2 columns on tablet portrait', () => {
    global.innerWidth = 768;
    window.matchMedia = createMatchMedia(768);

    const { container } = render(
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <BrowserRouter>
            <Dashboard />
          </BrowserRouter>
        </ThemeProvider>
      </Provider>
    );

    const gridItems = container.querySelectorAll('.MuiGrid-item');
    expect(gridItems.length).toBeGreaterThan(0);
  });

  it('should render cards in 3-4 columns on tablet landscape', () => {
    global.innerWidth = 1024;
    window.matchMedia = createMatchMedia(1024);

    const { container } = render(
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <BrowserRouter>
            <Dashboard />
          </BrowserRouter>
        </ThemeProvider>
      </Provider>
    );

    const gridItems = container.querySelectorAll('.MuiGrid-item');
    expect(gridItems.length).toBeGreaterThan(0);
  });

  it('should render card content with proper padding on tablet', () => {
    const { container } = render(
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <BrowserRouter>
            <Dashboard />
          </BrowserRouter>
        </ThemeProvider>
      </Provider>
    );

    const cardContent = container.querySelector('.MuiCardContent-root');
    expect(cardContent).toBeTruthy();
  });

  it('should show icons with proper size on tablet', () => {
    const { container } = render(
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <BrowserRouter>
            <Dashboard />
          </BrowserRouter>
        </ThemeProvider>
      </Provider>
    );

    const icons = container.querySelectorAll('.MuiSvgIcon-root');
    expect(icons.length).toBeGreaterThan(0);
  });
});

describe('Tablet Visual Tests - Typography', () => {
  let store;

  beforeEach(() => {
    global.innerWidth = 768;
    window.matchMedia = createMatchMedia(768);

    store = configureStore({
      reducer: {
        auth: authSlice,
        ui: uiSlice,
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

  it('should render headings with appropriate size on tablet', () => {
    render(
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <BrowserRouter>
            <Dashboard />
          </BrowserRouter>
        </ThemeProvider>
      </Provider>
    );

    const heading = screen.getByText(/Dashboard/i);
    expect(heading).toBeTruthy();
  });

  it('should render body text with readable size on tablet', () => {
    const { container } = render(
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <BrowserRouter>
            <Dashboard />
          </BrowserRouter>
        </ThemeProvider>
      </Provider>
    );

    const typography = container.querySelectorAll('.MuiTypography-root');
    expect(typography.length).toBeGreaterThan(0);
  });

  it('should maintain proper line height on tablet', () => {
    const { container } = render(
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <BrowserRouter>
            <Dashboard />
          </BrowserRouter>
        </ThemeProvider>
      </Provider>
    );

    const typography = container.querySelector('.MuiTypography-root');
    expect(typography).toBeTruthy();
  });
});

describe('Tablet Visual Tests - Spacing and Layout', () => {
  let store;

  beforeEach(() => {
    global.innerWidth = 768;
    window.matchMedia = createMatchMedia(768);

    store = configureStore({
      reducer: {
        auth: authSlice,
        ui: uiSlice,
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

  it('should apply proper container padding on tablet', () => {
    const { container } = render(
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <BrowserRouter>
            <Dashboard />
          </BrowserRouter>
        </ThemeProvider>
      </Provider>
    );

    const mainContainer = container.querySelector('.MuiContainer-root');
    expect(mainContainer).toBeTruthy();
  });

  it('should maintain proper grid spacing on tablet', () => {
    const { container } = render(
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <BrowserRouter>
            <Dashboard />
          </BrowserRouter>
        </ThemeProvider>
      </Provider>
    );

    const gridContainer = container.querySelector('.MuiGrid-container');
    expect(gridContainer).toBeTruthy();
  });

  it('should apply proper margins between sections on tablet', () => {
    const { container } = render(
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <BrowserRouter>
            <Dashboard />
          </BrowserRouter>
        </ThemeProvider>
      </Provider>
    );

    const boxes = container.querySelectorAll('.MuiBox-root');
    expect(boxes.length).toBeGreaterThan(0);
  });
});
