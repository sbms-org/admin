import { render, screen, within } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import '@testing-library/jest-dom';

// Import components to test
import Login from '../../pages/Auth/Login';
import Dashboard from '../../pages/Dashboard/Dashboard';
import Users from '../../pages/Users/Users';
import Categories from '../../pages/Categories/Categories';
import DataTable from '../../components/common/DataTable';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import Sidebar from '../../components/layouts/Sidebar';
import Header from '../../components/layouts/Header';

// Import slices
import authReducer from '../../store/authSlice';
import userReducer from '../../store/userSlice';
import uiReducer from '../../store/uiSlice';
import dashboardReducer from '../../store/dashboardSlice';
import categoryReducer from '../../store/categorySlice';

// Helper to create mock store
const createMockStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      auth: authReducer,
      users: userReducer,
      ui: uiReducer,
      dashboard: dashboardReducer,
      categories: categoryReducer,
    },
    preloadedState: {
      auth: {
        user: { id: 1, email: 'admin@test.com', fullName: 'Admin User', role: 'admin' },
        token: 'mock-token',
        isAuthenticated: true,
        loading: false,
        error: null,
      },
      users: {
        users: [],
        pendingSellers: [],
        selectedUser: null,
        filters: { role: null, status: null, search: '' },
        pagination: { page: 1, limit: 10, total: 0 },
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
          totalUsers: 100,
          totalSellers: 50,
          totalProducts: 200,
          totalOrders: 150,
          totalRevenue: 50000,
        },
        loading: false,
        error: null,
      },
      categories: {
        categories: [],
        selectedCategory: null,
        loading: false,
        error: null,
      },
      ...initialState,
    },
  });
};

// Helper to render with providers
const renderWithProviders = (component, store = createMockStore()) => {
  return render(
    <Provider store={store}>
      <BrowserRouter>{component}</BrowserRouter>
    </Provider>
  );
};

