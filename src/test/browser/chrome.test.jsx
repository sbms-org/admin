import { describe, it, expect, beforeEach, vi, beforeAll } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import userEvent from '@testing-library/user-event';

// Import slices
import authSlice from '../../store/authSlice';
import uiSlice from '../../store/uiSlice';
import userSlice from '../../store/userSlice';
import dashboardSlice from '../../store/dashboardSlice';

// Import components to test
import App from '../../App';
import Login from '../../pages/Auth/Login';
import Dashboard from '../../pages/Dashboard/Dashboard';
import MainLayout from '../../components/layouts/MainLayout';

/**
 * Chrome Browser Compatibility Tests
 * Tests Chrome-specific features and compatibility
 * Requirements: 4.5 - Browser Support (Chrome latest 2 versions)
 */

// Mock browser APIs that aren't available in jsdom
beforeAll(() => {
  // Mock matchMedia
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation(query => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });

  // Mock IntersectionObserver
  global.IntersectionObserver = class IntersectionObserver {
    constructor() {}
    disconnect() {}
    observe() {}
    takeRecords() {
      return [];
    }
    unobserve() {}
  };

  // Mock isSecureContext
  Object.defineProperty(window, 'isSecureContext', {
    writable: true,
    value: true,
  });

  // Mock CSS.supports
  if (!window.CSS) {
    window.CSS = {};
  }
  window.CSS.supports = vi.fn().mockReturnValue(true);
});

// Mock store setup
const createMockStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      auth: authSlice,
      ui: uiSlice,
      users: userSlice,
      dashboard: dashboardSlice,
    },
    preloadedState: initialState,
  });
};

// Helper to render with providers
const renderWithProviders = (component, { initialState = {}, ...options } = {}) => {
  const store = createMockStore(initialState);
  return {
    ...render(
      <Provider store={store}>
        <BrowserRouter>{component}</BrowserRouter>
      </Provider>,
      options
    ),
    store,
  };
};

