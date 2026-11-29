import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { orderService } from '../services/orders';
import { supabase } from '../services/supabase';

const initialState = {
  orders: [],
  selectedOrder: null,
  filters: {
    status: null,
    dateRange: { start: null, end: null },
    paymentMethod: null
  },
  pagination: {
    page: 1,
    limit: 10,
    total: 0
  },
  loading: false,
  error: null
};

export const fetchOrders = createAsyncThunk(
  'orders/fetchOrders',
  async (params, { rejectWithValue }) => {
    try {
      const response = await orderService.getOrders(params);
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch orders');
    }
  }
);

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    setPagination: (state, action) => {
      state.pagination = { ...state.pagination, ...action.payload };
    },
    setSelectedOrder: (state, action) => {
      state.selectedOrder = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload.orders || (Array.isArray(action.payload) ? action.payload : []);
        state.pagination.total = action.payload.total || (Array.isArray(action.payload) ? action.payload.length : 0);
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { setFilters, setPagination, setSelectedOrder, clearError } = orderSlice.actions;

// Real-time subscription helper
export const subscribeToOrders = () => (dispatch, getState) => {
  const subscription = supabase
    .channel('orders-realtime')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
      const { filters, pagination } = getState().orders;
      dispatch(fetchOrders({ ...filters, page: pagination.page, limit: pagination.limit }));
    })
    .subscribe();

  return () => {
    supabase.removeChannel(subscription);
  };
};

export default orderSlice.reducer;
