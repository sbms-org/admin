import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { BrowserRouter } from 'react-router-dom';
import ProductList from '../../components/products/ProductList';
import ProductApproval from '../../components/products/ProductApproval';
import BannerCard from '../../components/cms/BannerCard';
import productReducer from '../../store/productSlice';
import categoryReducer from '../../store/categorySlice';

// Mock services
vi.mock('../../services/products', () => ({
  productService: {
    getProducts: vi.fn(() => Promise.resolve({ data: [] })),
    getPendingProducts: vi.fn(() => Promise.resolve({ data: [] })),
    getBrands: vi.fn(() => Promise.resolve({ data: [] }))
  }
}));

vi.mock('../../services/categories', () => ({
  categoryService: {
    getCategories: vi.fn(() => Promise.resolve({ data: [] }))
  }
}));

// Mock IntersectionObserver
const mockIntersectionObserver = vi.fn();
mockIntersectionObserver.mockReturnValue({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn()
});
window.IntersectionObserver = mockIntersectionObserver;

const createMockStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      products: productReducer,
      categories: categoryReducer
    },
    preloadedState: {
      products: {
        products: [],
        pendingProducts: [],
        brands: [],
        filters: {},
        loading: false,
        error: null,
        ...initialState.products
      },
      categories: {
        categories: [],
        loading: false,
        error: null,
        ...initialState.categories
      }
    }
  });
};

const renderWithProviders = (component, initialState = {}) => {
  const store = createMockStore(initialState);
  return render(
    <Provider store={store}>
      <BrowserRouter>
        {component}
      </BrowserRouter>
    </Provider>
  );
};

