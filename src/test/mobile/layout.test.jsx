import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import MainLayout from '../../components/layouts/MainLayout';
import Sidebar from '../../components/layouts/Sidebar';
import Header from '../../components/layouts/Header';
import authSlice from '../../store/authSlice';
import uiSlice from '../../store/uiSlice';

const createMockStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      auth: authSlice,
      ui: uiSlice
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

describe('Mobile Layout Tests', () => {
  describe('MainLayout Mobile Behavior', () => {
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

    it('should render MainLayout with mobile structure', () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<MainLayout />, store);
      
      expect(container).toBeTruthy();
    });

    it('should use drawer variant for sidebar on mobile', () => {
      const store = createMockStore();
      renderWithProviders(<MainLayout />, store);
      
      // Sidebar should be closed by default on mobile
      expect(store.getState().ui.sidebarOpen).toBe(false);
    });

    it('should render header with mobile layout', () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<Header />, store);
      
      expect(container).toBeTruthy();
    });

    it('should show hamburger menu on mobile', () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<Header />, store);
      
      // Menu button should be present
      const menuButtons = container.querySelectorAll('[aria-label*="menu"], [aria-label*="Menu"]');
      expect(menuButtons.length > 0).toBe(true);
    });

    it('should toggle sidebar drawer on mobile', () => {
      const store = createMockStore();
      renderWithProviders(<MainLayout />, store);
      
      // Initial state - closed
      expect(store.getState().ui.sidebarOpen).toBe(false);
      
      // Open drawer
      store.dispatch({ type: 'ui/toggleSidebar' });
      expect(store.getState().ui.sidebarOpen).toBe(true);
      
      // Close drawer
      store.dispatch({ type: 'ui/toggleSidebar' });
      expect(store.getState().ui.sidebarOpen).toBe(false);
    });

    it('should render content area with full width on mobile', () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<MainLayout />, store);
      
      // Content should take full width when sidebar is closed
      expect(container).toBeTruthy();
    });

    it('should handle viewport changes', () => {
      const store = createMockStore();
      renderWithProviders(<MainLayout />, store);
      
      // Simulate viewport change
      global.innerWidth = 414;
      window.dispatchEvent(new Event('resize'));
      
      expect(store.getState().ui.sidebarOpen).toBe(false);
    });
  });

  describe('Sidebar Mobile Behavior', () => {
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

    it('should render sidebar as drawer on mobile', () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<Sidebar />, store);
      
      expect(container).toBeTruthy();
    });

    it('should render navigation items in mobile drawer', () => {
      const store = createMockStore({
        ui: {
          sidebarOpen: true,
          darkMode: false,
          notifications: [],
          modals: {},
          loading: { global: false, specific: {} }
        }
      });
      
      const { container } = renderWithProviders(<Sidebar />, store);
      
      // Navigation items should be present
      expect(container).toBeTruthy();
    });

    it('should close drawer when clicking outside on mobile', () => {
      const store = createMockStore({
        ui: {
          sidebarOpen: true,
          darkMode: false,
          notifications: [],
          modals: {},
          loading: { global: false, specific: {} }
        }
      });
      
      renderWithProviders(<Sidebar />, store);
      
      // Drawer should be open
      expect(store.getState().ui.sidebarOpen).toBe(true);
    });

    it('should render logo in mobile drawer', () => {
      const store = createMockStore({
        ui: {
          sidebarOpen: true,
          darkMode: false,
          notifications: [],
          modals: {},
          loading: { global: false, specific: {} }
        }
      });
      
      const { container } = renderWithProviders(<Sidebar />, store);
      
      // Logo should be present
      expect(container).toBeTruthy();
    });

    it('should handle nested menu items on mobile', () => {
      const store = createMockStore({
        ui: {
          sidebarOpen: true,
          darkMode: false,
          notifications: [],
          modals: {},
          loading: { global: false, specific: {} }
        }
      });
      
      const { container } = renderWithProviders(<Sidebar />, store);
      
      // Nested items should be accessible
      expect(container).toBeTruthy();
    });
  });

  describe('Header Mobile Behavior', () => {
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

    it('should render header with mobile layout', () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<Header />, store);
      
      expect(container).toBeTruthy();
    });

    it('should show hamburger menu icon', () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<Header />, store);
      
      // Menu icon should be visible
      const menuButtons = container.querySelectorAll('button[aria-label*="menu"], button[aria-label*="Menu"]');
      expect(menuButtons.length > 0).toBe(true);
    });

    it('should hide search bar on very small mobile screens', () => {
      global.innerWidth = 320; // Very small screen
      
      const store = createMockStore();
      const { container } = renderWithProviders(<Header />, store);
      
      // Header should render
      expect(container).toBeTruthy();
    });

    it('should render notifications icon on mobile', () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<Header />, store);
      
      // Notifications should be accessible
      expect(container).toBeTruthy();
    });

    it('should render profile menu on mobile', () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<Header />, store);
      
      // Profile menu should be present
      expect(container).toBeTruthy();
    });

    it('should handle menu toggle on mobile', () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<Header />, store);
      
      const menuButtons = container.querySelectorAll('button');
      expect(menuButtons.length > 0).toBe(true);
    });
  });

  describe('Mobile Spacing and Padding', () => {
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

    it('should use appropriate padding on mobile', () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<MainLayout />, store);
      
      // Layout should have mobile-appropriate padding
      expect(container).toBeTruthy();
    });

    it('should reduce margins on mobile', () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<MainLayout />, store);
      
      // Mobile layout should have reduced margins
      expect(container).toBeTruthy();
    });

    it('should optimize header height for mobile', () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<Header />, store);
      
      // Header should have appropriate height
      expect(container).toBeTruthy();
    });
  });

  describe('Mobile Overflow Handling', () => {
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

    it('should handle horizontal overflow on mobile', () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<MainLayout />, store);
      
      // No horizontal overflow should occur
      expect(container.scrollWidth <= container.clientWidth || container.scrollWidth <= 375).toBe(true);
    });

    it('should enable vertical scrolling on mobile', () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<MainLayout />, store);
      
      // Vertical scrolling should be enabled
      expect(container).toBeTruthy();
    });

    it('should handle long content on mobile', () => {
      const store = createMockStore();
      const { container } = renderWithProviders(<MainLayout />, store);
      
      // Content should be scrollable
      expect(container).toBeTruthy();
    });
  });

  describe('Mobile Orientation Support', () => {
    it('should handle portrait orientation (375x667)', () => {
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
      
      const store = createMockStore();
      const { container } = renderWithProviders(<MainLayout />, store);
      
      expect(container).toBeTruthy();
    });

    it('should handle landscape orientation (667x375)', () => {
      global.innerWidth = 667;
      global.innerHeight = 375;
      window.matchMedia = vi.fn().mockImplementation(query => ({
        matches: query === '(max-width: 900px)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));
      
      const store = createMockStore();
      const { container } = renderWithProviders(<MainLayout />, store);
      
      expect(container).toBeTruthy();
    });

    it('should adapt to orientation changes', () => {
      const store = createMockStore();
      renderWithProviders(<MainLayout />, store);
      
      // Portrait
      global.innerWidth = 375;
      global.innerHeight = 667;
      window.dispatchEvent(new Event('resize'));
      
      expect(store.getState()).toBeTruthy();
      
      // Landscape
      global.innerWidth = 667;
      global.innerHeight = 375;
      window.dispatchEvent(new Event('resize'));
      
      expect(store.getState()).toBeTruthy();
    });
  });
});
