import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { userService } from '../services/users';

const initialState = {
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
};

export const fetchUsers = createAsyncThunk(
  'users/fetchUsers',
  async (params, { rejectWithValue }) => {
    try {
      const response = await userService.getUsers(params);
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch users');
    }
  }
);

export const fetchPendingPharmacies = createAsyncThunk(
  'users/fetchPendingPharmacies',
  async (_, { rejectWithValue }) => {
    try {
      const response = await userService.getPendingPharmacies();
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch pending pharmacies');
    }
  }
);

export const updateUser = createAsyncThunk(
  'users/updateUser',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await userService.updateUser(id, data);
      return response.data?.user || response.user || response.data || response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update user');
    }
  }
);

export const updateUserStatus = createAsyncThunk(
  'users/updateUserStatus',
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await userService.updateUserStatus(id, status);
      return response.data?.user || response.user || response.data || response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update user status');
    }
  }
);

export const deleteUser = createAsyncThunk(
  'users/deleteUser',
  async (id, { rejectWithValue }) => {
    try {
      await userService.deleteUser(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete user');
    }
  }
);

export const approvePharmacy = createAsyncThunk(
  'users/approvePharmacy',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await userService.approvePharmacy(id, data);
      return { id, ...response };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to approve pharmacy');
    }
  }
);

export const rejectPharmacy = createAsyncThunk(
  'users/rejectPharmacy',
  async ({ id, reason }, { rejectWithValue }) => {
    try {
      const response = await userService.rejectPharmacy(id, reason);
      return { id, ...response };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to reject pharmacy');
    }
  }
);

const userSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    setPagination: (state, action) => {
      state.pagination = { ...state.pagination, ...action.payload };
    },
    setSelectedUser: (state, action) => {
      state.selectedUser = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    updateUserStatusOptimistic: (state, action) => {
      const { id, is_active } = action.payload;
      const index = state.users.findIndex(u => u.id === id);
      if (index !== -1) {
        state.users[index].is_active = is_active;
      }
    },
    revertUserStatusUpdate: (state, action) => {
      const { id, previousIsActive } = action.payload;
      const index = state.users.findIndex(u => u.id === id);
      if (index !== -1) {
        state.users[index].is_active = previousIsActive;
      }
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload.users || (Array.isArray(action.payload) ? action.payload : []);
        state.pagination.total = action.payload.pagination?.total || action.payload.total || (Array.isArray(action.payload) ? action.payload.length : 0);
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchPendingPharmacies.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchPendingPharmacies.fulfilled, (state, action) => {
        state.loading = false;
        state.pendingPharmacies = action.payload || [];
      })
      .addCase(fetchPendingPharmacies.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateUserStatus.pending, (state) => {
        state.error = null;
      })
      .addCase(updateUserStatus.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(updateUserStatus.fulfilled, (state, action) => {
        const index = state.users.findIndex(u => u.id === action.payload.id);
        if (index !== -1) {
          state.users[index] = action.payload;
        }
        if (state.selectedUser?.id === action.payload.id) {
          state.selectedUser = action.payload;
        }
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        const index = state.users.findIndex(u => u.id === action.payload.id);
        if (index !== -1) {
          state.users[index] = action.payload;
        }
        if (state.selectedUser?.id === action.payload.id) {
          state.selectedUser = action.payload;
        }
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.users = state.users.filter(u => u.id !== action.payload);
        state.pagination.total = Math.max(0, state.pagination.total - 1);
        if (state.selectedUser?.id === action.payload) {
          state.selectedUser = null;
        }
      })
      .addCase(approvePharmacy.pending, (state) => {
        state.error = null;
      })
      .addCase(approvePharmacy.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(approvePharmacy.fulfilled, (state, action) => {
        state.pendingPharmacies = state.pendingPharmacies.filter(p => p.id !== action.payload.id);
      })
      .addCase(rejectPharmacy.fulfilled, (state, action) => {
        state.pendingPharmacies = state.pendingPharmacies.filter(p => p.id !== action.payload.id);
      });
  }
});

export const {
  setFilters,
  setPagination,
  setSelectedUser,
  clearError,
  updateUserStatusOptimistic,
  revertUserStatusUpdate
} = userSlice.actions;
export default userSlice.reducer;
