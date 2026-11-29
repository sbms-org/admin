import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { categoryService } from '../services/categories';

const initialState = {
  categories: [],
  selectedCategory: null,
  loading: false,
  error: null
};

export const fetchCategories = createAsyncThunk(
  'categories/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const response = await categoryService.getCategories();
      return response.data || response.categories || response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch categories');
    }
  }
);

export const createCategory = createAsyncThunk(
  'categories/createCategory',
  async (data, { rejectWithValue }) => {
    try {
      const response = await categoryService.createCategory(data);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create category');
    }
  }
);

export const updateCategory = createAsyncThunk(
  'categories/updateCategory',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await categoryService.updateCategory(id, data);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update category');
    }
  }
);

export const deleteCategory = createAsyncThunk(
  'categories/deleteCategory',
  async (id, { rejectWithValue }) => {
    try {
      await categoryService.deleteCategory(id);
      return id;
    } catch (error) {
      // Pass the full error data including hasProducts, productsCount, hasChildren, childrenCount
      const errorData = error.response?.data || {};
      return rejectWithValue({
        message: errorData.message || 'Failed to delete category',
        hasProducts: errorData.hasProducts,
        productsCount: errorData.productsCount,
        hasChildren: errorData.hasChildren,
        childrenCount: errorData.childrenCount
      });
    }
  }
);

export const reorderCategories = createAsyncThunk(
  'categories/reorderCategories',
  async (order, { rejectWithValue }) => {
    try {
      const response = await categoryService.reorderCategories(order);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to reorder categories');
    }
  }
);

const categorySlice = createSlice({
  name: 'categories',
  initialState,
  reducers: {
    setSelectedCategory: (state, action) => {
      state.selectedCategory = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Categories
      .addCase(fetchCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = action.payload;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create Category
      .addCase(createCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createCategory.fulfilled, (state) => {
        state.loading = false;
        // Will refetch categories after creation
      })
      .addCase(createCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Category
      .addCase(updateCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCategory.fulfilled, (state) => {
        state.loading = false;
        // Will refetch categories after update
      })
      .addCase(updateCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete Category
      .addCase(deleteCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteCategory.fulfilled, (state) => {
        state.loading = false;
        // Will refetch categories after deletion
      })
      .addCase(deleteCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Reorder Categories
      .addCase(reorderCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(reorderCategories.fulfilled, (state) => {
        state.loading = false;
        // Will refetch categories after reordering
      })
      .addCase(reorderCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { setSelectedCategory, clearError } = categorySlice.actions;
export default categorySlice.reducer;
