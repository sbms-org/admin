import { describe, it, expect, beforeEach, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import userReducer, {
  setFilters,
  setPagination,
  setSelectedUser,
  clearError,
  updateUserStatusOptimistic,
  revertUserStatusUpdate,
  fetchUsers,
  fetchPendingPharmacies,
  updateUserStatus,
  deleteUser,
  approvePharmacy
} from './userSlice';
import { userService } from '../services/users';

// Mock Supabase before any service that imports it
vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    from: () => ({
      select: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      update: vi.fn().mockReturnThis(),
      delete: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      in: vi.fn().mockReturnThis(),
      or: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      range: vi.fn().mockReturnThis(),
      single: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn().mockReturnThis(),
      upsert: vi.fn().mockReturnThis(),
    }),
  }),
}));

// Mock the user service
vi.mock('../services/users');

describe('userSlice', () => {
  let store;

  beforeEach(() => {
    store = configureStore({
      reducer: {
        users: userReducer
      }
    });
    vi.clearAllMocks();
  });

  describe('initial state', () => {
    it('should have correct initial state', () => {
      const state = store.getState().users;
      expect(state).toEqual({
        users: [],
        pendingPharmacies: [],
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
      });
    });
  });

  describe('reducers', () => {
    it('should handle setFilters', () => {
      store.dispatch(setFilters({ role: 'customer', search: 'test' }));
      const state = store.getState().users;
      expect(state.filters.role).toBe('customer');
      expect(state.filters.search).toBe('test');
      expect(state.filters.status).toBeNull();
    });

    it('should handle setPagination', () => {
      store.dispatch(setPagination({ page: 2, limit: 25 }));
      const state = store.getState().users;
      expect(state.pagination.page).toBe(2);
      expect(state.pagination.limit).toBe(25);
    });

    it('should handle setSelectedUser', () => {
      const user = { id: 1, name: 'Test User' };
      store.dispatch(setSelectedUser(user));
      const state = store.getState().users;
      expect(state.selectedUser).toEqual(user);
    });

    it('should handle clearError', () => {
      // First set an error
      store.dispatch({ type: 'users/fetchUsers/rejected', payload: 'Test error' });
      expect(store.getState().users.error).toBe('Test error');
      
      // Then clear it
      store.dispatch(clearError());
      expect(store.getState().users.error).toBeNull();
    });

    describe('optimistic updates', () => {
      beforeEach(() => {
        // Setup initial state with users
        const mockUsers = [
          { id: 1, name: 'User 1', is_active: true },
          { id: 2, name: 'User 2', is_active: false },
          { id: 3, name: 'User 3', is_active: false }
        ];
        store.dispatch({
          type: 'users/fetchUsers/fulfilled',
          payload: { users: mockUsers, total: 3 }
        });
      });

      it('should handle updateUserStatusOptimistic', () => {
        store.dispatch(updateUserStatusOptimistic({ id: 1, is_active: false }));
        const state = store.getState().users;
        const user = state.users.find(u => u.id === 1);
        expect(user.is_active).toBe(false);
      });

      it('should handle revertUserStatusUpdate', () => {
        // First do optimistic update
        store.dispatch(updateUserStatusOptimistic({ id: 1, is_active: false }));
        expect(store.getState().users.users.find(u => u.id === 1).is_active).toBe(false);
        
        // Then revert
        store.dispatch(revertUserStatusUpdate({ id: 1, previousIsActive: true }));
        const state = store.getState().users;
        const user = state.users.find(u => u.id === 1);
        expect(user.is_active).toBe(true);
      });

      it('should not crash when updating non-existent user', () => {
        expect(() => {
          store.dispatch(updateUserStatusOptimistic({ id: 999, status: 'active' }));
        }).not.toThrow();
      });

      it('should not crash when reverting non-existent user', () => {
        expect(() => {
          store.dispatch(revertUserStatusUpdate({ id: 999, previousStatus: 'active' }));
        }).not.toThrow();
      });
    });
  });

  describe('async thunks', () => {
    describe('fetchUsers', () => {
      it('should fetch users successfully', async () => {
        const mockUsers = [
          { id: 1, name: 'User 1', email: 'user1@test.com' },
          { id: 2, name: 'User 2', email: 'user2@test.com' }
        ];
        userService.getUsers.mockResolvedValue({ users: mockUsers, total: 2 });

        await store.dispatch(fetchUsers({ page: 1, limit: 10 }));
        
        const state = store.getState().users;
        expect(state.users).toEqual(mockUsers);
        expect(state.pagination.total).toBe(2);
        expect(state.loading).toBe(false);
        expect(state.error).toBeNull();
      });

      it('should handle fetch users error', async () => {
        const errorMessage = 'Failed to fetch users';
        userService.getUsers.mockRejectedValue({
          response: { data: { message: errorMessage } }
        });

        await store.dispatch(fetchUsers({ page: 1, limit: 10 }));
        
        const state = store.getState().users;
        expect(state.loading).toBe(false);
        expect(state.error).toBe(errorMessage);
      });

      it('should set loading state while fetching', () => {
        userService.getUsers.mockImplementation(() => new Promise(() => {}));
        
        store.dispatch(fetchUsers({ page: 1, limit: 10 }));
        
        const state = store.getState().users;
        expect(state.loading).toBe(true);
      });
    });

    describe('updateUserStatus', () => {
      beforeEach(() => {
        // Setup initial state with users
        const mockUsers = [
          { id: 1, name: 'User 1', status: 'active' },
          { id: 2, name: 'User 2', status: 'inactive' }
        ];
        store.dispatch({
          type: 'users/fetchUsers/fulfilled',
          payload: { users: mockUsers, total: 2 }
        });
      });

      it('should update user status successfully', async () => {
        const updatedUser = { id: 1, name: 'User 1', status: 'suspended' };
        userService.updateUserStatus.mockResolvedValue(updatedUser);

        await store.dispatch(updateUserStatus({ id: 1, status: 'suspended' }));
        
        const state = store.getState().users;
        const user = state.users.find(u => u.id === 1);
        expect(user.status).toBe('suspended');
        expect(state.error).toBeNull();
      });

      it('should handle update user status error', async () => {
        const errorMessage = 'Failed to update user status';
        userService.updateUserStatus.mockRejectedValue({
          response: { data: { message: errorMessage } }
        });

        await store.dispatch(updateUserStatus({ id: 1, status: 'suspended' }));
        
        const state = store.getState().users;
        expect(state.error).toBe(errorMessage);
      });

      it('should clear error on pending', async () => {
        // First set an error
        store.dispatch({ type: 'users/updateUserStatus/rejected', payload: 'Test error' });
        expect(store.getState().users.error).toBe('Test error');
        
        // Then start a new update
        userService.updateUserStatus.mockImplementation(() => new Promise(() => {}));
        store.dispatch(updateUserStatus({ id: 1, status: 'suspended' }));
        
        const state = store.getState().users;
        expect(state.error).toBeNull();
      });
    });

    describe('deleteUser', () => {
      beforeEach(() => {
        // Setup initial state with users
        const mockUsers = [
          { id: 1, name: 'User 1' },
          { id: 2, name: 'User 2' },
          { id: 3, name: 'User 3' }
        ];
        store.dispatch({
          type: 'users/fetchUsers/fulfilled',
          payload: { users: mockUsers, total: 3 }
        });
      });

      it('should delete user successfully', async () => {
        userService.deleteUser.mockResolvedValue();

        await store.dispatch(deleteUser(2));
        
        const state = store.getState().users;
        expect(state.users).toHaveLength(2);
        expect(state.users.find(u => u.id === 2)).toBeUndefined();
        expect(state.pagination.total).toBe(2);
      });

      it('should handle delete user error', async () => {
        const errorMessage = 'Failed to delete user';
        userService.deleteUser.mockRejectedValue({
          response: { data: { message: errorMessage } }
        });

        await store.dispatch(deleteUser(1));
        
        const state = store.getState().users;
        expect(state.users).toHaveLength(3); // Should not delete on error
      });

      it('should not go below 0 for total count', async () => {
        userService.deleteUser.mockResolvedValue();

        // Delete all users
        await store.dispatch(deleteUser(1));
        await store.dispatch(deleteUser(2));
        await store.dispatch(deleteUser(3));
        
        const state = store.getState().users;
        expect(state.pagination.total).toBe(0);
      });
    });

    describe('fetchPendingPharmacies', () => {
      it('should fetch pending pharmacies successfully', async () => {
        const mockPendingPharmacies = [
          { id: 1, businessName: 'Business 1', status: 'pending' },
          { id: 2, businessName: 'Business 2', status: 'pending' }
        ];
        userService.getPendingPharmacies.mockResolvedValue(mockPendingPharmacies);

        await store.dispatch(fetchPendingPharmacies());
        
        const state = store.getState().users;
        expect(state.pendingPharmacies).toEqual(mockPendingPharmacies);
        expect(state.loading).toBe(false);
        expect(state.error).toBeNull();
      });

      it('should handle fetch pending pharmacies error', async () => {
        const errorMessage = 'Failed to fetch pending pharmacies';
        userService.getPendingPharmacies.mockRejectedValue({
          response: { data: { message: errorMessage } }
        });

        await store.dispatch(fetchPendingPharmacies());
        
        const state = store.getState().users;
        expect(state.loading).toBe(false);
        expect(state.error).toBe(errorMessage);
      });

      it('should set loading state while fetching', () => {
        userService.getPendingPharmacies.mockImplementation(() => new Promise(() => {}));
        
        store.dispatch(fetchPendingPharmacies());
        
        const state = store.getState().users;
        expect(state.loading).toBe(true);
      });
    });

    describe('approvePharmacy', () => {
      beforeEach(() => {
        // Setup initial state with pending pharmacies
        const mockPendingPharmacies = [
          { id: 1, businessName: 'Business 1', status: 'pending' },
          { id: 2, businessName: 'Business 2', status: 'pending' },
          { id: 3, businessName: 'Business 3', status: 'pending' }
        ];
        store.dispatch({
          type: 'users/fetchPendingPharmacies/fulfilled',
          payload: mockPendingPharmacies
        });
      });

      it('should approve pharmacy successfully', async () => {
        const approvedPharmacy = { id: 1, businessName: 'Business 1', status: 'active' };
        userService.approvePharmacy.mockResolvedValue(approvedPharmacy);

        await store.dispatch(approvePharmacy({ id: 1, data: {} }));
        
        const state = store.getState().users;
        expect(state.pendingPharmacies).toHaveLength(2);
        expect(state.pendingPharmacies.find(s => s.id === 1)).toBeUndefined();
        expect(state.error).toBeNull();
      });

      it('should handle approve pharmacy error', async () => {
        const errorMessage = 'Failed to approve pharmacy';
        userService.approvePharmacy.mockRejectedValue({
          response: { data: { message: errorMessage } }
        });

        await store.dispatch(approvePharmacy({ id: 1, data: {} }));
        
        const state = store.getState().users;
        expect(state.error).toBe(errorMessage);
        expect(state.pendingPharmacies).toHaveLength(3); // Should not remove on error
      });

      it('should clear error on pending', async () => {
        // First set an error
        store.dispatch({ type: 'users/approvePharmacy/rejected', payload: 'Test error' });
        expect(store.getState().users.error).toBe('Test error');
        
        // Then start a new approval
        userService.approvePharmacy.mockImplementation(() => new Promise(() => {}));
        store.dispatch(approvePharmacy({ id: 1, data: {} }));
        
        const state = store.getState().users;
        expect(state.error).toBeNull();
      });

      it('should remove correct pharmacy from pending list', async () => {
        userService.approvePharmacy.mockResolvedValue({ id: 2, status: 'active' });

        await store.dispatch(approvePharmacy({ id: 2, data: {} }));
        
        const state = store.getState().users;
        expect(state.pendingPharmacies).toHaveLength(2);
        expect(state.pendingPharmacies.find(s => s.id === 2)).toBeUndefined();
        expect(state.pendingPharmacies.find(s => s.id === 1)).toBeDefined();
        expect(state.pendingPharmacies.find(s => s.id === 3)).toBeDefined();
      });

      it('should handle approving with additional data', async () => {
        const approvalData = { notes: 'Approved after verification' };
        userService.approvePharmacy.mockResolvedValue({ id: 1, status: 'active' });

        await store.dispatch(approvePharmacy({ id: 1, data: approvalData }));
        
        expect(userService.approvePharmacy).toHaveBeenCalledWith(1, approvalData);
      });
    });
  });
});
