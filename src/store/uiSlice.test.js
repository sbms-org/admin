import { configureStore } from '@reduxjs/toolkit';
import uiReducer, { toggleDarkMode } from './uiSlice';

// Mock localStorage
const localStorageMock = (() => {
  let store = {};
  return {
    getItem: (key) => store[key] || null,
    setItem: (key, value) => {
      store[key] = value.toString();
    },
    clear: () => {
      store = {};
    }
  };
})();

global.localStorage = localStorageMock;

describe('uiSlice - Dark Mode', () => {
  let store;

  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    
    // Create a fresh store for each test
    store = configureStore({
      reducer: {
        ui: uiReducer
      }
    });
  });

  test('should initialize with dark mode from localStorage', () => {
    // Set dark mode in localStorage
    localStorage.setItem('darkMode', 'true');
    
    // Create new store to test initialization
    const newStore = configureStore({
      reducer: {
        ui: uiReducer
      }
    });
    
    const state = newStore.getState().ui;
    expect(state.darkMode).toBe(true);
  });

  test('should initialize with light mode when localStorage is empty', () => {
    const state = store.getState().ui;
    expect(state.darkMode).toBe(false);
  });

  test('should toggle dark mode and persist to localStorage', () => {
    // Initial state should be light mode
    let state = store.getState().ui;
    expect(state.darkMode).toBe(false);
    
    // Toggle to dark mode
    store.dispatch(toggleDarkMode());
    state = store.getState().ui;
    expect(state.darkMode).toBe(true);
    expect(localStorage.getItem('darkMode')).toBe('true');
    
    // Toggle back to light mode
    store.dispatch(toggleDarkMode());
    state = store.getState().ui;
    expect(state.darkMode).toBe(false);
    expect(localStorage.getItem('darkMode')).toBe('false');
  });

  test('should handle localStorage errors gracefully', () => {
    // Mock localStorage.setItem to throw an error
    const originalSetItem = localStorage.setItem;
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    
    localStorage.setItem = () => {
      throw new Error('Storage quota exceeded');
    };
    
    // Should not throw error
    expect(() => {
      store.dispatch(toggleDarkMode());
    }).not.toThrow();
    
    // Should log error
    expect(consoleErrorSpy).toHaveBeenCalled();
    
    // Restore
    localStorage.setItem = originalSetItem;
    consoleErrorSpy.mockRestore();
  });
});
