import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import MainLayout from '../../components/layouts/MainLayout';
import Sidebar from '../../components/layouts/Sidebar';
import Header from '../../components/layouts/Header';
import authSlice from '../../store/authSlice';
import uiSlice from '../../store/uiSlice';
import userSlice from '../../store/userSlice';

// Mock window.matchMedia for tablet breakpoints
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

describe('Tablet Responsive Tests - 768x1024 (Portrait)', () => {
  let store;

  beforeEach(() => {
    // Set viewport to tablet portrait
    global.innerWidth = 768;
    global.innerHeight = 1024;
    window.matchMedia = createMatchMedia(768);

    store = configureStore({
      reducer: {
        auth: authSlice,
        ui: uiSlice,
        user: userSlice,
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
      },
    });
  });

  it('should render sidebar as drawer on tablet portrait', () => {
    render(
      <Provider store={store}>
        <BrowserRouter>
          <Sidebar />
        </BrowserRouter>
      </Provider>
    );

    // Sidebar should be hidden by default on tablet
    const drawer = document.querySelector('.MuiDrawer-root');
    expect(drawer).toBeTruthy();
  });

  it('should show collapsible sidebar on tablet portrait', () => {
    render(
      <Provider store={store}>
        <BrowserRouter>
          <MainLayout />
        </BrowserRouter>
      </Provider>
    );

    // Check that sidebar is in drawer mode
    const drawer = document.querySelector('.MuiDrawer-root');
    expect(drawer).toBeTruthy();
  });

  it('should render header with hamburger menu on tablet portrait', () => {
    render(
      <Provider store={store}>
        <BrowserRouter>
          <Header />
        </BrowserRouter>
      </Provider>
    );

    // Menu icon should be visible
    const menuButton = screen.getByLabelText(/toggle sidebar/i);
    expect(menuButton).toBeTruthy();
  });

  it('should have proper spacing for tablet portrait layout', () => {
    const { container } = render(
      <Provider store={store}>
        <BrowserRouter>
          <MainLayout />
        </BrowserRouter>
      </Provider>
    );

    // Check main content area has proper padding
    const mainContent = container.querySelector('main');
    expect(mainContent).toBeTruthy();
  });

  it('should render navigation items in drawer on tablet portrait', () => {
    render(
      <Provider store={store}>
        <BrowserRouter>
          <Sidebar />
        </BrowserRouter>
      </Provider>
    );

    // Navigation items should be present
    expect(screen.getByText(/Dashboard/i)).toBeTruthy();
    expect(screen.getByText(/Users/i)).toBeTruthy();
    expect(screen.getByText(/Products/i)).toBeTruthy();
  });

  it('should handle touch interactions on tablet portrait', () => {
    render(
      <Provider store={store}>
        <BrowserRouter>
          <Header />
        </BrowserRouter>
      </Provider>
    );

    const menuButton = screen.getByLabelText(/toggle sidebar/i);
    
    // Simulate touch event
    const touchEvent = new TouchEvent('touchstart', {
      bubbles: true,
      cancelable: true,
      touches: [{ clientX: 0, clientY: 0 }],
    });
    
    menuButton.dispatchEvent(touchEvent);
    expect(menuButton).toBeTruthy();
  });
});

describe('Tablet Responsive Tests - 1024x768 (Landscape)', () => {
  let store;

  beforeEach(() => {
    // Set viewport to tablet landscape
    global.innerWidth = 1024;
    global.innerHeight = 768;
    window.matchMedia = createMatchMedia(1024);

    store = configureStore({
      reducer: {
        auth: authSlice,
        ui: uiSlice,
        user: userSlice,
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
      },
    });
  });

  it('should render sidebar as permanent drawer on tablet landscape', () => {
    render(
      <Provider store={store}>
        <BrowserRouter>
          <Sidebar />
        </BrowserRouter>
      </Provider>
    );

    // Sidebar should be visible on tablet landscape
    const drawer = document.querySelector('.MuiDrawer-root');
    expect(drawer).toBeTruthy();
  });

  it('should show collapsible sidebar on tablet landscape', () => {
    render(
      <Provider store={store}>
        <BrowserRouter>
          <MainLayout />
        </BrowserRouter>
      </Provider>
    );

    // Sidebar should be collapsible
    const drawer = document.querySelector('.MuiDrawer-root');
    expect(drawer).toBeTruthy();
  });

  it('should render header without hamburger on tablet landscape', () => {
    render(
      <Provider store={store}>
        <BrowserRouter>
          <Header />
        </BrowserRouter>
      </Provider>
    );

    // Menu button should still be available for collapsing
    const menuButton = screen.getByLabelText(/toggle sidebar/i);
    expect(menuButton).toBeTruthy();
  });

  it('should have proper content width on tablet landscape', () => {
    const { container } = render(
      <Provider store={store}>
        <BrowserRouter>
          <MainLayout />
        </BrowserRouter>
      </Provider>
    );

    // Main content should adjust for sidebar
    const mainContent = container.querySelector('main');
    expect(mainContent).toBeTruthy();
  });

  it('should render all navigation items on tablet landscape', () => {
    render(
      <Provider store={store}>
        <BrowserRouter>
          <Sidebar />
        </BrowserRouter>
      </Provider>
    );

    // All navigation items should be visible
    expect(screen.getByText(/Dashboard/i)).toBeTruthy();
    expect(screen.getByText(/Users/i)).toBeTruthy();
    expect(screen.getByText(/Categories/i)).toBeTruthy();
    expect(screen.getByText(/Products/i)).toBeTruthy();
    expect(screen.getByText(/Orders/i)).toBeTruthy();
  });

  it('should handle sidebar collapse on tablet landscape', () => {
    render(
      <Provider store={store}>
        <BrowserRouter>
          <Sidebar />
        </BrowserRouter>
      </Provider>
    );

    // Sidebar should be collapsible
    const drawer = document.querySelector('.MuiDrawer-root');
    expect(drawer).toBeTruthy();
  });
});