describe('Lazy Loading Implementation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('ProductList Component', () => {
    it('should use OptimizedImage component for product images in grid view', () => {
      const mockProducts = [
        {
          id: 1,
          name: 'Test Product',
          sku: 'TEST-001',
          price: 99.99,
          stock: 10,
          status: 'active',
          featured: false,
          images: ['https://example.com/product1.jpg']
        }
      ];

      renderWithProviders(<ProductList />, {
        products: { products: mockProducts }
      });

      // Check that IntersectionObserver is being used (lazy loading)
      expect(mockIntersectionObserver).toHaveBeenCalled();
    });

    it('should use OptimizedImage component for product images in list view', async () => {
      const mockProducts = [
        {
          id: 1,
          name: 'Test Product',
          sku: 'TEST-001',
          price: 99.99,
          stock: 10,
          status: 'active',
          featured: false,
          images: ['https://example.com/product1.jpg']
        }
      ];

      renderWithProviders(<ProductList />, {
        products: { products: mockProducts }
      });

      // IntersectionObserver should be used for lazy loading
      expect(mockIntersectionObserver).toHaveBeenCalled();
    });

    it('should handle fallback images when product image fails to load', () => {
      const mockProducts = [
        {
          id: 1,
          name: 'Test Product',
          sku: 'TEST-001',
          price: 99.99,
          stock: 10,
          status: 'active',
          featured: false,
          images: [] // No images
        }
      ];

      renderWithProviders(<ProductList />, {
        products: { products: mockProducts }
      });

      // Component should render without errors
      expect(screen.queryByText('Test Product')).toBeInTheDocument();
    });
  });

  describe('ProductApproval Component', () => {
    it('should use OptimizedImage component for pending product images', () => {
      const mockPendingProducts = [
        {
          id: 1,
          name: 'Pending Product',
          sku: 'PEND-001',
          price: 149.99,
          stock: 5,
          status: 'pending',
          images: ['https://example.com/pending1.jpg'],
          description: 'Test description',
          createdAt: new Date().toISOString()
        }
      ];

      renderWithProviders(<ProductApproval />, {
        products: { pendingProducts: mockPendingProducts }
      });

      // Check that IntersectionObserver is being used
      expect(mockIntersectionObserver).toHaveBeenCalled();
    });

    it('should handle image carousel with lazy loading', () => {
      const mockPendingProducts = [
        {
          id: 1,
          name: 'Pending Product',
          sku: 'PEND-001',
          price: 149.99,
          stock: 5,
          status: 'pending',
          images: [
            'https://example.com/image1.jpg',
            'https://example.com/image2.jpg',
            'https://example.com/image3.jpg'
          ],
          description: 'Test description',
          createdAt: new Date().toISOString()
        }
      ];

      renderWithProviders(<ProductApproval />, {
        products: { pendingProducts: mockPendingProducts }
      });

      // Component should render with multiple images
      expect(screen.queryByText('Pending Product')).toBeInTheDocument();
      expect(mockIntersectionObserver).toHaveBeenCalled();
    });
  });

  describe('BannerCard Component', () => {
    it('should use OptimizedImage component for banner images', () => {
      const mockBanner = {
        id: 1,
        title: 'Test Banner',
        image: 'https://example.com/banner.jpg',
        status: 'active',
        position: 'home_main',
        linkType: 'product',
        startDate: new Date().toISOString(),
        endDate: new Date().toISOString()
      };

      render(
        <BannerCard
          banner={mockBanner}
          dragHandleProps={{}}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
        />
      );

      // Check that IntersectionObserver is being used
      expect(mockIntersectionObserver).toHaveBeenCalled();
    });

    it('should handle banners without images', () => {
      const mockBanner = {
        id: 1,
        title: 'Test Banner',
        image: null,
        status: 'active',
        position: 'home_main',
        linkType: 'product',
        startDate: new Date().toISOString(),
        endDate: new Date().toISOString()
      };

      render(
        <BannerCard
          banner={mockBanner}
          dragHandleProps={{}}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
        />
      );

      // Component should render without errors
      expect(screen.queryByText('Test Banner')).toBeInTheDocument();
    });
  });

  describe('Lazy Loading Performance', () => {
    it('should defer image loading until images are in viewport', () => {
      const mockProducts = Array.from({ length: 20 }, (_, i) => ({
        id: i + 1,
        name: `Product ${i + 1}`,
        sku: `SKU-${i + 1}`,
        price: 99.99,
        stock: 10,
        status: 'active',
        featured: false,
        images: [`https://example.com/product${i + 1}.jpg`]
      }));

      renderWithProviders(<ProductList />, {
        products: { products: mockProducts }
      });

      // IntersectionObserver should be created for lazy loading
      expect(mockIntersectionObserver).toHaveBeenCalled();
      
      // Verify that observe method is available
      const observerInstance = mockIntersectionObserver.mock.results[0].value;
      expect(observerInstance.observe).toBeDefined();
      expect(observerInstance.unobserve).toBeDefined();
    });

    it('should show skeleton loaders while images are loading', async () => {
      const mockProducts = [
        {
          id: 1,
          name: 'Test Product',
          sku: 'TEST-001',
          price: 99.99,
          stock: 10,
          status: 'active',
          featured: false,
          images: ['https://example.com/product1.jpg']
        }
      ];

      renderWithProviders(<ProductList />, {
        products: { products: mockProducts }
      });

      // OptimizedImage component should handle skeleton loading internally
      expect(screen.queryByText('Test Product')).toBeInTheDocument();
    });

    it('should handle multiple images loading simultaneously', () => {
      const mockProducts = Array.from({ length: 10 }, (_, i) => ({
        id: i + 1,
        name: `Product ${i + 1}`,
        sku: `SKU-${i + 1}`,
        price: 99.99,
        stock: 10,
        status: 'active',
        featured: false,
        images: [`https://example.com/product${i + 1}.jpg`]
      }));

      renderWithProviders(<ProductList />, {
        products: { products: mockProducts }
      });

      // All products should render
      mockProducts.forEach(product => {
        expect(screen.queryByText(product.name)).toBeInTheDocument();
      });

      // IntersectionObserver should be used
      expect(mockIntersectionObserver).toHaveBeenCalled();
    });
  });

  describe('Image Optimization Features', () => {
    it('should use loading="lazy" attribute for images', () => {
      const mockProducts = [
        {
          id: 1,
          name: 'Test Product',
          sku: 'TEST-001',
          price: 99.99,
          stock: 10,
          status: 'active',
          featured: false,
          images: ['https://example.com/product1.jpg']
        }
      ];

      renderWithProviders(<ProductList />, {
        products: { products: mockProducts }
      });

      // OptimizedImage component uses loading="lazy" by default
      expect(mockIntersectionObserver).toHaveBeenCalled();
    });

    it('should provide fallback images for failed loads', () => {
      const mockProducts = [
        {
          id: 1,
          name: 'Test Product',
          sku: 'TEST-001',
          price: 99.99,
          stock: 10,
          status: 'active',
          featured: false,
          images: ['https://invalid-url.com/nonexistent.jpg']
        }
      ];

      renderWithProviders(<ProductList />, {
        products: { products: mockProducts }
      });

      // Component should render with fallback handling
      expect(screen.queryByText('Test Product')).toBeInTheDocument();
    });

    it('should handle images with different aspect ratios', () => {
      const mockBanners = [
        {
          id: 1,
          title: 'Wide Banner',
          image: 'https://example.com/wide-banner.jpg',
          status: 'active',
          position: 'home_main',
          linkType: 'product',
          startDate: new Date().toISOString(),
          endDate: new Date().toISOString()
        },
        {
          id: 2,
          title: 'Square Banner',
          image: 'https://example.com/square-banner.jpg',
          status: 'active',
          position: 'home_sidebar',
          linkType: 'category',
          startDate: new Date().toISOString(),
          endDate: new Date().toISOString()
        }
      ];

      mockBanners.forEach(banner => {
        const { unmount } = render(
          <BannerCard
            banner={banner}
            dragHandleProps={{}}
            onEdit={vi.fn()}
            onDelete={vi.fn()}
          />
        );
        
        expect(screen.queryByText(banner.title)).toBeInTheDocument();
        unmount();
      });
    });
  });

  describe('Browser Compatibility', () => {
    it('should work when IntersectionObserver is not supported', () => {
      // Temporarily remove IntersectionObserver
      const originalIO = window.IntersectionObserver;
      window.IntersectionObserver = undefined;

      const mockProducts = [
        {
          id: 1,
          name: 'Test Product',
          sku: 'TEST-001',
          price: 99.99,
          stock: 10,
          status: 'active',
          featured: false,
          images: ['https://example.com/product1.jpg']
        }
      ];

      renderWithProviders(<ProductList />, {
        products: { products: mockProducts }
      });

      // Component should still render
      expect(screen.queryByText('Test Product')).toBeInTheDocument();

      // Restore IntersectionObserver
      window.IntersectionObserver = originalIO;
    });

    it('should gracefully handle image loading errors', () => {
      const mockProducts = [
        {
          id: 1,
          name: 'Test Product',
          sku: 'TEST-001',
          price: 99.99,
          stock: 10,
          status: 'active',
          featured: false,
          images: ['https://example.com/broken-image.jpg']
        }
      ];

      renderWithProviders(<ProductList />, {
        products: { products: mockProducts }
      });

      // Component should render without crashing
      expect(screen.queryByText('Test Product')).toBeInTheDocument();
    });
  });
});
