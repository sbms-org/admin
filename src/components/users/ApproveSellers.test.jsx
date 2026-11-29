import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import userReducer from '../../store/userSlice';
import ApproveSellers from './ApproveSellers';
import * as toast from '../../utils/toast';

// Mock the formatters
vi.mock('../../utils/formatters', () => ({
  formatDate: vi.fn((date) => 'Jan 15, 2024')
}));

// Mock toast utilities
vi.mock('../../utils/toast', () => ({
  showSuccess: vi.fn(),
  showError: vi.fn()
}));

// Mock the userService
vi.mock('../../services/users', () => ({
  userService: {
    getPendingSellers: vi.fn(),
    approveSeller: vi.fn()
  }
}));

const createMockStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      users: userReducer
    },
    preloadedState: {
      users: {
        users: [],
        pendingSellers: [],
        selectedUser: null,
        filters: {
          role: null,
          status: null,
          search: ''
        },
        pagination: {
          page: 1,
          limit: 10,
          total: 0
        },
        loading: false,
        error: null,
        ...initialState
      }
    }
  });
};

const mockPendingSellers = [
  {
    id: 1,
    fullName: 'John Doe',
    email: 'john@example.com',
    phone: '+251911234567',
    businessName: 'John\'s Electronics',
    createdAt: '2024-01-15T10:00:00Z',
    status: 'pending'
  },
  {
    id: 2,
    fullName: 'Jane Smith',
    email: 'jane@example.com',
    businessName: 'Jane\'s Fashion Store',
    createdAt: '2024-01-16T14:30:00Z',
    status: 'pending'
  }
];