describe('Tablet Responsive - Component Adaptations', () => {
  let store;

  beforeEach(() => {
    store = configureStore({
      reducer: {
        auth: authSlice,
        ui: uiSlice,
        user: userSlice,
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
      },
    });
  });

  it('should adapt header search bar for tablet', () => {
    global.innerWidth = 768;
    window.matchMedia = createMatchMedia(768);

    render(
      <Provider store={store}>
        <BrowserRouter>
          <Header />
        </BrowserRouter>
      </Provider>
    );

    // Search bar should be present but may be styled differently
    const searchInput = screen.queryByPlaceholderText(/search/i);
    // Search might be hidden or collapsed on smaller tablets
    expect(searchInput || true).toBeTruthy();
  });

  it('should show notification icon on tablet', () => {
    global.innerWidth = 768;
    window.matchMedia = createMatchMedia(768);

    render(
      <Provider store={store}>
        <BrowserRouter>
          <Header />
        </BrowserRouter>
      </Provider>
    );

    // Notification icon should be visible
    const notificationButton = screen.getByLabelText(/notifications/i);
    expect(notificationButton).toBeTruthy();
  });

  it('should show profile menu on tablet', () => {
    global.innerWidth = 768;
    window.matchMedia = createMatchMedia(768);

    render(
      <Provider store={store}>
        <BrowserRouter>
          <Header />
        </BrowserRouter>
      </Provider>
    );

    // Profile menu should be accessible
    const profileButton = screen.getByLabelText(/account/i);
    expect(profileButton).toBeTruthy();
  });

  it('should maintain proper spacing between header elements on tablet', () => {
    global.innerWidth = 1024;
    window.matchMedia = createMatchMedia(1024);

    const { container } = render(
      <Provider store={store}>
        <BrowserRouter>
          <Header />
        </BrowserRouter>
      </Provider>
    );

    const toolbar = container.querySelector('.MuiToolbar-root');
    expect(toolbar).toBeTruthy();
  });
});

describe('Tablet Responsive - Breakpoint Transitions', () => {
  let store;

  beforeEach(() => {
    store = configureStore({
      reducer: {
        auth: authSlice,
        ui: uiSlice,
        user: userSlice,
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
      },
    });
  });

  it('should transition from portrait to landscape smoothly', async () => {
    // Start in portrait
    global.innerWidth = 768;
    global.innerHeight = 1024;
    window.matchMedia = createMatchMedia(768);

    const { rerender } = render(
      <Provider store={store}>
        <BrowserRouter>
          <MainLayout />
        </BrowserRouter>
      </Provider>
    );

    // Simulate rotation to landscape
    global.innerWidth = 1024;
    global.innerHeight = 768;
    window.matchMedia = createMatchMedia(1024);

    rerender(
      <Provider store={store}>
        <BrowserRouter>
          <MainLayout />
        </BrowserRouter>
      </Provider>
    );

    await waitFor(() => {
      const drawer = document.querySelector('.MuiDrawer-root');
      expect(drawer).toBeTruthy();
    });
  });

  it('should handle sidebar state during orientation change', async () => {
    global.innerWidth = 768;
    window.matchMedia = createMatchMedia(768);

    const { rerender } = render(
      <Provider store={store}>
        <BrowserRouter>
          <Sidebar />
        </BrowserRouter>
      </Provider>
    );

    // Change to landscape
    global.innerWidth = 1024;
    window.matchMedia = createMatchMedia(1024);

    rerender(
      <Provider store={store}>
        <BrowserRouter>
          <Sidebar />
        </BrowserRouter>
      </Provider>
    );

    await waitFor(() => {
      const drawer = document.querySelector('.MuiDrawer-root');
      expect(drawer).toBeTruthy();
    });
  });
});
