import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import productReducer from '../../store/productSlice';
import uiReducer from '../../store/uiSlice';
import Products from '../../pages/Products/Products';
import { productService } from '../../services/products';

// Mock services
vi.mock('../../services/products', () => ({
  productService: {
    getProducts: vi.fn(),
    getProductById: vi.fn(),
    getPendingProducts: vi.fn(),
    approveProduct: vi.fn(),
    rejectProduct: vi.fn(),
    toggleFeatured: vi.fn(),
    deleteProduct: vi.fn(),
    getBrands: vi.fn(),
    createBrand: vi.fn(),
    updateBrand: vi.fn(),
    deleteBrand: vi.fn(),
    getAttributes: vi.fn(),
    createAttribute: vi.fn(),
    updateAttribute: vi.fn(),
    deleteAttribute: vi.fn()
  }
}));

// Mock react-hot-toast
vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn()
  }
}));

describe('Product CRUD Integration Tests', () => {
  let store;

  const createTestStore = (preloadedState = {}) => {
    return configureStore({
      reducer: {
        products: productReducer,
        ui: uiReducer
      },
      preloadedState: {
        products: {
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
        },
        ui: {
          sidebarOpen: true,
          darkMode: false,
          notifications: [],
          modals: {},
          loading: { global: false, specific: {} }
        },
        ...preloadedState
      }
    });
  };

  const renderProductsPage = () => {
    return render(
      <Provider store={store}>
        <BrowserRouter>
          <Products />
        </BrowserRouter>
      </Provider>
    );
  };

  const mockProducts = [
    {
      id: 1,
      name: 'Product 1',
      sku: 'SKU-001',
      price: 99.99,
      stock: 50,
      status: 'active',
      featured: false,
      category: 'Electronics',
      brand: 'Brand A'
    },
    {
      id: 2,
      name: 'Product 2',
      sku: 'SKU-002',
      price: 149.99,
      stock: 30,
      status: 'active',
      featured: true,
      category: 'Electronics',
      brand: 'Brand B'
    },
    {
      id: 3,
      name: 'Product 3',
      sku: 'SKU-003',
      price: 79.99,
      stock: 0,
      status: 'inactive',
      featured: false,
      category: 'Clothing',
      brand: 'Brand A'
    }
  ];

  const mockBrands = [
    { id: 1, name: 'Brand A', logo: 'logo-a.png', productCount: 10 },
    { id: 2, name: 'Brand B', logo: 'logo-b.png', productCount: 5 }
  ];

  const mockAttributes = [
    { id: 1, name: 'Color', values: ['Red', 'Blue', 'Green'] },
    { id: 2, name: 'Size', values: ['S', 'M', 'L', 'XL'] }
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    store = createTestStore();
  });

  describe('READ Operations - Products', () => {
    it('should fetch and display all products', async () => {
      productService.getProducts.mockResolvedValue({
        data: {
          products: mockProducts,
          pagination: { page: 1, limit: 10, total: 3, totalPages: 1 }
        }
      });

      renderProductsPage();

      await waitFor(() => {
        expect(productService.getProducts).toHaveBeenCalledWith({
          page: 1,
          limit: 10,
          category: null,
          brand: null,
          status: null,
          featured: null
        });
      });

      await waitFor(() => {
        expect(screen.getByText('Product 1')).toBeInTheDocument();
        expect(screen.getByText('SKU-002')).toBeInTheDocument();
        expect(screen.getByText('Product 3')).toBeInTheDocument();
      });
    });

    it('should fetch product details by ID', async () => {
      const mockProductDetails = {
        ...mockProducts[0],
        description: 'Detailed description',
        images: ['img1.jpg', 'img2.jpg'],
        reviews: []
      };

      productService.getProducts.mockResolvedValue({
        data: { products: mockProducts, pagination: { page: 1, limit: 10, total: 3 } }
      });

      productService.getProductById.mockResolvedValue({
        data: mockProductDetails
      });

      renderProductsPage();

      await waitFor(() => {
        expect(screen.getByText('Product 1')).toBeInTheDocument();
      });

      // Click view details
      const viewButtons = screen.getAllByRole('button', { name: /view/i });
      fireEvent.click(viewButtons[0]);

      await waitFor(() => {
        expect(productService.getProductById).toHaveBeenCalledWith(1);
      });
    });

    it('should filter products by category', async () => {
      const electronicsProducts = mockProducts.filter(p => p.category === 'Electronics');

      productService.getProducts.mockResolvedValue({
        data: { products: electronicsProducts, pagination: { page: 1, limit: 10, total: 2 } }
      });

      renderProductsPage();

      const categoryFilter = screen.getByLabelText(/category/i);
      fireEvent.change(categoryFilter, { target: { value: 'Electronics' } });

      await waitFor(() => {
        expect(productService.getProducts).toHaveBeenCalledWith(
          expect.objectContaining({ category: 'Electronics' })
        );
      });
    });

    it('should filter products by brand', async () => {
      const brandAProducts = mockProducts.filter(p => p.brand === 'Brand A');

      productService.getProducts.mockResolvedValue({
        data: { products: brandAProducts, pagination: { page: 1, limit: 10, total: 2 } }
      });

      renderProductsPage();

      const brandFilter = screen.getByLabelText(/brand/i);
      fireEvent.change(brandFilter, { target: { value: 'Brand A' } });

      await waitFor(() => {
        expect(productService.getProducts).toHaveBeenCalledWith(
          expect.objectContaining({ brand: 'Brand A' })
        );
      });
    });

    it('should filter featured products', async () => {
      const featuredProducts = mockProducts.filter(p => p.featured);

      productService.getProducts.mockResolvedValue({
        data: { products: featuredProducts, pagination: { page: 1, limit: 10, total: 1 } }
      });

      renderProductsPage();

      const featuredFilter = screen.getByLabelText(/featured/i);
      fireEvent.click(featuredFilter);

      await waitFor(() => {
        expect(productService.getProducts).toHaveBeenCalledWith(
          expect.objectContaining({ featured: true })
        );
      });
    });

    it('should fetch pending products', async () => {
      const pendingProducts = [
        { ...mockProducts[0], status: 'pending' }
      ];

      productService.getProducts.mockResolvedValue({
        data: { products: [], pagination: { page: 1, limit: 10, total: 0 } }
      });

      productService.getPendingProducts.mockResolvedValue({
        data: pendingProducts
      });

      renderProductsPage();

      // Switch to pending approval tab
      const pendingTab = screen.getByRole('tab', { name: /pending approval/i });
      fireEvent.click(pendingTab);

      await waitFor(() => {
        expect(productService.getPendingProducts).toHaveBeenCalled();
      });
    });
  });

  describe('UPDATE Operations - Products', () => {
    it('should toggle product featured status', async () => {
      productService.getProducts.mockResolvedValue({
        data: { products: mockProducts, pagination: { page: 1, limit: 10, total: 3 } }
      });

      productService.toggleFeatured.mockResolvedValue({
        data: { ...mockProducts[0], featured: true }
      });

      renderProductsPage();

      await waitFor(() => {
        expect(screen.getByText('Product 1')).toBeInTheDocument();
      });

      // Click toggle featured button
      const featuredButtons = screen.getAllByRole('button', { name: /feature/i });
      fireEvent.click(featuredButtons[0]);

      await waitFor(() => {
        expect(productService.toggleFeatured).toHaveBeenCalledWith(1);
      });
    });

    it('should approve a pending product', async () => {
      const pendingProducts = [
        { ...mockProducts[0], status: 'pending' }
      ];

      productService.getProducts.mockResolvedValue({
        data: { products: [], pagination: { page: 1, limit: 10, total: 0 } }
      });

      productService.getPendingProducts.mockResolvedValue({
        data: pendingProducts
      });

      productService.approveProduct.mockResolvedValue({
        data: { message: 'Product approved' }
      });

      renderProductsPage();

      // Switch to pending approval tab
      const pendingTab = screen.getByRole('tab', { name: /pending approval/i });
      fireEvent.click(pendingTab);

      await waitFor(() => {
        expect(screen.getByText('Product 1')).toBeInTheDocument();
      });

      // Click approve button
      const approveButton = screen.getByRole('button', { name: /approve/i });
      fireEvent.click(approveButton);

      // Confirm approval
      const confirmButton = screen.getByRole('button', { name: /confirm/i });
      fireEvent.click(confirmButton);

      await waitFor(() => {
        expect(productService.approveProduct).toHaveBeenCalledWith(1);
      });
    });

    it('should reject a pending product with reason', async () => {
      const pendingProducts = [
        { ...mockProducts[0], status: 'pending' }
      ];

      productService.getProducts.mockResolvedValue({
        data: { products: [], pagination: { page: 1, limit: 10, total: 0 } }
      });

      productService.getPendingProducts.mockResolvedValue({
        data: pendingProducts
      });

      productService.rejectProduct.mockResolvedValue({
        data: { message: 'Product rejected' }
      });

      renderProductsPage();

      // Switch to pending approval tab
      const pendingTab = screen.getByRole('tab', { name: /pending approval/i });
      fireEvent.click(pendingTab);

      await waitFor(() => {
        expect(screen.getByText('Product 1')).toBeInTheDocument();
      });

      // Click reject button
      const rejectButton = screen.getByRole('button', { name: /reject/i });
      fireEvent.click(rejectButton);

      // Enter rejection reason
      const reasonInput = screen.getByLabelText(/reason/i);
      fireEvent.change(reasonInput, { target: { value: 'Poor quality images' } });

      // Confirm rejection
      const confirmButton = screen.getByRole('button', { name: /confirm/i });
      fireEvent.click(confirmButton);

      await waitFor(() => {
        expect(productService.rejectProduct).toHaveBeenCalledWith(1, 'Poor quality images');
      });
    });
  });

  describe('DELETE Operations - Products', () => {
    it('should delete a product with confirmation', async () => {
      productService.getProducts.mockResolvedValue({
        data: { products: mockProducts, pagination: { page: 1, limit: 10, total: 3 } }
      });

      productService.deleteProduct.mockResolvedValue({
        data: { message: 'Product deleted successfully' }
      });

      renderProductsPage();

      await waitFor(() => {
        expect(screen.getByText('Product 1')).toBeInTheDocument();
      });

      // Click delete button
      const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
      fireEvent.click(deleteButtons[0]);

      // Confirm deletion
      const confirmButton = screen.getByRole('button', { name: /confirm/i });
      fireEvent.click(confirmButton);

      await waitFor(() => {
        expect(productService.deleteProduct).toHaveBeenCalledWith(1);
      });
    });

    it('should handle delete errors', async () => {
      productService.getProducts.mockResolvedValue({
        data: { products: mockProducts, pagination: { page: 1, limit: 10, total: 3 } }
      });

      productService.deleteProduct.mockRejectedValue({
        response: { data: { message: 'Cannot delete product with active orders' } }
      });

      renderProductsPage();

      await waitFor(() => {
        expect(screen.getByText('Product 1')).toBeInTheDocument();
      });

      // Try to delete
      const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
      fireEvent.click(deleteButtons[0]);

      const confirmButton = screen.getByRole('button', { name: /confirm/i });
      fireEvent.click(confirmButton);

      await waitFor(() => {
        expect(productService.deleteProduct).toHaveBeenCalled();
      });
    });
  });

  describe('Brand CRUD Operations', () => {
    it('should read all brands', async () => {
      productService.getProducts.mockResolvedValue({
        data: { products: [], pagination: { page: 1, limit: 10, total: 0 } }
      });

      productService.getBrands.mockResolvedValue({
        data: mockBrands
      });

      renderProductsPage();

      // Switch to brands tab
      const brandsTab = screen.getByRole('tab', { name: /brands/i });
      fireEvent.click(brandsTab);

      await waitFor(() => {
        expect(productService.getBrands).toHaveBeenCalled();
        expect(screen.getByText('Brand A')).toBeInTheDocument();
        expect(screen.getByText('Brand B')).toBeInTheDocument();
      });
    });

    it('should create a new brand', async () => {
      productService.getProducts.mockResolvedValue({
        data: { products: [], pagination: { page: 1, limit: 10, total: 0 } }
      });

      productService.getBrands.mockResolvedValue({
        data: mockBrands
      });

      productService.createBrand.mockResolvedValue({
        data: { id: 3, name: 'Brand C', logo: 'logo-c.png' }
      });

      renderProductsPage();

      // Switch to brands tab
      const brandsTab = screen.getByRole('tab', { name: /brands/i });
      fireEvent.click(brandsTab);

      await waitFor(() => {
        expect(screen.getByText('Brand A')).toBeInTheDocument();
      });

      // Click add brand button
      const addButton = screen.getByRole('button', { name: /add brand/i });
      fireEvent.click(addButton);

      // Fill form
      const nameInput = screen.getByLabelText(/brand name/i);
      fireEvent.change(nameInput, { target: { value: 'Brand C' } });

      // Submit
      const submitButton = screen.getByRole('button', { name: /save/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(productService.createBrand).toHaveBeenCalledWith(
          expect.objectContaining({ name: 'Brand C' })
        );
      });
    });

    it('should update an existing brand', async () => {
      productService.getProducts.mockResolvedValue({
        data: { products: [], pagination: { page: 1, limit: 10, total: 0 } }
      });

      productService.getBrands.mockResolvedValue({
        data: mockBrands
      });

      productService.updateBrand.mockResolvedValue({
        data: { ...mockBrands[0], name: 'Brand A Updated' }
      });

      renderProductsPage();

      // Switch to brands tab
      const brandsTab = screen.getByRole('tab', { name: /brands/i });
      fireEvent.click(brandsTab);

      await waitFor(() => {
        expect(screen.getByText('Brand A')).toBeInTheDocument();
      });

      // Click edit button
      const editButtons = screen.getAllByRole('button', { name: /edit/i });
      fireEvent.click(editButtons[0]);

      // Update name
      const nameInput = screen.getByLabelText(/brand name/i);
      fireEvent.change(nameInput, { target: { value: 'Brand A Updated' } });

      // Submit
      const submitButton = screen.getByRole('button', { name: /save/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(productService.updateBrand).toHaveBeenCalledWith(
          1,
          expect.objectContaining({ name: 'Brand A Updated' })
        );
      });
    });

    it('should delete a brand', async () => {
      productService.getProducts.mockResolvedValue({
        data: { products: [], pagination: { page: 1, limit: 10, total: 0 } }
      });

      productService.getBrands.mockResolvedValue({
        data: mockBrands
      });

      productService.deleteBrand.mockResolvedValue({
        data: { message: 'Brand deleted' }
      });

      renderProductsPage();

      // Switch to brands tab
      const brandsTab = screen.getByRole('tab', { name: /brands/i });
      fireEvent.click(brandsTab);

      await waitFor(() => {
        expect(screen.getByText('Brand A')).toBeInTheDocument();
      });

      // Click delete button
      const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
      fireEvent.click(deleteButtons[0]);

      // Confirm deletion
      const confirmButton = screen.getByRole('button', { name: /confirm/i });
      fireEvent.click(confirmButton);

      await waitFor(() => {
        expect(productService.deleteBrand).toHaveBeenCalledWith(1);
      });
    });
  });

  describe('Attribute CRUD Operations', () => {
    it('should read all attributes', async () => {
      productService.getProducts.mockResolvedValue({
        data: { products: [], pagination: { page: 1, limit: 10, total: 0 } }
      });

      productService.getAttributes.mockResolvedValue({
        data: mockAttributes
      });

      renderProductsPage();

      // Switch to attributes tab
      const attributesTab = screen.getByRole('tab', { name: /attributes/i });
      fireEvent.click(attributesTab);

      await waitFor(() => {
        expect(productService.getAttributes).toHaveBeenCalled();
        expect(screen.getByText('Color')).toBeInTheDocument();
        expect(screen.getByText('Size')).toBeInTheDocument();
      });
    });

    it('should create a new attribute', async () => {
      productService.getProducts.mockResolvedValue({
        data: { products: [], pagination: { page: 1, limit: 10, total: 0 } }
      });

      productService.getAttributes.mockResolvedValue({
        data: mockAttributes
      });

      productService.createAttribute.mockResolvedValue({
        data: { id: 3, name: 'Material', values: ['Cotton', 'Polyester'] }
      });

      renderProductsPage();

      // Switch to attributes tab
      const attributesTab = screen.getByRole('tab', { name: /attributes/i });
      fireEvent.click(attributesTab);

      await waitFor(() => {
        expect(screen.getByText('Color')).toBeInTheDocument();
      });

      // Click add attribute button
      const addButton = screen.getByRole('button', { name: /add attribute/i });
      fireEvent.click(addButton);

      // Fill form
      const nameInput = screen.getByLabelText(/attribute name/i);
      fireEvent.change(nameInput, { target: { value: 'Material' } });

      // Submit
      const submitButton = screen.getByRole('button', { name: /save/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(productService.createAttribute).toHaveBeenCalledWith(
          expect.objectContaining({ name: 'Material' })
        );
      });
    });

    it('should update an existing attribute', async () => {
      productService.getProducts.mockResolvedValue({
        data: { products: [], pagination: { page: 1, limit: 10, total: 0 } }
      });

      productService.getAttributes.mockResolvedValue({
        data: mockAttributes
      });

      productService.updateAttribute.mockResolvedValue({
        data: { ...mockAttributes[0], values: ['Red', 'Blue', 'Green', 'Yellow'] }
      });

      renderProductsPage();

      // Switch to attributes tab
      const attributesTab = screen.getByRole('tab', { name: /attributes/i });
      fireEvent.click(attributesTab);

      await waitFor(() => {
        expect(screen.getByText('Color')).toBeInTheDocument();
      });

      // Click edit button
      const editButtons = screen.getAllByRole('button', { name: /edit/i });
      fireEvent.click(editButtons[0]);

      // Add new value
      const valueInput = screen.getByLabelText(/add value/i);
      fireEvent.change(valueInput, { target: { value: 'Yellow' } });

      // Submit
      const submitButton = screen.getByRole('button', { name: /save/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(productService.updateAttribute).toHaveBeenCalledWith(
          1,
          expect.any(Object)
        );
      });
    });

    it('should delete an attribute', async () => {
      productService.getProducts.mockResolvedValue({
        data: { products: [], pagination: { page: 1, limit: 10, total: 0 } }
      });

      productService.getAttributes.mockResolvedValue({
        data: mockAttributes
      });

      productService.deleteAttribute.mockResolvedValue({
        data: { message: 'Attribute deleted' }
      });

      renderProductsPage();

      // Switch to attributes tab
      const attributesTab = screen.getByRole('tab', { name: /attributes/i });
      fireEvent.click(attributesTab);

      await waitFor(() => {
        expect(screen.getByText('Color')).toBeInTheDocument();
      });

      // Click delete button
      const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
      fireEvent.click(deleteButtons[0]);

      // Confirm deletion
      const confirmButton = screen.getByRole('button', { name: /confirm/i });
      fireEvent.click(confirmButton);

      await waitFor(() => {
        expect(productService.deleteAttribute).toHaveBeenCalledWith(1);
      });
    });
  });

  describe('Complete Product CRUD Flow', () => {
    it('should perform read -> update -> read flow', async () => {
      // Initial read
      productService.getProducts.mockResolvedValue({
        data: { products: mockProducts, pagination: { page: 1, limit: 10, total: 3 } }
      });

      renderProductsPage();

      await waitFor(() => {
        expect(screen.getByText('Product 1')).toBeInTheDocument();
      });

      // Update featured status
      productService.toggleFeatured.mockResolvedValue({
        data: { ...mockProducts[0], featured: true }
      });

      const featuredButtons = screen.getAllByRole('button', { name: /feature/i });
      fireEvent.click(featuredButtons[0]);

      await waitFor(() => {
        expect(productService.toggleFeatured).toHaveBeenCalledWith(1);
      });

      // Re-read to verify update
      const updatedProducts = mockProducts.map(p => 
        p.id === 1 ? { ...p, featured: true } : p
      );

      productService.getProducts.mockResolvedValue({
        data: { products: updatedProducts, pagination: { page: 1, limit: 10, total: 3 } }
      });

      expect(productService.toggleFeatured).toHaveBeenCalled();
    });
  });
});
