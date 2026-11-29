import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { productService } from '../services/products';

const initialState = {
  products: [],
  pendingProducts: [],
  brands: [],
  attributes: [],
  selectedProduct: null,
  filters: {
    category: null,
    brand: null,
    status: null,
    featured: null,
    seller_id: null
  },
  loading: false,
  error: null,
  pagination: null
};

// Product async thunks
export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await productService.getProducts(params);
      return response;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch products');
    }
  }
);

export const fetchPendingProducts = createAsyncThunk(
  'products/fetchPendingProducts',
  async (_, { rejectWithValue }) => {
    try {
      const response = await productService.getPendingProducts();
      return response;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch pending products');
    }
  }
);

export const approveProduct = createAsyncThunk(
  'products/approveProduct',
  async (id, { rejectWithValue }) => {
    try {
      const response = await productService.approveProduct(id);
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to approve product');
    }
  }
);

export const rejectProduct = createAsyncThunk(
  'products/rejectProduct',
  async ({ id, reason }, { rejectWithValue }) => {
    try {
      const response = await productService.rejectProduct(id, reason);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to reject product');
    }
  }
);

export const toggleFeatured = createAsyncThunk(
  'products/toggleFeatured',
  async ({ id, featured }, { rejectWithValue }) => {
    try {
      const response = await productService.toggleFeatured(id, featured);
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to toggle featured status');
    }
  }
);

export const deleteProduct = createAsyncThunk(
  'products/deleteProduct',
  async (id, { rejectWithValue }) => {
    try {
      await productService.deleteProduct(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete product');
    }
  }
);

export const createProduct = createAsyncThunk(
  'products/createProduct',
  async (data, { rejectWithValue }) => {
    try {
      const response = await productService.createProduct(data);
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create product');
    }
  }
);

export const updateProduct = createAsyncThunk(
  'products/updateProduct',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await productService.updateProduct(id, data);
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update product');
    }
  }
);

// Brand async thunks
export const fetchBrands = createAsyncThunk(
  'products/fetchBrands',
  async (_, { rejectWithValue }) => {
    try {
      const response = await productService.getBrands();
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch brands');
    }
  }
);

export const createBrand = createAsyncThunk(
  'products/createBrand',
  async (data, { rejectWithValue }) => {
    try {
      const response = await productService.createBrand(data);
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create brand');
    }
  }
);

export const updateBrand = createAsyncThunk(
  'products/updateBrand',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await productService.updateBrand(id, data);
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update brand');
    }
  }
);

export const deleteBrand = createAsyncThunk(
  'products/deleteBrand',
  async (id, { rejectWithValue }) => {
    try {
      await productService.deleteBrand(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete brand');
    }
  }
);

// Attribute async thunks
export const fetchAttributes = createAsyncThunk(
  'products/fetchAttributes',
  async (_, { rejectWithValue }) => {
    try {
      const response = await productService.getAttributes();
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch attributes');
    }
  }
);

export const createAttribute = createAsyncThunk(
  'products/createAttribute',
  async (data, { rejectWithValue }) => {
    try {
      const response = await productService.createAttribute(data);
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create attribute');
    }
  }
);

export const updateAttribute = createAsyncThunk(
  'products/updateAttribute',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await productService.updateAttribute(id, data);
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update attribute');
    }
  }
);

export const deleteAttribute = createAsyncThunk(
  'products/deleteAttribute',
  async (id, { rejectWithValue }) => {
    try {
      await productService.deleteAttribute(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete attribute');
    }
  }
);

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    setSelectedProduct: (state, action) => {
      state.selectedProduct = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    clearFilters: (state) => {
      state.filters = {
        category: null,
        brand: null,
        status: null,
        featured: null,
        seller_id: null
      };
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Products
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload.products || (Array.isArray(action.payload) ? action.payload : []);
        state.pagination = action.payload.pagination || null;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Pending Products
      .addCase(fetchPendingProducts.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchPendingProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.pendingProducts = Array.isArray(action.payload) ? action.payload : (action.payload.products || []);
      })
      .addCase(fetchPendingProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Approve Product
      .addCase(approveProduct.fulfilled, (state, action) => {
        state.pendingProducts = state.pendingProducts.filter(p => p.id !== action.payload.id);
        state.products.push(action.payload);
      })
      // Reject Product
      .addCase(rejectProduct.fulfilled, (state, action) => {
        state.pendingProducts = state.pendingProducts.filter(p => p.id !== action.payload.id);
        const index = state.products.findIndex(p => p.id === action.payload.id);
        if (index !== -1) {
          state.products[index] = action.payload;
        }
      })
      // Toggle Featured
      .addCase(toggleFeatured.fulfilled, (state, action) => {
        const index = state.products.findIndex(p => p.id === action.payload.id);
        if (index !== -1) {
          state.products[index] = action.payload;
        }
      })
      // Delete Product
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.products = state.products.filter(p => p.id !== action.payload);
        state.pendingProducts = state.pendingProducts.filter(p => p.id !== action.payload);
      })
      // Create Product
      .addCase(createProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.products.push(action.payload);
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Product
      .addCase(updateProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.products.findIndex(p => p.id === action.payload.id);
        if (index !== -1) {
          state.products[index] = action.payload;
        }
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Brands
      .addCase(fetchBrands.fulfilled, (state, action) => {
        state.brands = Array.isArray(action.payload) ? action.payload : (action.payload.brands || []);
      })
      // Create Brand
      .addCase(createBrand.fulfilled, (state, action) => {
        state.brands.push(action.payload);
      })
      // Update Brand
      .addCase(updateBrand.fulfilled, (state, action) => {
        const index = state.brands.findIndex(b => b.id === action.payload.id);
        if (index !== -1) {
          state.brands[index] = action.payload;
        }
      })
      // Delete Brand
      .addCase(deleteBrand.fulfilled, (state, action) => {
        state.brands = state.brands.filter(b => b.id !== action.payload);
      })
      // Fetch Attributes
      .addCase(fetchAttributes.fulfilled, (state, action) => {
        state.attributes = Array.isArray(action.payload) ? action.payload : (action.payload.attributes || []);
      })
      // Create Attribute
      .addCase(createAttribute.fulfilled, (state, action) => {
        state.attributes.push(action.payload);
      })
      // Update Attribute
      .addCase(updateAttribute.fulfilled, (state, action) => {
        const index = state.attributes.findIndex(a => a.id === action.payload.id);
        if (index !== -1) {
          state.attributes[index] = action.payload;
        }
      })
      // Delete Attribute
      .addCase(deleteAttribute.fulfilled, (state, action) => {
        state.attributes = state.attributes.filter(a => a.id !== action.payload);
      });
  }
});

export const { setFilters, setSelectedProduct, clearError, clearFilters } = productSlice.actions;
export default productSlice.reducer;
