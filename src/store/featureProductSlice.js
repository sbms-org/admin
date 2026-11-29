import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as featureService from '../services/featuredProducts';

export const fetchFeaturedProducts = createAsyncThunk(
  'featureProduct/fetchFeaturedProducts',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const response = await featureService.getFeaturedProducts(filters);
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchFeaturedProductById = createAsyncThunk(
  'featureProduct/fetchFeaturedProductById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await featureService.getFeaturedProductById(id);
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createFeaturedProduct = createAsyncThunk(
  'featureProduct/createFeaturedProduct',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await featureService.createFeaturedProduct(payload);
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const removeFeaturedProduct = createAsyncThunk(
  'featureProduct/removeFeaturedProduct',
  async (id, { rejectWithValue }) => {
    try {
      await featureService.deleteFeaturedProduct(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  featured_products: [],
  current_featured_product: null,
  loading: false,
  error: null,
  success: false,
  filters: {
    status: 'active',
    sort: 'created_at',
    page: 1,
    limit: 10,
  },
};

const featureProductSlice = createSlice({
  name: 'featureProduct',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSuccess: (state) => {
      state.success = false;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearCurrentFeaturedProduct: (state) => {
      state.current_featured_product = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFeaturedProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFeaturedProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.featured_products = action.payload;
        state.success = true;
      })
      .addCase(fetchFeaturedProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    builder
      .addCase(fetchFeaturedProductById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFeaturedProductById.fulfilled, (state, action) => {
        state.loading = false;
        state.current_featured_product = action.payload;
      })
      .addCase(fetchFeaturedProductById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    builder
      .addCase(createFeaturedProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createFeaturedProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.featured_products.push(action.payload);
        state.success = true;
      })
      .addCase(createFeaturedProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    builder
      .addCase(removeFeaturedProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(removeFeaturedProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.featured_products = state.featured_products.filter(
          (fp) => fp.id !== action.payload
        );
        state.success = true;
      })
      .addCase(removeFeaturedProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

  },
});

export const { clearError, clearSuccess, setFilters, clearCurrentFeaturedProduct } =
  featureProductSlice.actions;
export default featureProductSlice.reducer;
