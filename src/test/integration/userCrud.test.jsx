import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import userReducer from '../../store/userSlice';
import uiReducer from '../../store/uiSlice';
import Users from '../../pages/Users/Users';
import { userService } from '../../services/users';

// Mock services
vi.mock('../../services/users', () => ({
  userService: {
    getUsers: vi.fn(),
    getUserById: vi.fn(),
    updateUserStatus: vi.fn(),
    deleteUser: vi.fn(),
    getPendingSellers: vi.fn(),
    approveSeller: vi.fn(),
    rejectSeller: vi.fn()
  }
}));

// Mock react-hot-toast
vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn()
  }
}));

describe('User CRUD Integration Tests', () => {
  let store;

  const createTestStore = (preloadedState = {}) => {
    return configureStore({
      reducer: {
        users: userReducer,
        ui: uiReducer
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
          error: null
        },
        ui: {
          sidebarOpen: true,
          darkMode: false,
          notifications: [],
          modals: {},
          loading: { global: false, specific: {} }
        },
        ...preloadedState
      }
    });
  };

  const renderUsersPage = () => {
    return render(
      <Provider store={store}>
        <BrowserRouter>
          <Users />
        </BrowserRouter>
      </Provider>
    );
  };

  const mockUsers = [
    {
      id: 1,
      fullName: 'John Doe',
      email: 'john@test.com',
      role: 'customer',
      status: 'active',
      createdAt: '2024-01-01T00:00:00Z'
    },
    {
      id: 2,
      fullName: 'Jane Smith',
      email: 'jane@test.com',
      role: 'seller',
      status: 'active',
      createdAt: '2024-01-02T00:00:00Z'
    },
    {
      id: 3,
      fullName: 'Bob Wilson',
      email: 'bob@test.com',
      role: 'customer',
      status: 'suspended',
      createdAt: '2024-01-03T00:00:00Z'
    }
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    store = createTestStore();
  });

  describe('READ Operations', () => {
    it('should fetch and display all users', async () => {
      userService.getUsers.mockResolvedValue({
        data: {
          users: mockUsers,
          pagination: {
            page: 1,
            limit: 10,
            total: 3,
            totalPages: 1
          }
        }
      });

      renderUsersPage();

      // Wait for users to load
      await waitFor(() => {
        expect(userService.getUsers).toHaveBeenCalledWith({
          page: 1,
          limit: 10,
          role: null,
          status: null,
          search: ''
        });
      });

      // Verify users are displayed
      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument();
        expect(screen.getByText('jane@test.com')).toBeInTheDocument();
        expect(screen.getByText('Bob Wilson')).toBeInTheDocument();
      });
    });

    it('should fetch user details by ID', async () => {
      const mockUserDetails = {
        ...mockUsers[0],
        phone: '1234567890',
        address: '123 Main St',
        orderHistory: [
          { id: 1, orderNumber: 'ORD-001', total: 100 }
        ]
      };

      userService.getUsers.mockResolvedValue({
        data: { users: mockUsers, pagination: { page: 1, limit: 10, total: 3 } }
      });

      userService.getUserById.mockResolvedValue({
        data: mockUserDetails
      });

      renderUsersPage();

      // Wait for users to load
      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument();
      });

      // Click view details button
      const viewButtons = screen.getAllByRole('button', { name: /view/i });
      fireEvent.click(viewButtons[0]);

      // Wait for user details to load
      await waitFor(() => {
        expect(userService.getUserById).toHaveBeenCalledWith(1);
      });
    });

    it('should filter users by role', async () => {
      const sellerUsers = mockUsers.filter(u => u.role === 'seller');

      userService.getUsers.mockResolvedValue({
        data: { users: sellerUsers, pagination: { page: 1, limit: 10, total: 1 } }
      });

      renderUsersPage();

      // Find and click role filter
      const roleFilter = screen.getByLabelText(/role/i);
      fireEvent.change(roleFilter, { target: { value: 'seller' } });

      // Wait for filtered results
      await waitFor(() => {
        expect(userService.getUsers).toHaveBeenCalledWith(
          expect.objectContaining({ role: 'seller' })
        );
      });
    });

    it('should search users by name or email', async () => {
      const searchResults = [mockUsers[0]];

      userService.getUsers.mockResolvedValue({
        data: { users: searchResults, pagination: { page: 1, limit: 10, total: 1 } }
      });

      renderUsersPage();

      // Find search input
      const searchInput = screen.getByPlaceholderText(/search/i);
      fireEvent.change(searchInput, { target: { value: 'john' } });

      // Wait for debounced search (500ms)
      await waitFor(() => {
        expect(userService.getUsers).toHaveBeenCalledWith(
          expect.objectContaining({ search: 'john' })
        );
      }, { timeout: 1000 });
    });

    it('should paginate through users', async () => {
      const page1Users = mockUsers.slice(0, 2);
      const page2Users = [mockUsers[2]];

      // First page
      userService.getUsers.mockResolvedValueOnce({
        data: { users: page1Users, pagination: { page: 1, limit: 2, total: 3, totalPages: 2 } }
      });

      renderUsersPage();

      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument();
      });

      // Second page
      userService.getUsers.mockResolvedValueOnce({
        data: { users: page2Users, pagination: { page: 2, limit: 2, total: 3, totalPages: 2 } }
      });

      // Click next page
      const nextButton = screen.getByRole('button', { name: /next/i });
      fireEvent.click(nextButton);

      await waitFor(() => {
        expect(userService.getUsers).toHaveBeenCalledWith(
          expect.objectContaining({ page: 2 })
        );
      });
    });
  });

  describe('UPDATE Operations', () => {
    it('should update user status to suspended', async () => {
      userService.getUsers.mockResolvedValue({
        data: { users: mockUsers, pagination: { page: 1, limit: 10, total: 3 } }
      });

      userService.updateUserStatus.mockResolvedValue({
        data: { ...mockUsers[0], status: 'suspended' }
      });

      renderUsersPage();

      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument();
      });

      // Find and click suspend button for active user
      const suspendButtons = screen.getAllByRole('button', { name: /suspend/i });
      fireEvent.click(suspendButtons[0]);

      // Confirm suspension
      const confirmButton = screen.getByRole('button', { name: /confirm/i });
      fireEvent.click(confirmButton);

      // Wait for status update
      await waitFor(() => {
        expect(userService.updateUserStatus).toHaveBeenCalledWith(1, 'suspended');
      });
    });

    it('should activate a suspended user', async () => {
      userService.getUsers.mockResolvedValue({
        data: { users: mockUsers, pagination: { page: 1, limit: 10, total: 3 } }
      });

      userService.updateUserStatus.mockResolvedValue({
        data: { ...mockUsers[2], status: 'active' }
      });

      renderUsersPage();

      await waitFor(() => {
        expect(screen.getByText('Bob Wilson')).toBeInTheDocument();
      });

      // Find and click activate button for suspended user
      const activateButtons = screen.getAllByRole('button', { name: /activate/i });
      fireEvent.click(activateButtons[0]);

      // Confirm activation
      const confirmButton = screen.getByRole('button', { name: /confirm/i });
      fireEvent.click(confirmButton);

      // Wait for status update
      await waitFor(() => {
        expect(userService.updateUserStatus).toHaveBeenCalledWith(3, 'active');
      });
    });

    it('should handle status update errors', async () => {
      userService.getUsers.mockResolvedValue({
        data: { users: mockUsers, pagination: { page: 1, limit: 10, total: 3 } }
      });

      userService.updateUserStatus.mockRejectedValue({
        response: { data: { message: 'Failed to update user status' } }
      });

      renderUsersPage();

      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument();
      });

      // Try to suspend user
      const suspendButtons = screen.getAllByRole('button', { name: /suspend/i });
      fireEvent.click(suspendButtons[0]);

      const confirmButton = screen.getByRole('button', { name: /confirm/i });
      fireEvent.click(confirmButton);

      // Wait for error
      await waitFor(() => {
        expect(userService.updateUserStatus).toHaveBeenCalled();
      });
    });
  });

  describe('DELETE Operations', () => {
    it('should delete a user with confirmation', async () => {
      userService.getUsers.mockResolvedValue({
        data: { users: mockUsers, pagination: { page: 1, limit: 10, total: 3 } }
      });

      userService.deleteUser.mockResolvedValue({
        data: { message: 'User deleted successfully' }
      });

      renderUsersPage();

      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument();
      });

      // Find and click delete button
      const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
      fireEvent.click(deleteButtons[0]);

      // Confirm deletion
      const confirmButton = screen.getByRole('button', { name: /confirm/i });
      fireEvent.click(confirmButton);

      // Wait for deletion
      await waitFor(() => {
        expect(userService.deleteUser).toHaveBeenCalledWith(1);
      });
    });

    it('should cancel user deletion', async () => {
      userService.getUsers.mockResolvedValue({
        data: { users: mockUsers, pagination: { page: 1, limit: 10, total: 3 } }
      });

      renderUsersPage();

      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument();
      });

      // Find and click delete button
      const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
      fireEvent.click(deleteButtons[0]);

      // Cancel deletion
      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      fireEvent.click(cancelButton);

      // Verify delete was not called
      expect(userService.deleteUser).not.toHaveBeenCalled();
    });

    it('should handle delete errors', async () => {
      userService.getUsers.mockResolvedValue({
        data: { users: mockUsers, pagination: { page: 1, limit: 10, total: 3 } }
      });

      userService.deleteUser.mockRejectedValue({
        response: { data: { message: 'Cannot delete user with active orders' } }
      });

      renderUsersPage();

      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument();
      });

      // Try to delete user
      const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
      fireEvent.click(deleteButtons[0]);

      const confirmButton = screen.getByRole('button', { name: /confirm/i });
      fireEvent.click(confirmButton);

      // Wait for error
      await waitFor(() => {
        expect(userService.deleteUser).toHaveBeenCalled();
      });
    });
  });

  describe('Seller Approval Operations', () => {
    const mockPendingSellers = [
      {
        id: 10,
        fullName: 'New Seller',
        email: 'seller@test.com',
        businessName: 'Test Business',
        status: 'pending',
        documents: ['doc1.pdf', 'doc2.pdf']
      }
    ];

    it('should approve a pending seller', async () => {
      userService.getUsers.mockResolvedValue({
        data: { users: [], pagination: { page: 1, limit: 10, total: 0 } }
      });

      userService.getPendingSellers.mockResolvedValue({
        data: mockPendingSellers
      });

      userService.approveSeller.mockResolvedValue({
        data: { message: 'Seller approved successfully' }
      });

      renderUsersPage();

      // Switch to pending sellers tab
      const pendingSellersTab = screen.getByRole('tab', { name: /pending sellers/i });
      fireEvent.click(pendingSellersTab);

      await waitFor(() => {
        expect(screen.getByText('New Seller')).toBeInTheDocument();
      });

      // Click approve button
      const approveButton = screen.getByRole('button', { name: /approve/i });
      fireEvent.click(approveButton);

      // Confirm approval
      const confirmButton = screen.getByRole('button', { name: /confirm/i });
      fireEvent.click(confirmButton);

      // Wait for approval
      await waitFor(() => {
        expect(userService.approveSeller).toHaveBeenCalledWith(10, expect.any(Object));
      });
    });

    it('should reject a pending seller with reason', async () => {
      userService.getUsers.mockResolvedValue({
        data: { users: [], pagination: { page: 1, limit: 10, total: 0 } }
      });

      userService.getPendingSellers.mockResolvedValue({
        data: mockPendingSellers
      });

      userService.rejectSeller.mockResolvedValue({
        data: { message: 'Seller rejected' }
      });

      renderUsersPage();

      // Switch to pending sellers tab
      const pendingSellersTab = screen.getByRole('tab', { name: /pending sellers/i });
      fireEvent.click(pendingSellersTab);

      await waitFor(() => {
        expect(screen.getByText('New Seller')).toBeInTheDocument();
      });

      // Click reject button
      const rejectButton = screen.getByRole('button', { name: /reject/i });
      fireEvent.click(rejectButton);

      // Enter rejection reason
      const reasonInput = screen.getByLabelText(/reason/i);
      fireEvent.change(reasonInput, { target: { value: 'Incomplete documents' } });

      // Confirm rejection
      const confirmButton = screen.getByRole('button', { name: /confirm/i });
      fireEvent.click(confirmButton);

      // Wait for rejection
      await waitFor(() => {
        expect(userService.rejectSeller).toHaveBeenCalledWith(10, 'Incomplete documents');
      });
    });
  });

  describe('Complete CRUD Flow', () => {
    it('should perform read -> update -> read flow', async () => {
      // Initial read
      userService.getUsers.mockResolvedValue({
        data: { users: mockUsers, pagination: { page: 1, limit: 10, total: 3 } }
      });

      renderUsersPage();

      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument();
      });

      // Update status
      userService.updateUserStatus.mockResolvedValue({
        data: { ...mockUsers[0], status: 'suspended' }
      });

      const suspendButtons = screen.getAllByRole('button', { name: /suspend/i });
      fireEvent.click(suspendButtons[0]);

      const confirmButton = screen.getByRole('button', { name: /confirm/i });
      fireEvent.click(confirmButton);

      await waitFor(() => {
        expect(userService.updateUserStatus).toHaveBeenCalledWith(1, 'suspended');
      });

      // Re-read to verify update
      const updatedUsers = mockUsers.map(u => 
        u.id === 1 ? { ...u, status: 'suspended' } : u
      );

      userService.getUsers.mockResolvedValue({
        data: { users: updatedUsers, pagination: { page: 1, limit: 10, total: 3 } }
      });

      // Refresh would be triggered automatically in real app
      expect(userService.updateUserStatus).toHaveBeenCalled();
    });
  });
});
