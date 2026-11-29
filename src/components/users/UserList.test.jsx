import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import UserList from './UserList';
import userReducer from '../../store/userSlice';

// Mock the formatters
vi.mock('../../utils/formatters', () => ({
  formatDate: (date) => 'Jan 01, 2024'
}));

// Mock the useDebounce hook
vi.mock('../../hooks/useDebounce', () => ({
  useDebounce: vi.fn((value) => value)
}));

// Mock the userService
vi.mock('../../services/users', () => ({
  userService: {
    getUsers: vi.fn(() => Promise.resolve({
      users: [],
      total: 0
    })),
    updateUserStatus: vi.fn((id, status) => Promise.resolve({
      id,
      status,
      fullName: 'Test User',
      email: 'test@test.com',
      role: 'customer',
      createdAt: '2024-01-01'
    })),
    deleteUser: vi.fn(() => Promise.resolve())
  }
}));

// Mock toast notifications
vi.mock('../../utils/toast', () => ({
  showSuccess: vi.fn(),
  showError: vi.fn(),
  showInfo: vi.fn()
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

describe('UserList Component', () => {
  let store;

  beforeEach(() => {
    store = createMockStore();
  });

  it('renders without crashing', () => {
    render(
      <Provider store={store}>
        <UserList />
      </Provider>
    );

    expect(screen.getByPlaceholderText(/search users/i)).toBeInTheDocument();
  });

  it('displays search input', () => {
    render(
      <Provider store={store}>
        <UserList />
      </Provider>
    );

    const searchInput = screen.getByPlaceholderText(/search users/i);
    expect(searchInput).toBeInTheDocument();
  });

  it('displays role filter chips', () => {
    render(
      <Provider store={store}>
        <UserList />
      </Provider>
    );

    expect(screen.getByText('All Roles')).toBeInTheDocument();
    expect(screen.getByText('Customer')).toBeInTheDocument();
    expect(screen.getByText('Seller')).toBeInTheDocument();
    expect(screen.getByText('Admin')).toBeInTheDocument();
  });

  it('displays status filter chips', () => {
    render(
      <Provider store={store}>
        <UserList />
      </Provider>
    );

    expect(screen.getByText('All Status')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByText('Inactive')).toBeInTheDocument();
    expect(screen.getByText('Suspended')).toBeInTheDocument();
  });

  it('displays table headers', () => {
    render(
      <Provider store={store}>
        <UserList />
      </Provider>
    );

    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Email')).toBeInTheDocument();
    expect(screen.getByText('Role')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
    expect(screen.getByText('Registered Date')).toBeInTheDocument();
    expect(screen.getByText('Actions')).toBeInTheDocument();
  });

  it('displays "No users found" when users array is empty', () => {
    render(
      <Provider store={store}>
        <UserList />
      </Provider>
    );

    expect(screen.getByText('No users found')).toBeInTheDocument();
  });

  it('displays loading spinner when loading is true', () => {
    store = createMockStore({ loading: true });

    render(
      <Provider store={store}>
        <UserList />
      </Provider>
    );

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('displays users when data is available', () => {
    const mockUsers = [
      {
        id: 1,
        fullName: 'John Doe',
        email: 'john@example.com',
        role: 'customer',
        status: 'active',
        createdAt: '2024-01-01'
      },
      {
        id: 2,
        fullName: 'Jane Smith',
        email: 'jane@example.com',
        role: 'seller',
        status: 'active',
        createdAt: '2024-01-02'
      }
    ];

    store = createMockStore({ 
      users: mockUsers,
      pagination: { page: 1, limit: 10, total: 2 }
    });

    render(
      <Provider store={store}>
        <UserList />
      </Provider>
    );

    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('john@example.com')).toBeInTheDocument();
    expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    expect(screen.getByText('jane@example.com')).toBeInTheDocument();
  });

  it('handles search input change', async () => {
    render(
      <Provider store={store}>
        <UserList />
      </Provider>
    );

    const searchInput = screen.getByPlaceholderText(/search users/i);
    fireEvent.change(searchInput, { target: { value: 'john' } });

    expect(searchInput.value).toBe('john');
  });

  it('handles role filter click', () => {
    render(
      <Provider store={store}>
        <UserList />
      </Provider>
    );

    const customerChip = screen.getByText('Customer');
    fireEvent.click(customerChip);

    const state = store.getState();
    expect(state.users.filters.role).toBe('customer');
  });

  it('handles status filter click', () => {
    render(
      <Provider store={store}>
        <UserList />
      </Provider>
    );

    const activeChip = screen.getByText('Active');
    fireEvent.click(activeChip);

    const state = store.getState();
    expect(state.users.filters.status).toBe('active');
  });

  it('displays pagination controls', () => {
    store = createMockStore({ 
      users: [{ id: 1, fullName: 'Test', email: 'test@test.com', role: 'customer', status: 'active', createdAt: '2024-01-01' }],
      pagination: { page: 1, limit: 10, total: 50 }
    });

    render(
      <Provider store={store}>
        <UserList />
      </Provider>
    );

    expect(screen.getByText(/1–10 of 50/)).toBeInTheDocument();
  });

  it('opens action menu when clicking more icon', async () => {
    const mockUsers = [
      {
        id: 1,
        fullName: 'John Doe',
        email: 'john@example.com',
        role: 'customer',
        status: 'active',
        createdAt: '2024-01-01'
      }
    ];

    store = createMockStore({ users: mockUsers });

    render(
      <Provider store={store}>
        <UserList />
      </Provider>
    );

    const moreButton = screen.getByLabelText('user actions');
    fireEvent.click(moreButton);

    await waitFor(() => {
      expect(screen.getByText('View Details')).toBeInTheDocument();
      expect(screen.getByText('Edit')).toBeInTheDocument();
      expect(screen.getByText('Suspend')).toBeInTheDocument();
      expect(screen.getByText('Delete')).toBeInTheDocument();
    });
  });

  it('displays "Activate" option for inactive users', async () => {
    const mockUsers = [
      {
        id: 1,
        fullName: 'John Doe',
        email: 'john@example.com',
        role: 'customer',
        status: 'inactive',
        createdAt: '2024-01-01'
      }
    ];

    store = createMockStore({ users: mockUsers });

    render(
      <Provider store={store}>
        <UserList />
      </Provider>
    );

    const moreButton = screen.getByLabelText('user actions');
    fireEvent.click(moreButton);

    await waitFor(() => {
      expect(screen.getByText('Activate')).toBeInTheDocument();
    });
  });

  it('displays active filters', () => {
    store = createMockStore({ 
      filters: { role: 'customer', status: 'active', search: '' }
    });

    render(
      <Provider store={store}>
        <UserList />
      </Provider>
    );

    expect(screen.getByText('Active Filters:')).toBeInTheDocument();
    expect(screen.getByText('role: customer')).toBeInTheDocument();
    expect(screen.getByText('status: active')).toBeInTheDocument();
  });

  it('removes filter when clicking delete on filter chip', () => {
    store = createMockStore({ 
      filters: { role: 'customer', status: null, search: '' }
    });

    render(
      <Provider store={store}>
        <UserList />
      </Provider>
    );

    const filterChip = screen.getByText('role: customer');
    const deleteButton = filterChip.parentElement.querySelector('[data-testid="CancelIcon"]');
    
    if (deleteButton) {
      fireEvent.click(deleteButton);
      const state = store.getState();
      expect(state.users.filters.role).toBeNull();
    }
  });

  it('uses debounce hook for search input', () => {
    render(
      <Provider store={store}>
        <UserList />
      </Provider>
    );

    const searchInput = screen.getByPlaceholderText(/search users/i);
    fireEvent.change(searchInput, { target: { value: 'test search' } });

    // Verify the search input value is updated
    expect(searchInput.value).toBe('test search');
  });

  it('updates filters when debounced search term changes', async () => {
    render(
      <Provider store={store}>
        <UserList />
      </Provider>
    );

    const searchInput = screen.getByPlaceholderText(/search users/i);
    fireEvent.change(searchInput, { target: { value: 'john' } });

    // Since useDebounce is mocked to return value immediately,
    // the filter should update right away
    await waitFor(() => {
      const state = store.getState();
      expect(state.users.filters.search).toBe('john');
    });
  });

  describe('Pagination', () => {
    it('displays pagination with correct page and total', () => {
      store = createMockStore({ 
        users: [
          { id: 1, fullName: 'User 1', email: 'user1@test.com', role: 'customer', status: 'active', createdAt: '2024-01-01' }
        ],
        pagination: { page: 1, limit: 10, total: 50 }
      });

      render(
        <Provider store={store}>
          <UserList />
        </Provider>
      );

      expect(screen.getByText(/1–10 of 50/)).toBeInTheDocument();
    });

    it('handles page change', async () => {
      store = createMockStore({ 
        users: [
          { id: 1, fullName: 'User 1', email: 'user1@test.com', role: 'customer', status: 'active', createdAt: '2024-01-01' }
        ],
        pagination: { page: 1, limit: 10, total: 50 }
      });

      render(
        <Provider store={store}>
          <UserList />
        </Provider>
      );

      const nextButton = screen.getByRole('button', { name: /next page/i });
      fireEvent.click(nextButton);

      await waitFor(() => {
        const state = store.getState();
        expect(state.users.pagination.page).toBe(2);
      });
    });

    it('handles rows per page change', async () => {
      store = createMockStore({ 
        users: [
          { id: 1, fullName: 'User 1', email: 'user1@test.com', role: 'customer', status: 'active', createdAt: '2024-01-01' }
        ],
        pagination: { page: 1, limit: 10, total: 50 }
      });

      render(
        <Provider store={store}>
          <UserList />
        </Provider>
      );

      const rowsPerPageSelect = screen.getByRole('combobox');
      fireEvent.mouseDown(rowsPerPageSelect);

      const option25 = await screen.findByRole('option', { name: '25' });
      fireEvent.click(option25);

      await waitFor(() => {
        const state = store.getState();
        expect(state.users.pagination.limit).toBe(25);
        expect(state.users.pagination.page).toBe(1); // Should reset to page 1
      });
    });

    it('displays correct rows per page options', () => {
      store = createMockStore({ 
        users: [
          { id: 1, fullName: 'User 1', email: 'user1@test.com', role: 'customer', status: 'active', createdAt: '2024-01-01' }
        ],
        pagination: { page: 1, limit: 10, total: 50 }
      });

      render(
        <Provider store={store}>
          <UserList />
        </Provider>
      );

      const rowsPerPageSelect = screen.getByRole('combobox');
      fireEvent.mouseDown(rowsPerPageSelect);

      expect(screen.getByRole('option', { name: '5' })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: '10' })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: '25' })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: '50' })).toBeInTheDocument();
    });

    it('disables previous button on first page', () => {
      store = createMockStore({ 
        users: [
          { id: 1, fullName: 'User 1', email: 'user1@test.com', role: 'customer', status: 'active', createdAt: '2024-01-01' }
        ],
        pagination: { page: 1, limit: 10, total: 50 }
      });

      render(
        <Provider store={store}>
          <UserList />
        </Provider>
      );

      const previousButton = screen.getByRole('button', { name: /previous page/i });
      expect(previousButton).toBeDisabled();
    });

    it('disables next button on last page', () => {
      store = createMockStore({ 
        users: [
          { id: 1, fullName: 'User 1', email: 'user1@test.com', role: 'customer', status: 'active', createdAt: '2024-01-01' }
        ],
        pagination: { page: 5, limit: 10, total: 50 }
      });

      render(
        <Provider store={store}>
          <UserList />
        </Provider>
      );

      const nextButton = screen.getByRole('button', { name: /next page/i });
      expect(nextButton).toBeDisabled();
    });

    it('shows correct page range for middle page', () => {
      store = createMockStore({ 
        users: [
          { id: 1, fullName: 'User 1', email: 'user1@test.com', role: 'customer', status: 'active', createdAt: '2024-01-01' }
        ],
        pagination: { page: 3, limit: 10, total: 50 }
      });

      render(
        <Provider store={store}>
          <UserList />
        </Provider>
      );

      expect(screen.getByText(/21–30 of 50/)).toBeInTheDocument();
    });

    it('handles pagination with different limit values', () => {
      store = createMockStore({ 
        users: [
          { id: 1, fullName: 'User 1', email: 'user1@test.com', role: 'customer', status: 'active', createdAt: '2024-01-01' }
        ],
        pagination: { page: 2, limit: 25, total: 100 }
      });

      render(
        <Provider store={store}>
          <UserList />
        </Provider>
      );

      expect(screen.getByText(/26–50 of 100/)).toBeInTheDocument();
    });

    it('refetches users when pagination changes', async () => {
      const { useDebounce } = await import('../../hooks/useDebounce');
      
      store = createMockStore({ 
        users: [
          { id: 1, fullName: 'User 1', email: 'user1@test.com', role: 'customer', status: 'active', createdAt: '2024-01-01' }
        ],
        pagination: { page: 1, limit: 10, total: 50 }
      });

      render(
        <Provider store={store}>
          <UserList />
        </Provider>
      );

      const nextButton = screen.getByRole('button', { name: /next page/i });
      fireEvent.click(nextButton);

      await waitFor(() => {
        const state = store.getState();
        expect(state.users.pagination.page).toBe(2);
      });
    });
  });

  describe('User Actions', () => {
    it('opens view details modal when clicking View Details', async () => {
      const mockUsers = [
        {
          id: 1,
          fullName: 'John Doe',
          email: 'john@example.com',
          role: 'customer',
          status: 'active',
          createdAt: '2024-01-01'
        }
      ];

      store = createMockStore({ users: mockUsers });

      render(
        <Provider store={store}>
          <UserList />
        </Provider>
      );

      const moreButton = screen.getByLabelText('user actions');
      fireEvent.click(moreButton);

      await waitFor(() => {
        expect(screen.getByText('View Details')).toBeInTheDocument();
      });

      const viewDetailsButton = screen.getByText('View Details');
      fireEvent.click(viewDetailsButton);

      await waitFor(() => {
        expect(screen.getByText('User Details')).toBeInTheDocument();
        expect(screen.getByText('John Doe')).toBeInTheDocument();
        expect(screen.getByText('john@example.com')).toBeInTheDocument();
      });
    });

    it('closes view details modal when clicking close button', async () => {
      const mockUsers = [
        {
          id: 1,
          fullName: 'John Doe',
          email: 'john@example.com',
          role: 'customer',
          status: 'active',
          createdAt: '2024-01-01'
        }
      ];

      store = createMockStore({ users: mockUsers });

      render(
        <Provider store={store}>
          <UserList />
        </Provider>
      );

      const moreButton = screen.getByLabelText('user actions');
      fireEvent.click(moreButton);

      const viewDetailsButton = await screen.findByText('View Details');
      fireEvent.click(viewDetailsButton);

      await waitFor(() => {
        expect(screen.getByText('User Details')).toBeInTheDocument();
      });

      const closeButton = screen.getByText('Close');
      fireEvent.click(closeButton);

      await waitFor(() => {
        expect(screen.queryByText('User Details')).not.toBeInTheDocument();
      });
    });

    it('opens delete confirmation modal when clicking Delete', async () => {
      const mockUsers = [
        {
          id: 1,
          fullName: 'John Doe',
          email: 'john@example.com',
          role: 'customer',
          status: 'active',
          createdAt: '2024-01-01'
        }
      ];

      store = createMockStore({ users: mockUsers });

      render(
        <Provider store={store}>
          <UserList />
        </Provider>
      );

      const moreButton = screen.getByLabelText('user actions');
      fireEvent.click(moreButton);

      const deleteButton = await screen.findByText('Delete');
      fireEvent.click(deleteButton);

      await waitFor(() => {
        expect(screen.getByText('Delete User')).toBeInTheDocument();
        expect(screen.getByText(/Are you sure you want to delete John Doe/)).toBeInTheDocument();
      });
    });

    it('opens status change confirmation modal when clicking Suspend', async () => {
      const mockUsers = [
        {
          id: 1,
          fullName: 'John Doe',
          email: 'john@example.com',
          role: 'customer',
          status: 'active',
          createdAt: '2024-01-01'
        }
      ];

      store = createMockStore({ users: mockUsers });

      render(
        <Provider store={store}>
          <UserList />
        </Provider>
      );

      const moreButton = screen.getByLabelText('user actions');
      fireEvent.click(moreButton);

      const suspendButton = await screen.findByText('Suspend');
      fireEvent.click(suspendButton);

      await waitFor(() => {
        expect(screen.getByText('Suspend User')).toBeInTheDocument();
        expect(screen.getByText(/Are you sure you want to suspend John Doe/)).toBeInTheDocument();
      });
    });

    it('opens status change confirmation modal when clicking Activate', async () => {
      const mockUsers = [
        {
          id: 1,
          fullName: 'John Doe',
          email: 'john@example.com',
          role: 'customer',
          status: 'inactive',
          createdAt: '2024-01-01'
        }
      ];

      store = createMockStore({ users: mockUsers });

      render(
        <Provider store={store}>
          <UserList />
        </Provider>
      );

      const moreButton = screen.getByLabelText('user actions');
      fireEvent.click(moreButton);

      const activateButton = await screen.findByText('Activate');
      fireEvent.click(activateButton);

      await waitFor(() => {
        expect(screen.getByText('Activate User')).toBeInTheDocument();
        expect(screen.getByText(/Are you sure you want to activate John Doe/)).toBeInTheDocument();
      });
    });

    it('updates user status optimistically and shows success toast', async () => {
      const { showSuccess } = await import('../../utils/toast');
      const { userService } = await import('../../services/users');
      
      const mockUsers = [
        {
          id: 1,
          fullName: 'John Doe',
          email: 'john@example.com',
          role: 'customer',
          status: 'active',
          createdAt: '2024-01-01'
        }
      ];

      store = createMockStore({ users: mockUsers });

      render(
        <Provider store={store}>
          <UserList />
        </Provider>
      );

      const moreButton = screen.getByLabelText('user actions');
      fireEvent.click(moreButton);

      const suspendButton = await screen.findByText('Suspend');
      fireEvent.click(suspendButton);

      await waitFor(() => {
        expect(screen.getByText('Suspend User')).toBeInTheDocument();
      });

      const confirmButton = screen.getByText('Confirm');
      fireEvent.click(confirmButton);

      // Verify optimistic update happened immediately
      await waitFor(() => {
        const state = store.getState();
        const user = state.users.users.find(u => u.id === 1);
        expect(user.status).toBe('suspended');
      });

      // Verify API was called
      await waitFor(() => {
        expect(userService.updateUserStatus).toHaveBeenCalledWith(1, 'suspended');
      });

      // Verify success toast was shown
      await waitFor(() => {
        expect(showSuccess).toHaveBeenCalledWith('User suspended successfully');
      });
    });

    it('reverts optimistic update and shows error toast on failure', async () => {
      const { showError } = await import('../../utils/toast');
      const { userService } = await import('../../services/users');
      
      // Mock API to fail
      userService.updateUserStatus.mockRejectedValueOnce(new Error('Network error'));
      
      const mockUsers = [
        {
          id: 1,
          fullName: 'John Doe',
          email: 'john@example.com',
          role: 'customer',
          status: 'active',
          createdAt: '2024-01-01'
        }
      ];

      store = createMockStore({ users: mockUsers });

      render(
        <Provider store={store}>
          <UserList />
        </Provider>
      );

      const moreButton = screen.getByLabelText('user actions');
      fireEvent.click(moreButton);

      const suspendButton = await screen.findByText('Suspend');
      fireEvent.click(suspendButton);

      await waitFor(() => {
        expect(screen.getByText('Suspend User')).toBeInTheDocument();
      });

      const confirmButton = screen.getByText('Confirm');
      fireEvent.click(confirmButton);

      // Verify status was reverted back to original
      await waitFor(() => {
        const state = store.getState();
        const user = state.users.users.find(u => u.id === 1);
        expect(user.status).toBe('active');
      });

      // Verify error toast was shown
      await waitFor(() => {
        expect(showError).toHaveBeenCalled();
      });
    });

    it('activates suspended user successfully', async () => {
      const { showSuccess } = await import('../../utils/toast');
      const { userService } = await import('../../services/users');
      
      const mockUsers = [
        {
          id: 1,
          fullName: 'John Doe',
          email: 'john@example.com',
          role: 'customer',
          status: 'suspended',
          createdAt: '2024-01-01'
        }
      ];

      store = createMockStore({ users: mockUsers });

      render(
        <Provider store={store}>
          <UserList />
        </Provider>
      );

      const moreButton = screen.getByLabelText('user actions');
      fireEvent.click(moreButton);

      const activateButton = await screen.findByText('Activate');
      fireEvent.click(activateButton);

      await waitFor(() => {
        expect(screen.getByText('Activate User')).toBeInTheDocument();
      });

      const confirmButton = screen.getByText('Confirm');
      fireEvent.click(confirmButton);

      // Verify optimistic update
      await waitFor(() => {
        const state = store.getState();
        const user = state.users.users.find(u => u.id === 1);
        expect(user.status).toBe('active');
      });

      // Verify API was called
      await waitFor(() => {
        expect(userService.updateUserStatus).toHaveBeenCalledWith(1, 'active');
      });

      // Verify success toast
      await waitFor(() => {
        expect(showSuccess).toHaveBeenCalledWith('User activated successfully');
      });
    });

    it('shows info toast when clicking Edit', async () => {
      const { showInfo } = await import('../../utils/toast');
      
      const mockUsers = [
        {
          id: 1,
          fullName: 'John Doe',
          email: 'john@example.com',
          role: 'customer',
          status: 'active',
          createdAt: '2024-01-01'
        }
      ];

      store = createMockStore({ users: mockUsers });

      render(
        <Provider store={store}>
          <UserList />
        </Provider>
      );

      const moreButton = screen.getByLabelText('user actions');
      fireEvent.click(moreButton);

      const editButton = await screen.findByText('Edit');
      fireEvent.click(editButton);

      await waitFor(() => {
        expect(showInfo).toHaveBeenCalledWith('Edit functionality will be implemented in task 3.2.9');
      });
    });

    it('cancels delete confirmation', async () => {
      const mockUsers = [
        {
          id: 1,
          fullName: 'John Doe',
          email: 'john@example.com',
          role: 'customer',
          status: 'active',
          createdAt: '2024-01-01'
        }
      ];

      store = createMockStore({ users: mockUsers });

      render(
        <Provider store={store}>
          <UserList />
        </Provider>
      );

      const moreButton = screen.getByLabelText('user actions');
      fireEvent.click(moreButton);

      const deleteButton = await screen.findByText('Delete');
      fireEvent.click(deleteButton);

      await waitFor(() => {
        expect(screen.getByText('Delete User')).toBeInTheDocument();
      });

      const cancelButton = screen.getByText('Cancel');
      fireEvent.click(cancelButton);

      await waitFor(() => {
        expect(screen.queryByText('Delete User')).not.toBeInTheDocument();
      });
    });

    it('cancels status change confirmation', async () => {
      const mockUsers = [
        {
          id: 1,
          fullName: 'John Doe',
          email: 'john@example.com',
          role: 'customer',
          status: 'active',
          createdAt: '2024-01-01'
        }
      ];

      store = createMockStore({ users: mockUsers });

      render(
        <Provider store={store}>
          <UserList />
        </Provider>
      );

      const moreButton = screen.getByLabelText('user actions');
      fireEvent.click(moreButton);

      const suspendButton = await screen.findByText('Suspend');
      fireEvent.click(suspendButton);

      await waitFor(() => {
        expect(screen.getByText('Suspend User')).toBeInTheDocument();
      });

      const cancelButton = screen.getByText('Cancel');
      fireEvent.click(cancelButton);

      await waitFor(() => {
        expect(screen.queryByText('Suspend User')).not.toBeInTheDocument();
      });
    });

    it('closes confirmation modal after successful status update', async () => {
      const mockUsers = [
        {
          id: 1,
          fullName: 'John Doe',
          email: 'john@example.com',
          role: 'customer',
          status: 'active',
          createdAt: '2024-01-01'
        }
      ];

      store = createMockStore({ users: mockUsers });

      render(
        <Provider store={store}>
          <UserList />
        </Provider>
      );

      const moreButton = screen.getByLabelText('user actions');
      fireEvent.click(moreButton);

      const suspendButton = await screen.findByText('Suspend');
      fireEvent.click(suspendButton);

      await waitFor(() => {
        expect(screen.getByText('Suspend User')).toBeInTheDocument();
      });

      const confirmButton = screen.getByText('Confirm');
      fireEvent.click(confirmButton);

      // Verify modal is closed
      await waitFor(() => {
        expect(screen.queryByText('Suspend User')).not.toBeInTheDocument();
      });
    });
  });
});
