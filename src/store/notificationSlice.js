import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { notificationService } from '../services/notifications';

export const fetchNotifications = createAsyncThunk(
  'notifications/fetchNotifications',
  async ({ limit = 30, unreadOnly = false } = {}, { rejectWithValue }) => {
    try {
      return await notificationService.getNotifications({ limit, unreadOnly });
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch notifications');
    }
  },
);

export const fetchUnreadCount = createAsyncThunk(
  'notifications/fetchUnreadCount',
  async (_, { rejectWithValue }) => {
    try {
      return await notificationService.getUnreadCount();
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch unread count');
    }
  },
);

export const markAsRead = createAsyncThunk(
  'notifications/markAsRead',
  async (notificationId, { rejectWithValue }) => {
    try {
      await notificationService.markAsRead(notificationId);
      return notificationId;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to mark as read');
    }
  },
);

export const markAllAsRead = createAsyncThunk(
  'notifications/markAllAsRead',
  async (_, { rejectWithValue }) => {
    try {
      await notificationService.markAllAsRead();
      return true;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to mark all as read');
    }
  },
);

const initialState = {
  items: [],
  unreadCount: 0,
  loading: false,
  error: null,
};

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    addRealtimeNotification(state, action) {
      if (state.items.some((item) => item.id === action.payload.id)) return;
      state.items.unshift(action.payload);
      state.unreadCount += 1;
    },
    clearAllNotifications(state) {
      state.items = [];
      state.unreadCount = 0;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
        state.unreadCount = action.payload.filter((item) => !item.is_read).length;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchUnreadCount.fulfilled, (state, action) => {
        state.unreadCount = action.payload;
      })
      .addCase(markAsRead.fulfilled, (state, action) => {
        const item = state.items.find((n) => n.id === action.payload);
        if (item && !item.is_read) {
          item.is_read = 1;
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      })
      .addCase(markAllAsRead.fulfilled, (state) => {
        state.items = state.items.map((item) => ({ ...item, is_read: 1 }));
        state.unreadCount = 0;
      });
  },
});

export const { addRealtimeNotification, clearAllNotifications } =
  notificationSlice.actions;

export default notificationSlice.reducer;