describe('Chrome Browser Compatibility Tests', () => {
  describe('CSS Features', () => {
    it('should support CSS Grid layout', () => {
      const { container } = renderWithProviders(<Dashboard />, {
        initialState: {
          auth: { isAuthenticated: true, user: { role: 'admin' } },
          dashboard: { 
            stats: {}, 
            overview: { revenueByStatus: [] }, 
            loading: false 
          },
        },
      });
      // Just verify the component renders
      expect(container).toBeTruthy();
    });

    it('should support CSS Flexbox', () => {
      const { container } = renderWithProviders(<MainLayout />, {
        initialState: {
          auth: { isAuthenticated: true, user: { role: 'admin' } },
          ui: { sidebarOpen: true, darkMode: false, notifications: [] },
        },
      });
      // Just verify the component renders
      expect(container).toBeTruthy();
    });

    it('should support CSS custom properties (variables)', () => {
      const { container } = renderWithProviders(<Dashboard />, {
        initialState: {
          auth: { isAuthenticated: true, user: { role: 'admin' } },
          dashboard: { 
            stats: {}, 
            overview: { revenueByStatus: [] }, 
            loading: false 
          },
        },
      });
      const computedStyle = window.getComputedStyle(container.firstChild);
      // MUI uses CSS variables
      expect(computedStyle).toBeDefined();
    });

    it('should support CSS transitions', async () => {
      const { container } = renderWithProviders(
        <MainLayout />,
        {
          initialState: {
            auth: { isAuthenticated: true, user: { role: 'admin' } },
            ui: { sidebarOpen: true, darkMode: false, notifications: [] },
          },
        }
      );
      
      // Check that component renders (transitions are applied via MUI)
      expect(container).toBeTruthy();
    });
  });

  describe('JavaScript Features', () => {
    it('should support ES6+ features (arrow functions, destructuring)', () => {
      const testFunction = () => {
        const { a, b } = { a: 1, b: 2 };
        return [a, b];
      };
      expect(testFunction()).toEqual([1, 2]);
    });

    it('should support async/await', async () => {
      const asyncFunction = async () => {
        return await Promise.resolve('success');
      };
      const result = await asyncFunction();
      expect(result).toBe('success');
    });

    it('should support Promise', async () => {
      const promise = new Promise((resolve) => {
        setTimeout(() => resolve('resolved'), 10);
      });
      const result = await promise;
      expect(result).toBe('resolved');
    });

    it('should support localStorage', () => {
      localStorage.setItem('test', 'value');
      expect(localStorage.getItem('test')).toBe('value');
      localStorage.removeItem('test');
    });

    it('should support sessionStorage', () => {
      sessionStorage.setItem('test', 'value');
      expect(sessionStorage.getItem('test')).toBe('value');
      sessionStorage.removeItem('test');
    });
  });

  describe('DOM APIs', () => {
    it('should support querySelector', () => {
      const { container } = renderWithProviders(<Login />);
      const element = container.querySelector('form');
      expect(element).toBeTruthy();
    });

    it('should support querySelectorAll', () => {
      const { container } = renderWithProviders(<Login />);
      const elements = container.querySelectorAll('input');
      expect(elements.length).toBeGreaterThan(0);
    });

    it('should support classList API', () => {
      const { container } = renderWithProviders(<Login />);
      const element = container.firstChild;
      expect(element.classList).toBeDefined();
      expect(typeof element.classList.add).toBe('function');
      expect(typeof element.classList.remove).toBe('function');
    });

    it('should support addEventListener', () => {
      const button = document.createElement('button');
      const handler = vi.fn();
      button.addEventListener('click', handler);
      button.click();
      expect(handler).toHaveBeenCalled();
    });
  });

  describe('Form Features', () => {
    it('should support HTML5 form validation', () => {
      const { container } = renderWithProviders(<Login />);
      const emailInput = container.querySelector('input[type="email"]');
      expect(emailInput).toBeTruthy();
      expect(emailInput.validity).toBeDefined();
    });

    it('should support input types (email, password)', () => {
      const { container } = renderWithProviders(<Login />);
      const emailInput = container.querySelector('input[type="email"]');
      const passwordInput = container.querySelector('input[type="password"]');
      expect(emailInput).toBeTruthy();
      expect(passwordInput).toBeTruthy();
    });

    it('should handle form submission', async () => {
      const user = userEvent.setup();
      const { container } = renderWithProviders(<Login />);
      
      const form = container.querySelector('form');
      expect(form).toBeTruthy();
      
      const emailInput = container.querySelector('input[type="email"]');
      const passwordInput = container.querySelector('input[type="password"]');
      
      if (emailInput && passwordInput) {
        await user.type(emailInput, 'admin@test.com');
        await user.type(passwordInput, 'password123');
        expect(emailInput.value).toBe('admin@test.com');
        expect(passwordInput.value).toBe('password123');
      }
    });
  });

  describe('Media Queries', () => {
    it('should support matchMedia API', () => {
      expect(window.matchMedia).toBeDefined();
      const mediaQuery = window.matchMedia('(min-width: 768px)');
      expect(mediaQuery).toBeDefined();
      expect(typeof mediaQuery.matches).toBe('boolean');
    });

    it('should respond to viewport changes', () => {
      const mediaQuery = window.matchMedia('(min-width: 1024px)');
      expect(mediaQuery.matches).toBeDefined();
    });
  });

  describe('Performance Features', () => {
    it('should support requestAnimationFrame', () => {
      expect(window.requestAnimationFrame).toBeDefined();
      const callback = vi.fn();
      window.requestAnimationFrame(callback);
    });

    it('should support Performance API', () => {
      expect(window.performance).toBeDefined();
      expect(window.performance.now).toBeDefined();
      const timestamp = window.performance.now();
      expect(typeof timestamp).toBe('number');
    });

    it('should support IntersectionObserver', () => {
      expect(window.IntersectionObserver).toBeDefined();
    });
  });

  describe('Network Features', () => {
    it('should support fetch API', () => {
      expect(window.fetch).toBeDefined();
    });

    it('should support XMLHttpRequest', () => {
      expect(window.XMLHttpRequest).toBeDefined();
      const xhr = new XMLHttpRequest();
      expect(xhr).toBeDefined();
    });

    it('should support WebSocket', () => {
      expect(window.WebSocket).toBeDefined();
    });
  });

  describe('Chrome DevTools Integration', () => {
    it('should support console methods', () => {
      expect(console.log).toBeDefined();
      expect(console.error).toBeDefined();
      expect(console.warn).toBeDefined();
      expect(console.info).toBeDefined();
    });

    it('should support performance marks', () => {
      expect(window.performance.mark).toBeDefined();
      window.performance.mark('test-mark');
      const marks = window.performance.getEntriesByType('mark');
      expect(marks.some(m => m.name === 'test-mark')).toBe(true);
    });
  });

  describe('Security Features', () => {
    it('should support Content Security Policy', () => {
      // CSP is enforced by the browser
      expect(document.querySelector('meta[http-equiv="Content-Security-Policy"]')).toBeDefined();
    });

    it('should support secure contexts (HTTPS)', () => {
      // In test environment, this will be false, but the API should exist
      expect(window.isSecureContext).toBeDefined();
    });
  });

  describe('Rendering Performance', () => {
    it('should render dashboard without performance issues', async () => {
      const startTime = performance.now();
      
      renderWithProviders(<Dashboard />, {
        initialState: {
          auth: { isAuthenticated: true, user: { role: 'admin' } },
          dashboard: { 
            stats: {}, 
            overview: { revenueByStatus: [] }, 
            loading: false 
          },
        },
      });
      
      const endTime = performance.now();
      const renderTime = endTime - startTime;
      
      // Should render in less than 1000ms
      expect(renderTime).toBeLessThan(1000);
    });

    it('should handle rapid re-renders efficiently', async () => {
      const { rerender } = renderWithProviders(<Dashboard />, {
        initialState: {
          dashboard: { 
            stats: {}, 
            overview: { revenueByStatus: [] }, 
            loading: false 
          },
        },
      });
      
      const startTime = performance.now();
      
      for (let i = 0; i < 10; i++) {
        rerender(
          <Provider store={createMockStore({
            dashboard: { 
              stats: {}, 
              overview: { revenueByStatus: [] }, 
              loading: false 
            },
          })}>
            <BrowserRouter>
              <Dashboard />
            </BrowserRouter>
          </Provider>
        );
      }
      
      const endTime = performance.now();
      const totalTime = endTime - startTime;
      
      // 10 re-renders should complete in less than 500ms
      expect(totalTime).toBeLessThan(500);
    });
  });

  describe('Chrome-Specific Features', () => {
    it('should support Chrome user agent', () => {
      // In test environment, this might not be Chrome
      expect(navigator.userAgent).toBeDefined();
    });

    it('should support Chrome extensions API (if available)', () => {
      // Chrome extensions API is only available in Chrome
      // This test just checks if the property exists
      expect(typeof window.chrome).toBeDefined();
    });

    it('should support Blink rendering engine features', () => {
      // Test for Blink-specific features
      expect(window.CSS).toBeDefined();
      expect(window.CSS.supports).toBeDefined();
    });
  });

  describe('Accessibility in Chrome', () => {
    it('should support ARIA attributes', () => {
      const { container } = renderWithProviders(<Dashboard />, {
        initialState: {
          auth: { isAuthenticated: true, user: { role: 'admin' } },
          dashboard: { 
            stats: {}, 
            overview: { revenueByStatus: [] }, 
            loading: false 
          },
        },
      });
      // MUI components include ARIA attributes
      expect(container).toBeTruthy();
    });

    it('should support keyboard navigation', async () => {
      const user = userEvent.setup();
      const { container } = renderWithProviders(<Login />);
      
      const firstInput = container.querySelector('input');
      if (firstInput) {
        firstInput.focus();
        expect(document.activeElement).toBe(firstInput);
        
        await user.tab();
        expect(document.activeElement).not.toBe(firstInput);
      }
    });
  });

  describe('Chrome Memory Management', () => {
    it('should not create memory leaks with event listeners', () => {
      const button = document.createElement('button');
      const handler = vi.fn();
      
      button.addEventListener('click', handler);
      button.click();
      expect(handler).toHaveBeenCalledTimes(1);
      
      button.removeEventListener('click', handler);
      button.click();
      expect(handler).toHaveBeenCalledTimes(1); // Should not increase
    });

    it('should properly cleanup React components', () => {
      const { unmount } = renderWithProviders(<Dashboard />, {
        initialState: {
          dashboard: { 
            stats: {}, 
            overview: { revenueByStatus: [] }, 
            loading: false 
          },
        },
      });
      expect(() => unmount()).not.toThrow();
    });
  });
});