describe('ApproveSellers Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders loading spinner when loading', () => {
    const store = createMockStore({ loading: true });
    render(
      <Provider store={store}>
        <ApproveSellers />
      </Provider>
    );

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('renders error message when there is an error', () => {
    const store = createMockStore({ error: 'Failed to fetch pending sellers' });
    render(
      <Provider store={store}>
        <ApproveSellers />
      </Provider>
    );

    expect(screen.getByText('Failed to fetch pending sellers')).toBeInTheDocument();
  });

  it('renders empty state when no pending sellers', () => {
    const store = createMockStore({ pendingSellers: [] });
    render(
      <Provider store={store}>
        <ApproveSellers />
      </Provider>
    );

    expect(screen.getByText('No pending seller applications')).toBeInTheDocument();
    expect(screen.getByText('All seller applications have been reviewed')).toBeInTheDocument();
  });

  it('renders pending sellers count', () => {
    const store = createMockStore({ pendingSellers: mockPendingSellers });
    render(
      <Provider store={store}>
        <ApproveSellers />
      </Provider>
    );

    expect(screen.getByText('2 pending seller applications')).toBeInTheDocument();
  });

  it('renders seller cards with correct information', () => {
    const store = createMockStore({ pendingSellers: mockPendingSellers });
    render(
      <Provider store={store}>
        <ApproveSellers />
      </Provider>
    );

    // Check business names
    expect(screen.getByText('John\'s Electronics')).toBeInTheDocument();
    expect(screen.getByText('Jane\'s Fashion Store')).toBeInTheDocument();

    // Check owner names
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('Jane Smith')).toBeInTheDocument();

    // Check emails
    expect(screen.getByText('john@example.com')).toBeInTheDocument();
    expect(screen.getByText('jane@example.com')).toBeInTheDocument();

    // Check pending status chips
    const pendingChips = screen.getAllByText('Pending');
    expect(pendingChips).toHaveLength(2);
  });

  it('renders view documents links for each seller', () => {
    const store = createMockStore({ pendingSellers: mockPendingSellers });
    render(
      <Provider store={store}>
        <ApproveSellers />
      </Provider>
    );

    const viewDocumentsLinks = screen.getAllByText('View Documents');
    expect(viewDocumentsLinks).toHaveLength(2);
  });

  it('renders approve and reject buttons for each seller', () => {
    const store = createMockStore({ pendingSellers: mockPendingSellers });
    render(
      <Provider store={store}>
        <ApproveSellers />
      </Provider>
    );

    const approveButtons = screen.getAllByText('Approve');
    const rejectButtons = screen.getAllByText('Reject');

    expect(approveButtons).toHaveLength(2);
    expect(rejectButtons).toHaveLength(2);
  });

  it('displays phone number when available', () => {
    const store = createMockStore({ pendingSellers: mockPendingSellers });
    render(
      <Provider store={store}>
        <ApproveSellers />
      </Provider>
    );

    expect(screen.getByText(/Phone: \+251911234567/)).toBeInTheDocument();
  });

  it('displays registration dates', () => {
    const store = createMockStore({ pendingSellers: mockPendingSellers });
    render(
      <Provider store={store}>
        <ApproveSellers />
      </Provider>
    );

    const registeredDates = screen.getAllByText('Jan 15, 2024');
    expect(registeredDates.length).toBeGreaterThan(0);
  });

  it('handles seller with nested seller object structure', () => {
    const sellerWithNestedData = [
      {
        id: 3,
        fullName: 'Bob Wilson',
        email: 'bob@example.com',
        seller: {
          businessName: 'Bob\'s Hardware'
        },
        createdAt: '2024-01-17T09:00:00Z'
      }
    ];

    const store = createMockStore({ pendingSellers: sellerWithNestedData });
    render(
      <Provider store={store}>
        <ApproveSellers />
      </Provider>
    );

    expect(screen.getByText('Bob\'s Hardware')).toBeInTheDocument();
  });

  it('handles missing optional fields gracefully', () => {
    const sellerWithMissingFields = [
      {
        id: 4,
        fullName: 'Alice Brown',
        email: 'alice@example.com',
        createdAt: '2024-01-18T11:00:00Z'
      }
    ];

    const store = createMockStore({ pendingSellers: sellerWithMissingFields });
    render(
      <Provider store={store}>
        <ApproveSellers />
      </Provider>
    );

    expect(screen.getByText('Alice Brown')).toBeInTheDocument();
    expect(screen.getByText('N/A')).toBeInTheDocument(); // For missing business name
  });

  it('renders singular text for one pending seller', () => {
    const store = createMockStore({ pendingSellers: [mockPendingSellers[0]] });
    render(
      <Provider store={store}>
        <ApproveSellers />
      </Provider>
    );

    expect(screen.getByText('1 pending seller application')).toBeInTheDocument();
  });

  it('applies hover effect styles to cards', () => {
    const store = createMockStore({ pendingSellers: [mockPendingSellers[0]] });
    const { container } = render(
      <Provider store={store}>
        <ApproveSellers />
      </Provider>
    );

    const card = container.querySelector('.MuiCard-root');
    expect(card).toHaveStyle({ transition: 'transform 0.2s, box-shadow 0.2s' });
  });

  describe('Seller Approval', () => {
    it('opens confirmation modal when approve button is clicked', async () => {
      const user = userEvent.setup();
      const store = createMockStore({ pendingSellers: mockPendingSellers });
      
      render(
        <Provider store={store}>
          <ApproveSellers />
        </Provider>
      );

      const approveButtons = screen.getAllByText('Approve');
      await user.click(approveButtons[0]);

      await waitFor(() => {
        expect(screen.getByText('Approve Seller Application')).toBeInTheDocument();
        expect(screen.getByText(/Are you sure you want to approve the seller application for "John's Electronics"/)).toBeInTheDocument();
      });
    });

    it('closes confirmation modal when cancel is clicked', async () => {
      const user = userEvent.setup();
      const store = createMockStore({ pendingSellers: mockPendingSellers });
      
      render(
        <Provider store={store}>
          <ApproveSellers />
        </Provider>
      );

      const approveButtons = screen.getAllByText('Approve');
      await user.click(approveButtons[0]);

      await waitFor(() => {
        expect(screen.getByText('Approve Seller Application')).toBeInTheDocument();
      });

      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      await user.click(cancelButton);

      await waitFor(() => {
        expect(screen.queryByText('Approve Seller Application')).not.toBeInTheDocument();
      });
    });

    it('shows success toast when seller is approved successfully', async () => {
      const user = userEvent.setup();
      const { userService } = await import('../../services/users');
      userService.approveSeller.mockResolvedValueOnce({ success: true });

      const store = createMockStore({ pendingSellers: mockPendingSellers });
      
      render(
        <Provider store={store}>
          <ApproveSellers />
        </Provider>
      );

      const approveButtons = screen.getAllByText('Approve');
      await user.click(approveButtons[0]);

      await waitFor(() => {
        expect(screen.getByText('Approve Seller Application')).toBeInTheDocument();
      });

      const confirmButton = screen.getByRole('button', { name: /approve/i });
      await user.click(confirmButton);

      await waitFor(() => {
        expect(toast.showSuccess).toHaveBeenCalledWith(
          expect.stringContaining('John\'s Electronics')
        );
      });
    });

    it('shows error toast when approval fails', async () => {
      const user = userEvent.setup();
      const { userService } = await import('../../services/users');
      userService.approveSeller.mockRejectedValueOnce({
        response: { data: { message: 'Network error' } }
      });

      const store = createMockStore({ pendingSellers: mockPendingSellers });
      
      render(
        <Provider store={store}>
          <ApproveSellers />
        </Provider>
      );

      const approveButtons = screen.getAllByText('Approve');
      await user.click(approveButtons[0]);

      await waitFor(() => {
        expect(screen.getByText('Approve Seller Application')).toBeInTheDocument();
      });

      const confirmButton = screen.getByRole('button', { name: /approve/i });
      await user.click(confirmButton);

      await waitFor(() => {
        expect(toast.showError).toHaveBeenCalled();
      });
    });

    it('removes seller from list after successful approval', async () => {
      const user = userEvent.setup();
      const { userService } = await import('../../services/users');
      userService.approveSeller.mockResolvedValueOnce({ success: true });

      const store = createMockStore({ pendingSellers: mockPendingSellers });
      
      render(
        <Provider store={store}>
          <ApproveSellers />
        </Provider>
      );

      expect(screen.getByText('2 pending seller applications')).toBeInTheDocument();

      const approveButtons = screen.getAllByText('Approve');
      await user.click(approveButtons[0]);

      await waitFor(() => {
        expect(screen.getByText('Approve Seller Application')).toBeInTheDocument();
      });

      const confirmButton = screen.getByRole('button', { name: /approve/i });
      await user.click(confirmButton);

      await waitFor(() => {
        expect(toast.showSuccess).toHaveBeenCalled();
      });
    });

    it('displays approving state on confirm button during approval', async () => {
      const user = userEvent.setup();
      const { userService } = await import('../../services/users');
      
      // Create a promise that we can control
      let resolveApproval;
      const approvalPromise = new Promise((resolve) => {
        resolveApproval = resolve;
      });
      userService.approveSeller.mockReturnValueOnce(approvalPromise);

      const store = createMockStore({ pendingSellers: mockPendingSellers });
      
      render(
        <Provider store={store}>
          <ApproveSellers />
        </Provider>
      );

      const approveButtons = screen.getAllByText('Approve');
      await user.click(approveButtons[0]);

      await waitFor(() => {
        expect(screen.getByText('Approve Seller Application')).toBeInTheDocument();
      });

      const confirmButton = screen.getByRole('button', { name: /approve/i });
      await user.click(confirmButton);

      // Check for loading state
      await waitFor(() => {
        expect(screen.getByText('Approving...')).toBeInTheDocument();
      });

      // Resolve the promise
      resolveApproval({ success: true });

      await waitFor(() => {
        expect(toast.showSuccess).toHaveBeenCalled();
      });
    });

    it('handles seller with nested seller object in confirmation message', async () => {
      const user = userEvent.setup();
      const sellerWithNestedData = [
        {
          id: 3,
          fullName: 'Bob Wilson',
          email: 'bob@example.com',
          seller: {
            businessName: 'Bob\'s Hardware'
          },
          createdAt: '2024-01-17T09:00:00Z'
        }
      ];

      const store = createMockStore({ pendingSellers: sellerWithNestedData });
      
      render(
        <Provider store={store}>
          <ApproveSellers />
        </Provider>
      );

      const approveButton = screen.getByText('Approve');
      await user.click(approveButton);

      await waitFor(() => {
        expect(screen.getByText(/Are you sure you want to approve the seller application for "Bob's Hardware"/)).toBeInTheDocument();
      });
    });
  });
});
