import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { ThemeProvider, createTheme } from '@mui/material';
import Sidebar from './Sidebar';
import uiReducer from '../../store/uiSlice';

// Mock useNavigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useLocation: () => ({ pathname: '/' })
  };
});

// Helper function to create a test store
const createTestStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      ui: uiReducer
    },
    preloadedState: {
      ui: {
        sidebarOpen: true,
        darkMode: false,
        notifications: [],
        modals: {
          confirmDelete: { open: false, data: null },
          userDetails: { open: false, userId: null },
          orderDetails: { open: false, orderId: null }
        },
        loading: {
          global: false,
          specific: {}
        },
        ...initialState
      }
    }
  });
};

// Helper function to render component with providers
const renderWithProviders = (component, { store = createTestStore(), ...options } = {}) => {
  const theme = createTheme();
  return render(
    <Provider store={store}>
      <BrowserRouter>
        <ThemeProvider theme={theme}>
          {component}
        </ThemeProvider>
      </BrowserRouter>
    </Provider>,
    options
  );
};

describe('Sidebar Component', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  it('renders the sidebar with logo and brand name', () => {
    renderWithProviders(<Sidebar />);

    expect(screen.getByText('ServiceBook')).toBeInTheDocument();
  });

  it('renders all navigation menu items', () => {
    renderWithProviders(<Sidebar />);

    const menuItems = [
      'Dashboard',
      'Users',
      'Categories',
      'Products',
      'Orders',
      'Payments',
      'CMS',
      'Reports',
      'Settings'
    ];

    menuItems.forEach(item => {
      expect(screen.getByText(item)).toBeInTheDocument();
    });
  });

  it('navigates to correct route when menu item is clicked', async () => {
    renderWithProviders(<Sidebar />);

    const usersMenuItem = screen.getByText('Users');
    fireEvent.click(usersMenuItem);

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/users');
    });
  });

  it('highlights active route', () => {
    // Mock location to be on /users
    vi.mocked(require('react-router-dom').useLocation).mockReturnValue({
      pathname: '/users'
    });

    renderWithProviders(<Sidebar />);

    const usersButton = screen.getByText('Users').closest('button');
    expect(usersButton).toHaveClass('Mui-selected');
  });

  it('renders footer with version information when sidebar is open', () => {
    renderWithProviders(<Sidebar />);

    expect(screen.getByText('ServiceBook Portal v1.0.0')).toBeInTheDocument();
  });

  it('collapses sidebar when sidebarOpen is false', () => {
    const store = createTestStore({ sidebarOpen: false });
    renderWithProviders(<Sidebar />, { store });

    // When collapsed, the drawer paper should have reduced width
    const drawer = document.querySelector('.MuiDrawer-paper');
    expect(drawer).toHaveStyle({ width: '70px' });
  });

  it('expands sidebar when sidebarOpen is true', () => {
    const store = createTestStore({ sidebarOpen: true });
    renderWithProviders(<Sidebar />, { store });

    // When expanded, the drawer paper should have full width
    const drawer = document.querySelector('.MuiDrawer-paper');
    expect(drawer).toHaveStyle({ width: '260px' });
  });

  it('hides text labels when sidebar is collapsed', () => {
    const store = createTestStore({ sidebarOpen: false });
    const { container } = renderWithProviders(<Sidebar />, { store });

    // Check that menu item text is not visible when collapsed
    const listItemText = container.querySelector('.MuiListItemText-root');
    expect(listItemText).not.toBeInTheDocument();
  });

  it('shows text labels when sidebar is expanded', () => {
    const store = createTestStore({ sidebarOpen: true });
    const { container } = renderWithProviders(<Sidebar />, { store });

    // Check that menu item text is visible when expanded
    const listItemText = container.querySelector('.MuiListItemText-root');
    expect(listItemText).toBeInTheDocument();
  });

  it('hides footer when sidebar is collapsed', () => {
    const store = createTestStore({ sidebarOpen: false });
    renderWithProviders(<Sidebar />, { store });

    // Footer should not be visible when collapsed
    expect(screen.queryByText('ServiceBook Portal v1.0.0')).not.toBeInTheDocument();
  });

  it('applies smooth transition when toggling sidebar', () => {
    const store = createTestStore({ sidebarOpen: true });
    renderWithProviders(<Sidebar />, { store });

    const drawer = document.querySelector('.MuiDrawer-paper');
    const styles = window.getComputedStyle(drawer);

    // Check that transition is applied
    expect(styles.transition).toContain('width');
  });
});
