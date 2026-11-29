import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authService } from '../services/auth';
import { supabase } from '../services/supabase';

const initialState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  error: null
};

/**
 * Supabase handles session persistence automatically.
 * This slice now maps Supabase user/profile to Redux state.
 */
export const login = createAsyncThunk(
  'auth/login',
  async ({ credentials }, { rejectWithValue }) => {
    try {
      const response = await authService.login(credentials);

      // response is { user, profile }
      return {
        user: { ...response.user, ...response.profile }
      };
    } catch (error) {
      console.error('Login Error:', error);
      return rejectWithValue(error.message || 'Login failed');
    }
  }
);

export const verifyToken = createAsyncThunk(
  'auth/verifyToken',
  async (_, { rejectWithValue }) => {
    try {
      const response = await authService.verifyToken();
      if (!response) return null;

      return {
        user: { ...response.user, ...response.profile }
      };
    } catch (error) {
      return rejectWithValue('Token verification failed');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      // Clear Redux state immediately
      state.user = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
      // Supabase logout will be handled separately
      supabase.auth.signOut().then(() => {
        console.log('Signed out from Supabase');
      }).catch(err => {
        console.error('Sign out error:', err);
      });
    },
    clearError: (state) => {
      state.error = null;
    },
    setUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.loading = false;
    },
    clearAuth: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.loading = false;
    }
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Verify Token
      .addCase(verifyToken.pending, (state) => {
        // Only show loading on initial check, not background refreshes
        if (!state.isAuthenticated) {
          state.loading = true;
        }
      })
      .addCase(verifyToken.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          state.isAuthenticated = true;
          state.user = action.payload.user;
        } else {
          state.isAuthenticated = false;
          state.user = null;
        }
      })
      .addCase(verifyToken.rejected, (state) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.user = null;
      })
      // Listen for profile updates from userSlice to keep current user in sync
      .addMatcher(
        (action) => action.type === 'users/updateUser/fulfilled' || action.type === 'users/updateUserStatus/fulfilled',
        (state, action) => {
          if (state.user && state.user.id === action.payload.id) {
            state.user = { ...state.user, ...action.payload };
          }
        }
      );
  }
});

export const { logout, clearError, setUser, clearAuth } = authSlice.actions;
export default authSlice.reducer;