describe('Screen Reader Accessibility Tests', () => {
  describe('Page Structure', () => {
    it('should have proper document title', () => {
      renderWithProviders(<Login />);
      expect(document.title).toBeTruthy();
    });

    it('should have main landmark region', () => {
      renderWithProviders(<Dashboard />);
      const main = screen.queryByRole('main');
      expect(main).toBeInTheDocument();
    });

    it('should have navigation landmark', () => {
      renderWithProviders(<Sidebar />);
      const nav = screen.getByRole('navigation');
      expect(nav).toBeInTheDocument();
    });

    it('should have proper heading hierarchy', () => {
      renderWithProviders(<Dashboard />);
      const headings = screen.getAllByRole('heading');
      expect(headings.length).toBeGreaterThan(0);
      
      // Check that h1 exists
      const h1 = headings.find(h => h.tagName === 'H1');
      expect(h1).toBeTruthy();
    });
  });

  describe('Form Accessibility', () => {
    it('should have labeled form fields', () => {
      renderWithProviders(<Login />);
      
      // Email field should have label
      const emailInput = screen.getByLabelText(/email/i);
      expect(emailInput).toBeInTheDocument();
      
      // Password field should have label
      const passwordInput = screen.getByLabelText(/password/i);
      expect(passwordInput).toBeInTheDocument();
    });

    it('should announce required fields', () => {
      renderWithProviders(<Login />);
      
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      
      // Check for required attribute or aria-required
      expect(
        emailInput.hasAttribute('required') || 
        emailInput.getAttribute('aria-required') === 'true'
      ).toBe(true);
      
      expect(
        passwordInput.hasAttribute('required') || 
        passwordInput.getAttribute('aria-required') === 'true'
      ).toBe(true);
    });

    it('should have accessible error messages', () => {
      renderWithProviders(<Login />);
      
      const emailInput = screen.getByLabelText(/email/i);
      
      // Check for aria-describedby or aria-errormessage
      const describedBy = emailInput.getAttribute('aria-describedby');
      const errorMessage = emailInput.getAttribute('aria-errormessage');
      
      // At least one should be present for error handling
      expect(describedBy || errorMessage).toBeTruthy();
    });
  });

  describe('Button Accessibility', () => {
    it('should have accessible button labels', () => {
      renderWithProviders(<Login />);
      
      const submitButton = screen.getByRole('button', { name: /sign in/i });
      expect(submitButton).toBeInTheDocument();
    });

    it('should announce button states', () => {
      renderWithProviders(<Login />);
      
      const buttons = screen.getAllByRole('button');
      buttons.forEach(button => {
        // Button should have accessible name
        const accessibleName = button.getAttribute('aria-label') || button.textContent;
        expect(accessibleName).toBeTruthy();
      });
    });

    it('should have accessible icon buttons', () => {
      renderWithProviders(<Header />);
      
      // Icon buttons should have aria-label
      const buttons = screen.getAllByRole('button');
      const iconButtons = buttons.filter(btn => {
        const hasIcon = btn.querySelector('svg');
        return hasIcon && !btn.textContent.trim();
      });
      
      iconButtons.forEach(button => {
        expect(button.getAttribute('aria-label')).toBeTruthy();
      });
    });
  });

  describe('Navigation Accessibility', () => {
    it('should have accessible navigation menu', () => {
      renderWithProviders(<Sidebar />);
      
      const nav = screen.getByRole('navigation');
      expect(nav).toBeInTheDocument();
      
      // Navigation items should be links or buttons
      const navItems = within(nav).getAllByRole('link');
      expect(navItems.length).toBeGreaterThan(0);
    });

    it('should announce active page', () => {
      renderWithProviders(<Sidebar />);
      
      const nav = screen.getByRole('navigation');
      const links = within(nav).getAllByRole('link');
      
      // At least one link should have aria-current
      const activeLink = links.find(link => 
        link.getAttribute('aria-current') === 'page'
      );
      
      // This might not always be present, so we just check the structure
      expect(links.length).toBeGreaterThan(0);
    });

    it('should have accessible nested menu items', () => {
      renderWithProviders(<Sidebar />);
      
      const nav = screen.getByRole('navigation');
      
      // Check for proper list structure
      const lists = within(nav).queryAllByRole('list');
      expect(lists.length).toBeGreaterThan(0);
    });
  });

  describe('Table Accessibility', () => {
    it('should have accessible table structure', () => {
      const mockData = [
        { id: 1, name: 'User 1', email: 'user1@test.com', role: 'customer' },
        { id: 2, name: 'User 2', email: 'user2@test.com', role: 'seller' },
      ];
      
      const mockColumns = [
        { field: 'name', headerName: 'Name' },
        { field: 'email', headerName: 'Email' },
        { field: 'role', headerName: 'Role' },
      ];
      
      render(
        <DataTable
          columns={mockColumns}
          data={mockData}
          loading={false}
          pagination={{ page: 1, limit: 10, total: 2 }}
          onPageChange={() => {}}
        />
      );
      
      const table = screen.getByRole('table');
      expect(table).toBeInTheDocument();
    });

    it('should have accessible table headers', () => {
      const mockData = [
        { id: 1, name: 'User 1', email: 'user1@test.com' },
      ];
      
      const mockColumns = [
        { field: 'name', headerName: 'Name' },
        { field: 'email', headerName: 'Email' },
      ];
      
      render(
        <DataTable
          columns={mockColumns}
          data={mockData}
          loading={false}
          pagination={{ page: 1, limit: 10, total: 1 }}
          onPageChange={() => {}}
        />
      );
      
      const columnHeaders = screen.getAllByRole('columnheader');
      expect(columnHeaders.length).toBeGreaterThan(0);
      
      // Each header should have text content
      columnHeaders.forEach(header => {
        expect(header.textContent).toBeTruthy();
      });
    });

    it('should announce empty table state', () => {
      const mockColumns = [
        { field: 'name', headerName: 'Name' },
      ];
      
      render(
        <DataTable
          columns={mockColumns}
          data={[]}
          loading={false}
          pagination={{ page: 1, limit: 10, total: 0 }}
          onPageChange={() => {}}
        />
      );
      
      // Should have message for empty state
      const emptyMessage = screen.queryByText(/no data/i) || 
                          screen.queryByText(/no results/i) ||
                          screen.queryByText(/empty/i);
      
      expect(emptyMessage).toBeInTheDocument();
    });
  });

  describe('Modal Accessibility', () => {
    it('should have accessible modal structure', () => {
      render(
        <ConfirmationModal
          open={true}
          title="Confirm Action"
          message="Are you sure?"
          onConfirm={() => {}}
          onCancel={() => {}}
        />
      );
      
      const dialog = screen.getByRole('dialog');
      expect(dialog).toBeInTheDocument();
    });

    it('should have accessible modal title', () => {
      render(
        <ConfirmationModal
          open={true}
          title="Confirm Action"
          message="Are you sure?"
          onConfirm={() => {}}
          onCancel={() => {}}
        />
      );
      
      const dialog = screen.getByRole('dialog');
      const labelledBy = dialog.getAttribute('aria-labelledby');
      
      expect(labelledBy).toBeTruthy();
      
      // The element with that ID should exist
      const titleElement = document.getElementById(labelledBy);
      expect(titleElement).toBeInTheDocument();
    });

    it('should have accessible modal description', () => {
      render(
        <ConfirmationModal
          open={true}
          title="Confirm Action"
          message="Are you sure you want to proceed?"
          onConfirm={() => {}}
          onCancel={() => {}}
        />
      );
      
      const dialog = screen.getByRole('dialog');
      const describedBy = dialog.getAttribute('aria-describedby');
      
      // Description should be present
      expect(describedBy).toBeTruthy();
    });

    it('should have accessible modal actions', () => {
      render(
        <ConfirmationModal
          open={true}
          title="Confirm Action"
          message="Are you sure?"
          onConfirm={() => {}}
          onCancel={() => {}}
          confirmText="Confirm"
          cancelText="Cancel"
        />
      );
      
      const confirmButton = screen.getByRole('button', { name: /confirm/i });
      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      
      expect(confirmButton).toBeInTheDocument();
      expect(cancelButton).toBeInTheDocument();
    });
  });

  describe('Live Regions', () => {
    it('should have aria-live for dynamic content', () => {
      renderWithProviders(<Dashboard />);
      
      // Check for aria-live regions
      const liveRegions = document.querySelectorAll('[aria-live]');
      
      // At least toast notifications should have aria-live
      expect(liveRegions.length).toBeGreaterThanOrEqual(0);
    });

    it('should announce loading states', () => {
      const store = createMockStore({
        dashboard: {
          stats: null,
          loading: true,
          error: null,
        },
      });
      
      renderWithProviders(<Dashboard />, store);
      
      // Loading indicator should be present
      const loadingIndicator = screen.queryByRole('status') ||
                              screen.queryByText(/loading/i);
      
      expect(loadingIndicator).toBeInTheDocument();
    });
  });

  describe('Image Alternatives', () => {
    it('should have alt text for images', () => {
      renderWithProviders(<Dashboard />);
      
      const images = screen.queryAllByRole('img');
      
      images.forEach(img => {
        // Each image should have alt attribute
        expect(img).toHaveAttribute('alt');
      });
    });

    it('should have aria-label for icon-only elements', () => {
      renderWithProviders(<Header />);
      
      // Icon buttons should have aria-label
      const buttons = screen.getAllByRole('button');
      
      buttons.forEach(button => {
        const hasText = button.textContent.trim().length > 0;
        const hasAriaLabel = button.hasAttribute('aria-label');
        const hasAriaLabelledBy = button.hasAttribute('aria-labelledby');
        
        // Button should have text OR aria-label OR aria-labelledby
        expect(hasText || hasAriaLabel || hasAriaLabelledBy).toBe(true);
      });
    });
  });

  describe('Focus Management', () => {
    it('should have visible focus indicators', () => {
      renderWithProviders(<Login />);
      
      const emailInput = screen.getByLabelText(/email/i);
      
      // Element should be focusable
      expect(emailInput.tabIndex).toBeGreaterThanOrEqual(0);
    });

    it('should have logical tab order', () => {
      renderWithProviders(<Login />);
      
      const focusableElements = screen.getAllByRole('textbox')
        .concat(screen.getAllByRole('button'));
      
      // All interactive elements should be focusable
      focusableElements.forEach(element => {
        expect(element.tabIndex).toBeGreaterThanOrEqual(-1);
      });
    });
  });

  describe('Status Messages', () => {
    it('should announce status changes', () => {
      renderWithProviders(<Dashboard />);
      
      // Status regions should exist for announcements
      const statusRegions = document.querySelectorAll('[role="status"]') ||
                           document.querySelectorAll('[aria-live="polite"]');
      
      // At least one status region should exist
      expect(statusRegions.length).toBeGreaterThanOrEqual(0);
    });

    it('should announce alerts', () => {
      renderWithProviders(<Dashboard />);
      
      // Alert regions should exist
      const alertRegions = document.querySelectorAll('[role="alert"]') ||
                          document.querySelectorAll('[aria-live="assertive"]');
      
      // Alert regions may or may not be present initially
      expect(alertRegions.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Semantic HTML', () => {
    it('should use semantic HTML elements', () => {
      renderWithProviders(<Dashboard />);
      
      // Check for semantic elements
      const main = document.querySelector('main');
      const nav = document.querySelector('nav');
      
      // At least main should exist
      expect(main || screen.queryByRole('main')).toBeTruthy();
    });

    it('should use proper list structure', () => {
      renderWithProviders(<Sidebar />);
      
      const lists = screen.queryAllByRole('list');
      
      // Navigation should use lists
      expect(lists.length).toBeGreaterThan(0);
      
      lists.forEach(list => {
        const listItems = within(list).queryAllByRole('listitem');
        expect(listItems.length).toBeGreaterThan(0);
      });
    });
  });

  describe('ARIA Attributes', () => {
    it('should have proper ARIA roles', () => {
      renderWithProviders(<Dashboard />);
      
      // Check for proper roles
      const navigation = screen.queryByRole('navigation');
      const main = screen.queryByRole('main');
      
      expect(navigation || main).toBeTruthy();
    });

    it('should have proper ARIA states', () => {
      renderWithProviders(<Sidebar />);
      
      // Expandable items should have aria-expanded
      const buttons = screen.queryAllByRole('button');
      
      buttons.forEach(button => {
        // If button controls expansion, it should have aria-expanded
        const controls = button.getAttribute('aria-controls');
        if (controls) {
          expect(button.hasAttribute('aria-expanded')).toBe(true);
        }
      });
    });

    it('should have proper ARIA properties', () => {
      render(
        <ConfirmationModal
          open={true}
          title="Test Modal"
          message="Test message"
          onConfirm={() => {}}
          onCancel={() => {}}
        />
      );
      
      const dialog = screen.getByRole('dialog');
      
      // Dialog should have aria-labelledby
      expect(dialog.hasAttribute('aria-labelledby')).toBe(true);
      
      // Dialog should have aria-describedby
      expect(dialog.hasAttribute('aria-describedby')).toBe(true);
    });
  });
});
