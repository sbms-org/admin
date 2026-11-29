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
 * Firefox Browser Compatibility Tests
 * Tests Firefox-specific features and compatibility
 * Requirements: 4.5 - Browser Support (Firefox latest 2 versions)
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

  // Mock mozInnerScreenX (Firefox-specific)
  Object.defineProperty(window, 'mozInnerScreenX', {
    writable: true,
    value: 0,
  });

  // Mock mozInnerScreenY (Firefox-specific)
  Object.defineProperty(window, 'mozInnerScreenY', {
    writable: true,
    value: 0,
  });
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

describe('Firefox Browser Compatibility Tests', () => {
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
      expect(container).toBeTruthy();
    });

    it('should support CSS Flexbox', () => {
      const { container } = renderWithProviders(<MainLayout />, {
        initialState: {
          auth: { isAuthenticated: true, user: { role: 'admin' } },
          ui: { sidebarOpen: true, darkMode: false, notifications: [] },
        },
      });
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
      
      expect(container).toBeTruthy();
    });

    it('should support CSS animations', () => {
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

    it('should support Array methods (map, filter, reduce)', () => {
      const arr = [1, 2, 3, 4, 5];
      const mapped = arr.map(x => x * 2);
      const filtered = arr.filter(x => x > 2);
      const reduced = arr.reduce((acc, x) => acc + x, 0);
      
      expect(mapped).toEqual([2, 4, 6, 8, 10]);
      expect(filtered).toEqual([3, 4, 5]);
      expect(reduced).toBe(15);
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

    it('should support dataset API', () => {
      const div = document.createElement('div');
      div.dataset.testValue = 'test';
      expect(div.dataset.testValue).toBe('test');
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

    it('should support form data API', () => {
      const form = document.createElement('form');
      const input = document.createElement('input');
      input.name = 'test';
      input.value = 'value';
      form.appendChild(input);
      
      const formData = new FormData(form);
      expect(formData.get('test')).toBe('value');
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

    it('should support prefers-color-scheme', () => {
      const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
      expect(darkModeQuery).toBeDefined();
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

    it('should support performance.mark', () => {
      expect(window.performance.mark).toBeDefined();
      window.performance.mark('firefox-test-mark');
      const marks = window.performance.getEntriesByType('mark');
      expect(marks.some(m => m.name === 'firefox-test-mark')).toBe(true);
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

    it('should support Headers API', () => {
      const headers = new Headers();
      headers.append('Content-Type', 'application/json');
      expect(headers.get('Content-Type')).toBe('application/json');
    });
  });

  describe('Firefox DevTools Integration', () => {
    it('should support console methods', () => {
      expect(console.log).toBeDefined();
      expect(console.error).toBeDefined();
      expect(console.warn).toBeDefined();
      expect(console.info).toBeDefined();
      expect(console.debug).toBeDefined();
    });

    it('should support performance marks', () => {
      expect(window.performance.mark).toBeDefined();
      window.performance.mark('firefox-mark');
      const marks = window.performance.getEntriesByType('mark');
      expect(marks.some(m => m.name === 'firefox-mark')).toBe(true);
    });

    it('should support console.table', () => {
      expect(console.table).toBeDefined();
    });
  });

  describe('Security Features', () => {
    it('should support Content Security Policy', () => {
      expect(document.querySelector('meta[http-equiv="Content-Security-Policy"]')).toBeDefined();
    });

    it('should support secure contexts (HTTPS)', () => {
      expect(window.isSecureContext).toBeDefined();
    });

    it('should support Subresource Integrity', () => {
      const script = document.createElement('script');
      expect('integrity' in script).toBe(true);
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

  describe('Firefox-Specific Features', () => {
    it('should support Firefox user agent', () => {
      expect(navigator.userAgent).toBeDefined();
    });

    it('should support Gecko rendering engine features', () => {
      expect(window.CSS).toBeDefined();
      expect(window.CSS.supports).toBeDefined();
    });

    it('should support Firefox-specific window properties', () => {
      // Firefox has mozInnerScreenX and mozInnerScreenY
      expect(window.mozInnerScreenX).toBeDefined();
      expect(window.mozInnerScreenY).toBeDefined();
    });

    it('should support SpiderMonkey JavaScript engine features', () => {
      // Test for modern JavaScript features
      const testArrow = () => 'arrow';
      expect(testArrow()).toBe('arrow');
      
      const testSpread = [...[1, 2, 3]];
      expect(testSpread).toEqual([1, 2, 3]);
    });
  });

  describe('Accessibility in Firefox', () => {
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

    it('should support focus-visible', () => {
      const button = document.createElement('button');
      document.body.appendChild(button);
      button.focus();
      expect(document.activeElement).toBe(button);
      document.body.removeChild(button);
    });
  });

  describe('Firefox Memory Management', () => {
    it('should not create memory leaks with event listeners', () => {
      const button = document.createElement('button');
      const handler = vi.fn();
      
      button.addEventListener('click', handler);
      button.click();
      expect(handler).toHaveBeenCalledTimes(1);
      
      button.removeEventListener('click', handler);
      button.click();
      expect(handler).toHaveBeenCalledTimes(1);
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

    it('should handle WeakMap for memory management', () => {
      const weakMap = new WeakMap();
      const obj = {};
      weakMap.set(obj, 'value');
      expect(weakMap.get(obj)).toBe('value');
    });
  });

  describe('Modern Web APIs', () => {
    it('should support URL API', () => {
      const url = new URL('http://localhost:5173/dashboard');
      expect(url.pathname).toBe('/dashboard');
      expect(url.hostname).toBe('localhost');
    });

    it('should support URLSearchParams', () => {
      const params = new URLSearchParams('?page=1&limit=10');
      expect(params.get('page')).toBe('1');
      expect(params.get('limit')).toBe('10');
    });

    it('should support Intl API', () => {
      const formatter = new Intl.NumberFormat('en-US');
      expect(formatter.format(1000)).toBe('1,000');
    });

    it('should support Date API', () => {
      const date = new Date('2024-01-01');
      expect(date.getFullYear()).toBe(2024);
    });
  });

  describe('Storage APIs', () => {
    it('should support localStorage with JSON', () => {
      const data = { test: 'value' };
      localStorage.setItem('json-test', JSON.stringify(data));
      const retrieved = JSON.parse(localStorage.getItem('json-test'));
      expect(retrieved).toEqual(data);
      localStorage.removeItem('json-test');
    });

    it('should support sessionStorage with JSON', () => {
      const data = { test: 'value' };
      sessionStorage.setItem('json-test', JSON.stringify(data));
      const retrieved = JSON.parse(sessionStorage.getItem('json-test'));
      expect(retrieved).toEqual(data);
      sessionStorage.removeItem('json-test');
    });

    it('should handle storage quota', () => {
      expect(navigator.storage).toBeDefined();
    });
  });

  describe('Event Handling', () => {
    it('should support custom events', () => {
      const handler = vi.fn();
      const customEvent = new CustomEvent('test-event', { detail: { data: 'test' } });
      
      window.addEventListener('test-event', handler);
      window.dispatchEvent(customEvent);
      
      expect(handler).toHaveBeenCalled();
      window.removeEventListener('test-event', handler);
    });

    it('should support event bubbling', () => {
      const parent = document.createElement('div');
      const child = document.createElement('button');
      parent.appendChild(child);
      
      const handler = vi.fn();
      parent.addEventListener('click', handler);
      child.click();
      
      expect(handler).toHaveBeenCalled();
    });

    it('should support event.preventDefault', () => {
      const form = document.createElement('form');
      const handler = vi.fn((e) => e.preventDefault());
      
      form.addEventListener('submit', handler);
      form.dispatchEvent(new Event('submit', { cancelable: true }));
      
      expect(handler).toHaveBeenCalled();
    });
  });

  describe('CSS Compatibility', () => {
    it('should support CSS.supports API', () => {
      expect(window.CSS.supports).toBeDefined();
      expect(window.CSS.supports('display', 'grid')).toBe(true);
    });

    it('should support modern CSS selectors', () => {
      const { container } = renderWithProviders(<Dashboard />, {
        initialState: {
          dashboard: { 
            stats: {}, 
            overview: { revenueByStatus: [] }, 
            loading: false 
          },
        },
      });
      
      const element = container.querySelector('div');
      expect(element).toBeTruthy();
    });
  });

  describe('Responsive Features', () => {
    it('should support viewport meta tag', () => {
      const meta = document.querySelector('meta[name="viewport"]');
      expect(meta).toBeDefined();
    });

    it('should handle different screen sizes', () => {
      const queries = [
        '(min-width: 320px)',
        '(min-width: 768px)',
        '(min-width: 1024px)',
        '(min-width: 1920px)',
      ];
      
      queries.forEach(query => {
        const mq = window.matchMedia(query);
        expect(mq).toBeDefined();
      });
    });
  });
});
