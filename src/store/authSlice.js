import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { authService } from '../services/auth';
import { clearSession, getAccessToken } from '../services/session';

const initialState = {
  user: null,
  roles: [],
  activeRole: null,
  permissions: [],
  isAuthenticated: false,
  loading: true,
  initialized: false,
  error: null,
};

function applySession(state, user) {
  state.user = user;
  state.roles = user?.roles ?? [];
  state.activeRole = user?.active_role ?? state.roles[0] ?? null;
  state.permissions = user?.permissions ?? [];
  state.isAuthenticated = Boolean(user);
}

/**
 * Restore the session from the access token (or the refresh cookie).
 * Runs once at boot and again after a 401 refresh.
 */
export const verifyToken = createAsyncThunk(
  'auth/verifyToken',
  async (_, { rejectWithValue }) => {
    try {
      if (!getAccessToken()) {
        // The access token may have been cleared while the HttpOnly refresh
        // cookie is still valid (for example after closing a tab).
        try {
          await authService.refresh();
        } catch {
          return null;
        }
      }
      return await authService.me();
    } catch (error) {
      return rejectWithValue(error.message || 'Session expired');
    }
  },
);

export const login = createAsyncThunk(
  'auth/login',
  async ({ identifier, password, remember = true }, { rejectWithValue }) => {
    try {
      await authService.login({ identifier, password, remember });
      return await authService.me();
    } catch (error) {
      return rejectWithValue(error.message || 'Login failed');
    }
  },
);

export const register = createAsyncThunk(
  'auth/register',
  async (payload, { rejectWithValue }) => {
    try {
      return await authService.register(payload);
    } catch (error) {
      return rejectWithValue(error.message || 'Registration failed');
    }
  },
);

export const logout = createAsyncThunk('auth/logout', async () => {
  await authService.logout();
  return true;
});

export const switchRole = createAsyncThunk(
  'auth/switchRole',
  async (role, { rejectWithValue }) => {
    try {
      await authService.switchRole(role);
      return await authService.me();
    } catch (error) {
      return rejectWithValue(error.message || 'Unable to switch role');
    }
  },
);

export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (updates, { rejectWithValue }) => {
    try {
      await authService.updateMe(updates);
      return await authService.me();
    } catch (error) {
      return rejectWithValue(error.message || 'Unable to update profile');
    }
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuth(state) {
      state.user = null;
      state.roles = [];
      state.activeRole = null;
      state.permissions = [];
      state.isAuthenticated = false;
      state.loading = false;
      state.initialized = true;
      state.error = null;
      clearSession();
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(verifyToken.pending, (state) => {
        state.loading = true;
      })
      .addCase(verifyToken.fulfilled, (state, action) => {
        state.loading = false;
        state.initialized = true;
        state.error = null;
        applySession(state, action.payload);
      })
      .addCase(verifyToken.rejected, (state) => {
        state.loading = false;
        state.initialized = true;
        applySession(state, null);
        clearSession();
      })
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.initialized = true;
        applySession(state, action.payload);
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Login failed';
      })
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Registration failed';
      })
      .addCase(logout.fulfilled, (state) => {
        applySession(state, null);
        state.loading = false;
        state.initialized = true;
        clearSession();
      })
      .addCase(switchRole.pending, (state) => {
        state.loading = true;
      })
      .addCase(switchRole.fulfilled, (state, action) => {
        state.loading = false;
        applySession(state, action.payload);
      })
      .addCase(switchRole.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unable to switch role';
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        applySession(state, action.payload);
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.error = action.payload || 'Unable to update profile';
      });
  },
});

export const { clearAuth, clearError } = authSlice.actions;

export const selectAuth = (state) => state.auth;
export const selectUser = (state) => state.auth.user;
export const selectActiveRole = (state) => state.auth.activeRole;
export const selectRoles = (state) => state.auth.roles;
export const selectHasPermission = (state, permission) =>
  state.auth.permissions.includes(permission);
export const selectHasRole = (state, role) => state.auth.roles.includes(role);

export default authSlice.reducer;
