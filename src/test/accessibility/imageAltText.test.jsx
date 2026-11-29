import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';

// Import components that use images
import BannerCard from '../../components/cms/BannerCard';
import ProductList from '../../components/products/ProductList';
import ProductApproval from '../../components/products/ProductApproval';
import OptimizedImage from '../../components/common/OptimizedImage';

// Import slices
import productSlice from '../../store/productSlice';
import categorySlice from '../../store/categorySlice';
import authSlice from '../../store/authSlice';

/**
 * Image Alt Text Accessibility Tests
 * 
 * These tests verify that all images in the application have descriptive alt text
 * to meet WCAG 2.1 Level AA accessibility requirements (Requirement 5.2)
 */

describe('Image Alt Text Accessibility', () => {
  let store;

  beforeEach(() => {
    // Create a mock store
    store = configureStore({
      reducer: {
        products: productSlice,
        categories: categorySlice,
        auth: authSlice
      },
      preloadedState: {
        products: {
          products: [],
          pendingProducts: [],
          brands: [],
          filters: {},
          loading: false,
          error: null
        },
        categories: {
          categories: [],
          loading: false,
          error: null
        },
        auth: {
          user: { id: 1, role: 'admin' },
          isAuthenticated: true
        }
      }
    });
  });

  describe('OptimizedImage Component', () => {
    it('should require alt text as a required prop', () => {
      // OptimizedImage component has alt as a required prop in PropTypes
      expect(OptimizedImage.propTypes.alt).toBeDefined();
    });

    it('should render image with provided alt text', () => {
      const { container } = render(
        <OptimizedImage
          src="/test-image.jpg"
          alt="Test product image"
          width={200}
          height={200}
          loading="eager"
          showSkeleton={false}
        />
      );

      const image = container.querySelector('img[alt="Test product image"]');
      expect(image).toBeInTheDocument();
      expect(image).toHaveAttribute('alt', 'Test product image');
    });

    it('should render descriptive alt text for product images', () => {
      const productName = 'Wireless Bluetooth Headphones';
      
      const { container } = render(
        <OptimizedImage
          src="/headphones.jpg"
          alt={productName}
          width={200}
          height={200}
          loading="eager"
          showSkeleton={false}
        />
      );

      const image = container.querySelector(`img[alt="${productName}"]`);
      expect(image).toBeInTheDocument();
      expect(image).toHaveAttribute('alt', productName);
    });

    it('should render descriptive alt text for banner images', () => {
      const bannerTitle = 'Summer Sale - Up to 50% Off';
      
      const { container } = render(
        <OptimizedImage
          src="/summer-banner.jpg"
          alt={bannerTitle}
          width={800}
          height={400}
          loading="eager"
          showSkeleton={false}
        />
      );

      const image = container.querySelector(`img[alt="${bannerTitle}"]`);
      expect(image).toBeInTheDocument();
      expect(image).toHaveAttribute('alt', bannerTitle);
    });
  });

  describe('BannerCard Component', () => {
    it('should render banner image with descriptive alt text', () => {
      const mockBanner = {
        id: 1,
        title: 'Holiday Special Promotion',
        image: 'https://example.com/holiday-banner.jpg',
        status: 'active',
        position: 'home_main',
        linkType: 'category',
        startDate: '2024-01-01',
        endDate: '2024-01-31'
      };

      const { container } = render(
        <BannerCard
          banner={mockBanner}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
        />
      );

      // Check that OptimizedImage is rendered with correct alt prop
      const image = container.querySelector('img[alt="Holiday Special Promotion"]');
      expect(image).toBeInTheDocument();
    });

    it('should use banner title as alt text', () => {
      const mockBanner = {
        id: 2,
        title: 'New Arrivals - Shop Now',
        image: 'https://example.com/new-arrivals.jpg',
        status: 'active',
        position: 'home_sidebar'
      };

      const { container } = render(
        <BannerCard
          banner={mockBanner}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
        />
      );

      const image = container.querySelector('img[alt="New Arrivals - Shop Now"]');
      expect(image).toBeInTheDocument();
    });
  });

  describe('ProductList Component', () => {
    it('should render product images with product name as alt text in grid view', () => {
      const mockProducts = [
        {
          id: 1,
          name: 'Laptop Computer',
          sku: 'LAP-001',
          price: 999.99,
          stock: 10,
          status: 'active',
          images: ['https://example.com/laptop.jpg'],
          featured: false
        }
      ];

      store = configureStore({
        reducer: {
          products: productSlice,
          categories: categorySlice,
          auth: authSlice
        },
        preloadedState: {
          products: {
            products: mockProducts,
            pendingProducts: [],
            brands: [],
            filters: { featured: null },
            loading: false,
            error: null
          },
          categories: {
            categories: [],
            loading: false,
            error: null
          },
          auth: {
            user: { id: 1, role: 'admin' },
            isAuthenticated: true
          }
        }
      });

      const { container } = render(
        <Provider store={store}>
          <BrowserRouter>
            <ProductList />
          </BrowserRouter>
        </Provider>
      );

      const image = container.querySelector('img[alt="Laptop Computer"]');
      expect(image).toBeInTheDocument();
    });

    it('should render product images with descriptive alt text for multiple products', () => {
      const mockProducts = [
        {
          id: 1,
          name: 'Wireless Mouse',
          sku: 'MOU-001',
          price: 29.99,
          stock: 50,
          status: 'active',
          images: ['https://example.com/mouse.jpg']
        },
        {
          id: 2,
          name: 'Mechanical Keyboard',
          sku: 'KEY-001',
          price: 89.99,
          stock: 25,
          status: 'active',
          images: ['https://example.com/keyboard.jpg']
        }
      ];

      store = configureStore({
        reducer: {
          products: productSlice,
          categories: categorySlice,
          auth: authSlice
        },
        preloadedState: {
          products: {
            products: mockProducts,
            pendingProducts: [],
            brands: [],
            filters: { featured: null },
            loading: false,
            error: null
          },
          categories: {
            categories: [],
            loading: false,
            error: null
          },
          auth: {
            user: { id: 1, role: 'admin' },
            isAuthenticated: true
          }
        }
      });

      const { container } = render(
        <Provider store={store}>
          <BrowserRouter>
            <ProductList />
          </BrowserRouter>
        </Provider>
      );

      const mouseImage = container.querySelector('img[alt="Wireless Mouse"]');
      const keyboardImage = container.querySelector('img[alt="Mechanical Keyboard"]');

      expect(mouseImage).toBeInTheDocument();
      expect(keyboardImage).toBeInTheDocument();
    });

    it('should handle products without images gracefully with placeholder alt text', () => {
      const mockProducts = [
        {
          id: 3,
          name: 'USB Cable',
          sku: 'CAB-001',
          price: 9.99,
          stock: 100,
          status: 'active',
          images: []
        }
      ];

      store = configureStore({
        reducer: {
          products: productSlice,
          categories: categorySlice,
          auth: authSlice
        },
        preloadedState: {
          products: {
            products: mockProducts,
            pendingProducts: [],
            brands: [],
            filters: { featured: null },
            loading: false,
            error: null
          },
          categories: {
            categories: [],
            loading: false,
            error: null
          },
          auth: {
            user: { id: 1, role: 'admin' },
            isAuthenticated: true
          }
        }
      });

      const { container } = render(
        <Provider store={store}>
          <BrowserRouter>
            <ProductList />
          </BrowserRouter>
        </Provider>
      );

      // Should still have alt text even with placeholder image
      const image = container.querySelector('img[alt="USB Cable"]');
      expect(image).toBeInTheDocument();
    });
  });

  describe('ProductApproval Component', () => {
    it('should render pending product images with product name as alt text', () => {
      const mockPendingProducts = [
        {
          id: 1,
          name: 'Smart Watch',
          sku: 'WAT-001',
          price: 199.99,
          stock: 15,
          status: 'pending',
          images: ['https://example.com/watch.jpg'],
          description: 'Advanced fitness tracking smartwatch',
          category: { name: 'Electronics' },
          brand: { name: 'TechBrand' },
          seller: { businessName: 'Tech Store' },
          createdAt: '2024-01-15'
        }
      ];

      store = configureStore({
        reducer: {
          products: productSlice,
          categories: categorySlice,
          auth: authSlice
        },
        preloadedState: {
          products: {
            products: [],
            pendingProducts: mockPendingProducts,
            brands: [],
            filters: {},
            loading: false,
            error: null
          },
          categories: {
            categories: [],
            loading: false,
            error: null
          },
          auth: {
            user: { id: 1, role: 'admin' },
            isAuthenticated: true
          }
        }
      });

      const { container } = render(
        <Provider store={store}>
          <BrowserRouter>
            <ProductApproval />
          </BrowserRouter>
        </Provider>
      );

      const image = container.querySelector('img[alt="Smart Watch"]');
      expect(image).toBeInTheDocument();
    });

    it('should render descriptive alt text for products with multiple images', () => {
      const mockPendingProducts = [
        {
          id: 2,
          name: 'Running Shoes',
          sku: 'SHO-001',
          price: 79.99,
          stock: 30,
          status: 'pending',
          images: [
            'https://example.com/shoes-front.jpg',
            'https://example.com/shoes-side.jpg',
            'https://example.com/shoes-back.jpg'
          ],
          description: 'Comfortable running shoes',
          category: { name: 'Footwear' },
          seller: { businessName: 'Sports Store' },
          createdAt: '2024-01-16'
        }
      ];

      store = configureStore({
        reducer: {
          products: productSlice,
          categories: categorySlice,
          auth: authSlice
        },
        preloadedState: {
          products: {
            products: [],
            pendingProducts: mockPendingProducts,
            brands: [],
            filters: {},
            loading: false,
            error: null
          },
          categories: {
            categories: [],
            loading: false,
            error: null
          },
          auth: {
            user: { id: 1, role: 'admin' },
            isAuthenticated: true
          }
        }
      });

      const { container } = render(
        <Provider store={store}>
          <BrowserRouter>
            <ProductApproval />
          </BrowserRouter>
        </Provider>
      );

      // All images in carousel should use the same product name as alt text
      const image = container.querySelector('img[alt="Running Shoes"]');
      expect(image).toBeInTheDocument();
    });
  });

  describe('Alt Text Best Practices', () => {
    it('should use descriptive alt text that describes the image content', () => {
      const descriptiveAltText = 'Premium leather wallet with card slots';
      
      const { container } = render(
        <OptimizedImage
          src="/wallet.jpg"
          alt={descriptiveAltText}
          width={200}
          height={200}
          loading="eager"
          showSkeleton={false}
        />
      );

      const image = container.querySelector(`img[alt="${descriptiveAltText}"]`);
      expect(image).toBeInTheDocument();
      expect(image.alt).toBe(descriptiveAltText);
    });

    it('should not use generic alt text like "image" or "photo"', () => {
      // This test ensures we're using meaningful alt text
      const meaningfulAltText = 'Blue denim jacket with brass buttons';
      
      const { container } = render(
        <OptimizedImage
          src="/jacket.jpg"
          alt={meaningfulAltText}
          width={200}
          height={200}
          loading="eager"
          showSkeleton={false}
        />
      );

      const image = container.querySelector(`img[alt="${meaningfulAltText}"]`);
      expect(image.alt).not.toBe('image');
      expect(image.alt).not.toBe('photo');
      expect(image.alt).not.toBe('picture');
      expect(image.alt).toBe(meaningfulAltText);
    });

    it('should use product name as minimum alt text for product images', () => {
      const productName = 'Stainless Steel Water Bottle';
      
      const { container } = render(
        <OptimizedImage
          src="/bottle.jpg"
          alt={productName}
          width={200}
          height={200}
          loading="eager"
          showSkeleton={false}
        />
      );

      const image = container.querySelector(`img[alt="${productName}"]`);
      expect(image).toBeInTheDocument();
      expect(image.alt.length).toBeGreaterThan(0);
    });

    it('should use banner title as alt text for banner images', () => {
      const bannerTitle = 'Flash Sale - Limited Time Offer';
      
      const { container } = render(
        <OptimizedImage
          src="/flash-sale.jpg"
          alt={bannerTitle}
          width={800}
          height={400}
          loading="eager"
          showSkeleton={false}
        />
      );

      const image = container.querySelector(`img[alt="${bannerTitle}"]`);
      expect(image).toBeInTheDocument();
      expect(image.alt).toBe(bannerTitle);
    });
  });

  describe('Fallback Images', () => {
    it('should maintain alt text even when using fallback images', () => {
      const productName = 'Vintage Camera';
      
      const { container } = render(
        <OptimizedImage
          src="/invalid-image.jpg"
          alt={productName}
          fallbackSrc="/placeholder-product.png"
          width={200}
          height={200}
          loading="eager"
          showSkeleton={false}
        />
      );

      // Alt text should still be present even with fallback
      const image = container.querySelector(`img[alt="${productName}"]`);
      expect(image).toBeInTheDocument();
    });
  });

  describe('WCAG 2.1 Level AA Compliance', () => {
    it('should ensure all images have non-empty alt attributes', () => {
      const testCases = [
        { src: '/product1.jpg', alt: 'Leather Backpack' },
        { src: '/product2.jpg', alt: 'Cotton T-Shirt' },
        { src: '/banner1.jpg', alt: 'Spring Collection Banner' }
      ];

      testCases.forEach(({ src, alt }) => {
        const { container } = render(
          <OptimizedImage
            src={src}
            alt={alt}
            width={200}
            height={200}
            loading="eager"
            showSkeleton={false}
          />
        );

        const image = container.querySelector('img');
        expect(image).toHaveAttribute('alt');
        expect(image.getAttribute('alt')).not.toBe('');
        expect(image.getAttribute('alt')).toBe(alt);
      });
    });

    it('should provide context-appropriate alt text for different image types', () => {
      // Product image
      const { container, rerender } = render(
        <OptimizedImage
          src="/product.jpg"
          alt="Wireless Earbuds with Charging Case"
          width={200}
          height={200}
          loading="eager"
          showSkeleton={false}
        />
      );

      let image = container.querySelector('img[alt="Wireless Earbuds with Charging Case"]');
      expect(image).toBeInTheDocument();

      // Banner image
      rerender(
        <OptimizedImage
          src="/banner.jpg"
          alt="Black Friday Sale - Up to 70% Off"
          width={800}
          height={400}
          loading="eager"
          showSkeleton={false}
        />
      );

      image = container.querySelector('img[alt="Black Friday Sale - Up to 70% Off"]');
      expect(image).toBeInTheDocument();
    });
  });
});
