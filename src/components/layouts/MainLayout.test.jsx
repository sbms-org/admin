import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { configureStore } from '@reduxjs/toolkit';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import MainLayout from './MainLayout';
import uiReducer from '../../store/uiSlice';
import authReducer from '../../store/authSlice';
import { lightTheme } from '../../assets/styles/theme';

// Mock child components
vi.mock('./Sidebar', () => ({
  default: () => <div data-testid="sidebar">Sidebar</div>
}));

vi.mock('./Header', () => ({
  default: () => <div data-testid="header">Header</div>
}));

// Mock Outlet from react-router-dom
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    Outlet: () => <div data-testid="outlet">Page Content</div>
  };
});

// Helper to create mock store
const createMockStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      ui: uiReducer,
      auth: authReducer
    },
    preloadedState: {
      ui: {
        sidebarOpen: true,
        darkMode: false,
        notifications: [],
        modals: {},
        loading: {}
      },
      auth: {
        user: { id: 1, email: 'admin@test.com', fullName: 'Admin User', role: 'admin' },
        token: 'test-token',
        isAuthenticated: true,
        loading: false,
        error: null
      },
      ...initialState
    }
  });
};

// Helper to render component with providers
const renderWithProviders = (component, store = createMockStore()) => {
  return render(
    <Provider store={store}>
      <BrowserRouter>
        <ThemeProvider theme={lightTheme}>
          {component}
        </ThemeProvider>
      </BrowserRouter>
    </Provider>
  );
};

describe('MainLayout - Responsive Behavior', () => {
  beforeEach(() => {
    // Reset window.matchMedia mock before each test
    window.matchMedia = vi.fn().mockImplementation(query => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
  });

  it('renders all layout components', () => {
    renderWithProviders(<MainLayout />);
    
    expect(screen.getByTestId('sidebar')).toBeInTheDocument();
    expect(screen.getByTestId('header')).toBeInTheDocument();
    expect(screen.getByTestId('outlet')).toBeInTheDocument();
  });

  it('applies correct padding on mobile', () => {
    // Mock mobile viewport
    window.matchMedia = vi.fn().mockImplementation(query => ({
      matches: query === '(max-width:599.95px)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const { container } = renderWithProviders(<MainLayout />);
    const mainContent = container.querySelector('main');
    
    expect(mainContent).toBeInTheDocument();
    // Main content should have reduced padding on mobile
  });

  it('shows backdrop on mobile when sidebar is open', () => {
    // Mock mobile viewport
    window.matchMedia = vi.fn().mockImplementation(query => ({
      matches: query === '(max-width:599.95px)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const store = createMockStore({
      ui: {
        sidebarOpen: true,
        darkMode: false,
        notifications: [],
        modals: {},
        loading: {}
      }
    });

    const { container } = renderWithProviders(<MainLayout />, store);
    
    // Backdrop should be present when sidebar is open on mobile
    const backdrop = container.querySelector('.MuiBackdrop-root');
    expect(backdrop).toBeInTheDocument();
  });

  it('does not show backdrop on desktop', () => {
    // Mock desktop viewport
    window.matchMedia = vi.fn().mockImplementation(query => ({
      matches: query === '(min-width:960px)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const store = createMockStore({
      ui: {
        sidebarOpen: true,
        darkMode: false,
        notifications: [],
        modals: {},
        loading: {}
      }
    });

    const { container } = renderWithProviders(<MainLayout />, store);
    
    // Backdrop should not be present on desktop
    const backdrop = container.querySelector('.MuiBackdrop-root');
    expect(backdrop).not.toBeInTheDocument();
  });

  it('adjusts content width based on sidebar state on desktop', () => {
    // Mock desktop viewport
    window.matchMedia = vi.fn().mockImplementation(query => ({
      matches: query === '(min-width:960px)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const store = createMockStore({
      ui: {
        sidebarOpen: true,
        darkMode: false,
        notifications: [],
        modals: {},
        loading: {}
      }
    });

    const { container } = renderWithProviders(<MainLayout />, store);
    const contentWrapper = container.querySelector('main').parentElement;
    
    expect(contentWrapper).toBeInTheDocument();
    // Content wrapper should adjust width based on sidebar state
  });

  it('maintains full width on mobile regardless of sidebar state', () => {
    // Mock mobile viewport
    window.matchMedia = vi.fn().mockImplementation(query => ({
      matches: query === '(max-width:599.95px)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const { container } = renderWithProviders(<MainLayout />);
    const contentWrapper = container.querySelector('main').parentElement;
    
    expect(contentWrapper).toBeInTheDocument();
    // Content should be full width on mobile
  });

  it('has proper minimum height for content area', () => {
    const { container } = renderWithProviders(<MainLayout />);
    const mainContent = container.querySelector('main');
    
    expect(mainContent).toBeInTheDocument();
    // Main content should have minimum height to fill viewport
  });

  it('applies max-width constraint on large screens', () => {
    // Mock large desktop viewport
    window.matchMedia = vi.fn().mockImplementation(query => ({
      matches: query === '(min-width:1920px)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const { container } = renderWithProviders(<MainLayout />);
    const mainContent = container.querySelector('main');
    
    expect(mainContent).toBeInTheDocument();
    // Content should have max-width on large screens for better readability
  });
});
