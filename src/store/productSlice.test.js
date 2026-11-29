import { describe, it, expect, beforeEach, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import productReducer, {
  setFilters,
  setSelectedProduct,
  clearError,
  clearFilters,
  fetchProducts,
  fetchPendingProducts,
  approveProduct,
  rejectProduct,
  toggleFeatured,
  deleteProduct,
  fetchBrands,
  createBrand,
  updateBrand,
  deleteBrand,
  fetchAttributes,
  createAttribute,
  updateAttribute,
  deleteAttribute
} from './productSlice';
import { productService } from '../services/products';

// Mock the product service
vi.mock('../services/products');

describe('productSlice', () => {
  let store;

  beforeEach(() => {
    store = configureStore({
      reducer: {
        products: productReducer
      }
    });
    vi.clearAllMocks();
  });

  describe('initial state', () => {
    it('should have correct initial state', () => {
      const state = store.getState().products;
      expect(state).toEqual({
        products: [],
        pendingProducts: [],
        brands: [],
        attributes: [],
        selectedProduct: null,
        filters: {
          category: null,
          brand: null,
          status: null,
          featured: null
        },
        loading: false,
        error: null
      });
    });
  });

  describe('reducers', () => {
    it('should handle setFilters', () => {
      store.dispatch(setFilters({ category: 'electronics', brand: 'samsung' }));
      const state = store.getState().products;
      expect(state.filters.category).toBe('electronics');
      expect(state.filters.brand).toBe('samsung');
      expect(state.filters.status).toBeNull();
    });

    it('should merge filters without overwriting unspecified fields', () => {
      store.dispatch(setFilters({ category: 'electronics' }));
      store.dispatch(setFilters({ brand: 'samsung' }));
      const state = store.getState().products;
      expect(state.filters.category).toBe('electronics');
      expect(state.filters.brand).toBe('samsung');
    });

    it('should handle setSelectedProduct', () => {
      const product = { id: 1, name: 'Test Product', price: 99.99 };
      store.dispatch(setSelectedProduct(product));
      const state = store.getState().products;
      expect(state.selectedProduct).toEqual(product);
    });

    it('should handle clearError', () => {
      store.dispatch({ type: 'products/fetchProducts/rejected', payload: 'Test error' });
      expect(store.getState().products.error).toBe('Test error');
      
      store.dispatch(clearError());
      expect(store.getState().products.error).toBeNull();
    });

    it('should handle clearFilters', () => {
      store.dispatch(setFilters({ category: 'electronics', brand: 'samsung', status: 'active' }));
      store.dispatch(clearFilters());
      
      const state = store.getState().products;
      expect(state.filters).toEqual({
        category: null,
        brand: null,
        status: null,
        featured: null
      });
    });
  });

  describe('async thunks - Products', () => {
    describe('fetchProducts', () => {
      it('should fetch products successfully', async () => {
        const mockProducts = [
          { id: 1, name: 'Product 1', price: 99.99 },
          { id: 2, name: 'Product 2', price: 149.99 }
        ];
        productService.getProducts.mockResolvedValue({ products: mockProducts });

        await store.dispatch(fetchProducts({ page: 1, limit: 10 }));
        
        const state = store.getState().products;
        expect(state.products).toEqual(mockProducts);
        expect(state.loading).toBe(false);
        expect(state.error).toBeNull();
      });

      it('should handle direct array response', async () => {
        const mockProducts = [{ id: 1, name: 'Product 1' }];
        productService.getProducts.mockResolvedValue(mockProducts);

        await store.dispatch(fetchProducts({}));
        
        const state = store.getState().products;
        expect(state.products).toEqual(mockProducts);
      });

      it('should handle fetch products error', async () => {
        const errorMessage = 'Failed to fetch products';
        productService.getProducts.mockRejectedValue({
          response: { data: { message: errorMessage } }
        });

        await store.dispatch(fetchProducts({}));
        
        const state = store.getState().products;
        expect(state.loading).toBe(false);
        expect(state.error).toBe(errorMessage);
      });

      it('should set loading state while fetching', () => {
        productService.getProducts.mockImplementation(() => new Promise(() => {}));
        
        store.dispatch(fetchProducts({}));
        
        const state = store.getState().products;
        expect(state.loading).toBe(true);
        expect(state.error).toBeNull();
      });
    });

    describe('fetchPendingProducts', () => {
      it('should fetch pending products successfully', async () => {
        const mockPendingProducts = [
          { id: 1, name: 'Pending Product 1', status: 'pending' },
          { id: 2, name: 'Pending Product 2', status: 'pending' }
        ];
        productService.getPendingProducts.mockResolvedValue(mockPendingProducts);

        await store.dispatch(fetchPendingProducts());
        
        const state = store.getState().products;
        expect(state.pendingProducts).toEqual(mockPendingProducts);
        expect(state.loading).toBe(false);
      });

      it('should handle fetch pending products error', async () => {
        const errorMessage = 'Failed to fetch pending products';
        productService.getPendingProducts.mockRejectedValue({
          response: { data: { message: errorMessage } }
        });

        await store.dispatch(fetchPendingProducts());
        
        const state = store.getState().products;
        expect(state.error).toBe(errorMessage);
      });
    });

    describe('approveProduct', () => {
      beforeEach(() => {
        const mockPendingProducts = [
          { id: 1, name: 'Product 1', status: 'pending' },
          { id: 2, name: 'Product 2', status: 'pending' }
        ];
        store.dispatch({
          type: 'products/fetchPendingProducts/fulfilled',
          payload: mockPendingProducts
        });
      });

      it('should approve product successfully', async () => {
        const approvedProduct = { id: 1, name: 'Product 1', status: 'active' };
        productService.approveProduct.mockResolvedValue(approvedProduct);

        await store.dispatch(approveProduct(1));
        
        const state = store.getState().products;
        expect(state.pendingProducts).toHaveLength(1);
        expect(state.pendingProducts.find(p => p.id === 1)).toBeUndefined();
        expect(state.products).toContainEqual(approvedProduct);
      });

      it('should handle approve product error', async () => {
        const errorMessage = 'Failed to approve product';
        productService.approveProduct.mockRejectedValue({
          response: { data: { message: errorMessage } }
        });

        await store.dispatch(approveProduct(1));
        
        const state = store.getState().products;
        expect(state.pendingProducts).toHaveLength(2); // Should not remove on error
      });
    });

    describe('rejectProduct', () => {
      beforeEach(() => {
        const mockPendingProducts = [
          { id: 1, name: 'Product 1', status: 'pending' },
          { id: 2, name: 'Product 2', status: 'pending' }
        ];
        store.dispatch({
          type: 'products/fetchPendingProducts/fulfilled',
          payload: mockPendingProducts
        });
      });

      it('should reject product successfully', async () => {
        const rejectedProduct = { id: 1, name: 'Product 1', status: 'rejected' };
        productService.rejectProduct.mockResolvedValue(rejectedProduct);

        await store.dispatch(rejectProduct({ id: 1, reason: 'Invalid product' }));
        
        const state = store.getState().products;
        expect(state.pendingProducts).toHaveLength(1);
        expect(state.pendingProducts.find(p => p.id === 1)).toBeUndefined();
      });

      it('should handle reject product error', async () => {
        const errorMessage = 'Failed to reject product';
        productService.rejectProduct.mockRejectedValue({
          response: { data: { message: errorMessage } }
        });

        await store.dispatch(rejectProduct({ id: 1, reason: 'Invalid' }));
        
        const state = store.getState().products;
        expect(state.pendingProducts).toHaveLength(2);
      });
    });

    describe('toggleFeatured', () => {
      beforeEach(() => {
        const mockProducts = [
          { id: 1, name: 'Product 1', featured: false },
          { id: 2, name: 'Product 2', featured: true }
        ];
        store.dispatch({
          type: 'products/fetchProducts/fulfilled',
          payload: { products: mockProducts }
        });
      });

      it('should toggle featured status successfully', async () => {
        const updatedProduct = { id: 1, name: 'Product 1', featured: true };
        productService.toggleFeatured.mockResolvedValue(updatedProduct);

        await store.dispatch(toggleFeatured(1));
        
        const state = store.getState().products;
        const product = state.products.find(p => p.id === 1);
        expect(product.featured).toBe(true);
      });

      it('should handle toggle featured error', async () => {
        const errorMessage = 'Failed to toggle featured status';
        productService.toggleFeatured.mockRejectedValue({
          response: { data: { message: errorMessage } }
        });

        await store.dispatch(toggleFeatured(1));
        
        const state = store.getState().products;
        const product = state.products.find(p => p.id === 1);
        expect(product.featured).toBe(false); // Should not change on error
      });
    });

    describe('deleteProduct', () => {
      beforeEach(() => {
        const mockProducts = [
          { id: 1, name: 'Product 1' },
          { id: 2, name: 'Product 2' },
          { id: 3, name: 'Product 3' }
        ];
        store.dispatch({
          type: 'products/fetchProducts/fulfilled',
          payload: { products: mockProducts }
        });
      });

      it('should delete product successfully', async () => {
        productService.deleteProduct.mockResolvedValue();

        await store.dispatch(deleteProduct(2));
        
        const state = store.getState().products;
        expect(state.products).toHaveLength(2);
        expect(state.products.find(p => p.id === 2)).toBeUndefined();
      });

      it('should delete product from pending list', async () => {
        store.dispatch({
          type: 'products/fetchPendingProducts/fulfilled',
          payload: [{ id: 4, name: 'Pending Product' }]
        });
        productService.deleteProduct.mockResolvedValue();

        await store.dispatch(deleteProduct(4));
        
        const state = store.getState().products;
        expect(state.pendingProducts).toHaveLength(0);
      });

      it('should handle delete product error', async () => {
        const errorMessage = 'Failed to delete product';
        productService.deleteProduct.mockRejectedValue({
          response: { data: { message: errorMessage } }
        });

        await store.dispatch(deleteProduct(1));
        
        const state = store.getState().products;
        expect(state.products).toHaveLength(3); // Should not delete on error
      });
    });
  });

  describe('async thunks - Brands', () => {
    describe('fetchBrands', () => {
      it('should fetch brands successfully', async () => {
        const mockBrands = [
          { id: 1, name: 'Brand 1' },
          { id: 2, name: 'Brand 2' }
        ];
        productService.getBrands.mockResolvedValue(mockBrands);

        await store.dispatch(fetchBrands());
        
        const state = store.getState().products;
        expect(state.brands).toEqual(mockBrands);
      });

      it('should handle fetch brands error', async () => {
        const errorMessage = 'Failed to fetch brands';
        productService.getBrands.mockRejectedValue({
          response: { data: { message: errorMessage } }
        });

        await store.dispatch(fetchBrands());
        
        const state = store.getState().products;
        expect(state.brands).toEqual([]);
      });
    });

    describe('createBrand', () => {
      it('should create brand successfully', async () => {
        const newBrand = { id: 1, name: 'New Brand' };
        productService.createBrand.mockResolvedValue(newBrand);

        await store.dispatch(createBrand({ name: 'New Brand' }));
        
        const state = store.getState().products;
        expect(state.brands).toContainEqual(newBrand);
      });

      it('should handle create brand error', async () => {
        const errorMessage = 'Failed to create brand';
        productService.createBrand.mockRejectedValue({
          response: { data: { message: errorMessage } }
        });

        await store.dispatch(createBrand({ name: 'New Brand' }));
        
        const state = store.getState().products;
        expect(state.brands).toEqual([]);
      });
    });

    describe('updateBrand', () => {
      beforeEach(() => {
        const mockBrands = [
          { id: 1, name: 'Brand 1' },
          { id: 2, name: 'Brand 2' }
        ];
        store.dispatch({
          type: 'products/fetchBrands/fulfilled',
          payload: mockBrands
        });
      });

      it('should update brand successfully', async () => {
        const updatedBrand = { id: 1, name: 'Updated Brand 1' };
        productService.updateBrand.mockResolvedValue(updatedBrand);

        await store.dispatch(updateBrand({ id: 1, data: { name: 'Updated Brand 1' } }));
        
        const state = store.getState().products;
        const brand = state.brands.find(b => b.id === 1);
        expect(brand.name).toBe('Updated Brand 1');
      });

      it('should handle update brand error', async () => {
        const errorMessage = 'Failed to update brand';
        productService.updateBrand.mockRejectedValue({
          response: { data: { message: errorMessage } }
        });

        await store.dispatch(updateBrand({ id: 1, data: { name: 'Updated' } }));
        
        const state = store.getState().products;
        const brand = state.brands.find(b => b.id === 1);
        expect(brand.name).toBe('Brand 1'); // Should not change on error
      });
    });

    describe('deleteBrand', () => {
      beforeEach(() => {
        const mockBrands = [
          { id: 1, name: 'Brand 1' },
          { id: 2, name: 'Brand 2' },
          { id: 3, name: 'Brand 3' }
        ];
        store.dispatch({
          type: 'products/fetchBrands/fulfilled',
          payload: mockBrands
        });
      });

      it('should delete brand successfully', async () => {
        productService.deleteBrand.mockResolvedValue();

        await store.dispatch(deleteBrand(2));
        
        const state = store.getState().products;
        expect(state.brands).toHaveLength(2);
        expect(state.brands.find(b => b.id === 2)).toBeUndefined();
      });

      it('should handle delete brand error', async () => {
        const errorMessage = 'Failed to delete brand';
        productService.deleteBrand.mockRejectedValue({
          response: { data: { message: errorMessage } }
        });

        await store.dispatch(deleteBrand(1));
        
        const state = store.getState().products;
        expect(state.brands).toHaveLength(3); // Should not delete on error
      });
    });
  });

  describe('async thunks - Attributes', () => {
    describe('fetchAttributes', () => {
      it('should fetch attributes successfully', async () => {
        const mockAttributes = [
          { id: 1, name: 'Color', values: ['Red', 'Blue'] },
          { id: 2, name: 'Size', values: ['S', 'M', 'L'] }
        ];
        productService.getAttributes.mockResolvedValue(mockAttributes);

        await store.dispatch(fetchAttributes());
        
        const state = store.getState().products;
        expect(state.attributes).toEqual(mockAttributes);
      });

      it('should handle fetch attributes error', async () => {
        const errorMessage = 'Failed to fetch attributes';
        productService.getAttributes.mockRejectedValue({
          response: { data: { message: errorMessage } }
        });

        await store.dispatch(fetchAttributes());
        
        const state = store.getState().products;
        expect(state.attributes).toEqual([]);
      });
    });

    describe('createAttribute', () => {
      it('should create attribute successfully', async () => {
        const newAttribute = { id: 1, name: 'Material', values: ['Cotton', 'Polyester'] };
        productService.createAttribute.mockResolvedValue(newAttribute);

        await store.dispatch(createAttribute({ name: 'Material', values: ['Cotton', 'Polyester'] }));
        
        const state = store.getState().products;
        expect(state.attributes).toContainEqual(newAttribute);
      });

      it('should handle create attribute error', async () => {
        const errorMessage = 'Failed to create attribute';
        productService.createAttribute.mockRejectedValue({
          response: { data: { message: errorMessage } }
        });

        await store.dispatch(createAttribute({ name: 'Material' }));
        
        const state = store.getState().products;
        expect(state.attributes).toEqual([]);
      });
    });

    describe('updateAttribute', () => {
      beforeEach(() => {
        const mockAttributes = [
          { id: 1, name: 'Color', values: ['Red', 'Blue'] },
          { id: 2, name: 'Size', values: ['S', 'M'] }
        ];
        store.dispatch({
          type: 'products/fetchAttributes/fulfilled',
          payload: mockAttributes
        });
      });

      it('should update attribute successfully', async () => {
        const updatedAttribute = { id: 1, name: 'Color', values: ['Red', 'Blue', 'Green'] };
        productService.updateAttribute.mockResolvedValue(updatedAttribute);

        await store.dispatch(updateAttribute({ id: 1, data: { values: ['Red', 'Blue', 'Green'] } }));
        
        const state = store.getState().products;
        const attribute = state.attributes.find(a => a.id === 1);
        expect(attribute.values).toEqual(['Red', 'Blue', 'Green']);
      });

      it('should handle update attribute error', async () => {
        const errorMessage = 'Failed to update attribute';
        productService.updateAttribute.mockRejectedValue({
          response: { data: { message: errorMessage } }
        });

        await store.dispatch(updateAttribute({ id: 1, data: { values: ['Red'] } }));
        
        const state = store.getState().products;
        const attribute = state.attributes.find(a => a.id === 1);
        expect(attribute.values).toEqual(['Red', 'Blue']); // Should not change on error
      });
    });

    describe('deleteAttribute', () => {
      beforeEach(() => {
        const mockAttributes = [
          { id: 1, name: 'Color' },
          { id: 2, name: 'Size' },
          { id: 3, name: 'Material' }
        ];
        store.dispatch({
          type: 'products/fetchAttributes/fulfilled',
          payload: mockAttributes
        });
      });

      it('should delete attribute successfully', async () => {
        productService.deleteAttribute.mockResolvedValue();

        await store.dispatch(deleteAttribute(2));
        
        const state = store.getState().products;
        expect(state.attributes).toHaveLength(2);
        expect(state.attributes.find(a => a.id === 2)).toBeUndefined();
      });

      it('should handle delete attribute error', async () => {
        const errorMessage = 'Failed to delete attribute';
        productService.deleteAttribute.mockRejectedValue({
          response: { data: { message: errorMessage } }
        });

        await store.dispatch(deleteAttribute(1));
        
        const state = store.getState().products;
        expect(state.attributes).toHaveLength(3); // Should not delete on error
      });
    });
  });

  describe('edge cases', () => {
    it('should handle multiple filter updates', () => {
      store.dispatch(setFilters({ category: 'electronics' }));
      store.dispatch(setFilters({ brand: 'samsung' }));
      store.dispatch(setFilters({ status: 'active' }));
      
      const state = store.getState().products;
      expect(state.filters.category).toBe('electronics');
      expect(state.filters.brand).toBe('samsung');
      expect(state.filters.status).toBe('active');
    });

    it('should preserve other state when clearing filters', () => {
      store.dispatch({
        type: 'products/fetchProducts/fulfilled',
        payload: { products: [{ id: 1 }] }
      });
      store.dispatch(setFilters({ category: 'electronics' }));
      store.dispatch(clearFilters());
      
      const state = store.getState().products;
      expect(state.products).toHaveLength(1);
      expect(state.filters.category).toBeNull();
    });

    it('should handle updating non-existent product', async () => {
      store.dispatch({
        type: 'products/fetchProducts/fulfilled',
        payload: { products: [{ id: 1, name: 'Product 1' }] }
      });

      const updatedProduct = { id: 999, name: 'Non-existent' };
      productService.toggleFeatured.mockResolvedValue(updatedProduct);

      await store.dispatch(toggleFeatured(999));
      
      const state = store.getState().products;
      expect(state.products).toHaveLength(1);
      expect(state.products[0].id).toBe(1);
    });

    it('should handle concurrent operations', async () => {
      productService.getProducts.mockResolvedValue({ products: [{ id: 1 }] });
      productService.getBrands.mockResolvedValue([{ id: 1 }]);
      productService.getAttributes.mockResolvedValue([{ id: 1 }]);

      await Promise.all([
        store.dispatch(fetchProducts({})),
        store.dispatch(fetchBrands()),
        store.dispatch(fetchAttributes())
      ]);
      
      const state = store.getState().products;
      expect(state.products).toHaveLength(1);
      expect(state.brands).toHaveLength(1);
      expect(state.attributes).toHaveLength(1);
    });
  });
});
