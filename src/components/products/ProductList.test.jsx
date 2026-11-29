import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import ProductList from './ProductList';
import productReducer from '../../store/productSlice';
import categoryReducer from '../../store/categorySlice';
import toast from 'react-hot-toast';
import { productService } from '../../services/products';

// Mock toast
vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn()
  }
}));

// Mock useDebounce hook
vi.mock('../../hooks/useDebounce', () => ({
  useDebounce: (value) => value
}));

// Mock product service
vi.mock('../../services/products', () => ({
  productService: {
    getProducts: vi.fn(() => Promise.resolve({ products: [] })),
    toggleFeatured: vi.fn((id) => Promise.resolve({ id, featured: true })),
    deleteProduct: vi.fn(() => Promise.resolve()),
    getBrands: vi.fn(() => Promise.resolve([])),
    getAttributes: vi.fn(() => Promise.resolve([]))
  }
}));

const mockProducts = [
  {
    id: 1,
    name: 'Product 1',
    sku: 'SKU001',
    price: 100,
    stock: 50,
    status: 'active',
    featured: true,
    images: ['image1.jpg']
  },
  {
    id: 2,
    name: 'Product 2',
    sku: 'SKU002',
    price: 200,
    stock: 30,
    status: 'inactive',
    featured: false,
    images: ['image2.jpg']
  },
  {
    id: 3,
    name: 'Product 3',
    sku: 'SKU003',
    price: 150,
    stock: 0,
    status: 'out_of_stock',
    featured: false,
    images: []
  }
];

const mockCategories = [
  {
    id: 1,
    name: 'Electronics',
    children: [
      { id: 2, name: 'Phones', children: [] }
    ]
  },
  {
    id: 3,
    name: 'Clothing',
    children: []
  }
];

const mockBrands = [
  { id: 1, name: 'Brand A' },
  { id: 2, name: 'Brand B' }
];

const createMockStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      products: productReducer,
      categories: categoryReducer
    },
    preloadedState: {
      products: {
        products: mockProducts,
        pendingProducts: [],
        brands: mockBrands,
        attributes: [],
        selectedProduct: null,
        filters: {
          category: null,
          brand: null,
          status: null,
          featured: null
        },
        loading: false,
        error: null,
        ...initialState.products
      },
      categories: {
        categories: mockCategories,
        selectedCategory: null,
        loading: false,
        error: null,
        ...initialState.categories
      }
    }
  });
};

describe('ProductList Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders product list in grid view by default', () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <ProductList />
      </Provider>
    );

    expect(screen.getByText('Product 1')).toBeInTheDocument();
    expect(screen.getByText('Product 2')).toBeInTheDocument();
    expect(screen.getByText('Product 3')).toBeInTheDocument();
  });

  it('displays search input', () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <ProductList />
      </Provider>
    );

    const searchInput = screen.getByPlaceholderText('Search products...');
    expect(searchInput).toBeInTheDocument();
  });

  it('displays all filter dropdowns', () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <ProductList />
      </Provider>
    );

    // Check that all comboboxes are present (4 filters)
    const comboboxes = screen.getAllByRole('combobox');
    expect(comboboxes).toHaveLength(4);
  });

  it('displays view mode toggle buttons', () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <ProductList />
      </Provider>
    );

    const gridButton = screen.getByLabelText('grid view');
    const listButton = screen.getByLabelText('list view');

    expect(gridButton).toBeInTheDocument();
    expect(listButton).toBeInTheDocument();
  });

  it('switches between grid and list view', async () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <ProductList />
      </Provider>
    );

    const listButton = screen.getByLabelText('list view');
    fireEvent.click(listButton);

    // Check that list view is active by checking the button state
    await waitFor(() => {
      expect(listButton).toHaveAttribute('aria-pressed', 'true');
    });
  });

  it('displays product information in grid view', () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <ProductList />
      </Provider>
    );

    expect(screen.getByText('Product 1')).toBeInTheDocument();
    expect(screen.getByText('SKU: SKU001')).toBeInTheDocument();
    expect(screen.getByText('Stock: 50 units')).toBeInTheDocument();
  });

  it('displays featured badge for featured products', () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <ProductList />
      </Provider>
    );

    const featuredChips = screen.getAllByText('Featured');
    expect(featuredChips.length).toBeGreaterThan(0);
  });

  it('handles search input', async () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <ProductList />
      </Provider>
    );

    const searchInput = screen.getByPlaceholderText('Search products...');
    fireEvent.change(searchInput, { target: { value: 'Product 1' } });

    expect(searchInput.value).toBe('Product 1');
  });

  it('handles category filter change', async () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <ProductList />
      </Provider>
    );

    // Get all comboboxes - Category is the first one
    const comboboxes = screen.getAllByRole('combobox');
    const categorySelect = comboboxes[0];
    fireEvent.mouseDown(categorySelect);

    await waitFor(() => {
      const electronicsOption = screen.getByText('Electronics');
      fireEvent.click(electronicsOption);
    });

    const state = store.getState();
    expect(state.products.filters.category).toBe(1);
  });

  it('handles brand filter change', async () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <ProductList />
      </Provider>
    );

    // Get all comboboxes - Brand is the second one
    const comboboxes = screen.getAllByRole('combobox');
    const brandSelect = comboboxes[1];
    fireEvent.mouseDown(brandSelect);

    await waitFor(() => {
      const brandOption = screen.getByText('Brand A');
      fireEvent.click(brandOption);
    });

    const state = store.getState();
    expect(state.products.filters.brand).toBe(1);
  });

  it('handles status filter change', async () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <ProductList />
      </Provider>
    );

    // Get all comboboxes - Status is the third one
    const comboboxes = screen.getAllByRole('combobox');
    const statusSelect = comboboxes[2];
    fireEvent.mouseDown(statusSelect);

    await waitFor(() => {
      // Use getAllByText since "Active" appears in both the dropdown and as a status badge
      const activeOptions = screen.getAllByText('Active');
      // Click the one in the dropdown (should be the last one)
      fireEvent.click(activeOptions[activeOptions.length - 1]);
    });

    const state = store.getState();
    expect(state.products.filters.status).toBe('active');
  });

  it('handles featured filter change', async () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <ProductList />
      </Provider>
    );

    // Get all comboboxes - Featured is the fourth one
    const comboboxes = screen.getAllByRole('combobox');
    const featuredSelect = comboboxes[3];
    fireEvent.mouseDown(featuredSelect);

    await waitFor(() => {
      const featuredOption = screen.getByText('Featured Only');
      fireEvent.click(featuredOption);
    });

    const state = store.getState();
    expect(state.products.filters.featured).toBe(true);
  });

  it('displays active filter chips', async () => {
    const store = createMockStore({
      products: {
        filters: {
          category: 1,
          brand: 1,
          status: 'active',
          featured: true
        }
      }
    });

    render(
      <Provider store={store}>
        <ProductList />
      </Provider>
    );

    expect(screen.getByText('Active Filters:')).toBeInTheDocument();
    expect(screen.getByText(/Category:/)).toBeInTheDocument();
    expect(screen.getByText(/Brand:/)).toBeInTheDocument();
    expect(screen.getByText(/Status:/)).toBeInTheDocument();
    expect(screen.getByText(/Featured:/)).toBeInTheDocument();
  });

  it('clears individual filters', async () => {
    const store = createMockStore({
      products: {
        filters: {
          category: 1,
          brand: null,
          status: null,
          featured: null
        }
      }
    });

    render(
      <Provider store={store}>
        <ProductList />
      </Provider>
    );

    const categoryChip = screen.getByText(/Category:/).closest('.MuiChip-root');
    const deleteButton = categoryChip.querySelector('.MuiChip-deleteIcon');
    
    fireEvent.click(deleteButton);

    await waitFor(() => {
      const state = store.getState();
      expect(state.products.filters.category).toBeNull();
    });
  });

  it('clears all filters', async () => {
    const store = createMockStore({
      products: {
        filters: {
          category: 1,
          brand: 1,
          status: 'active',
          featured: true
        }
      }
    });

    render(
      <Provider store={store}>
        <ProductList />
      </Provider>
    );

    const clearAllButton = screen.getByText('Clear All');
    fireEvent.click(clearAllButton);

    await waitFor(() => {
      const state = store.getState();
      expect(state.products.filters.category).toBeNull();
      expect(state.products.filters.brand).toBeNull();
      expect(state.products.filters.status).toBeNull();
      expect(state.products.filters.featured).toBeNull();
    });
  });

  it('opens action menu when clicking more button', async () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <ProductList />
      </Provider>
    );

    const moreButtons = screen.getAllByLabelText('product actions');
    fireEvent.click(moreButtons[0]);

    await waitFor(() => {
      expect(screen.getByText('Edit')).toBeInTheDocument();
      expect(screen.getByText('View Analytics')).toBeInTheDocument();
      expect(screen.getByText('Delete')).toBeInTheDocument();
    });
  });

  it('opens delete confirmation modal', async () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <ProductList />
      </Provider>
    );

    const moreButtons = screen.getAllByLabelText('product actions');
    fireEvent.click(moreButtons[0]);

    await waitFor(() => {
      const deleteButton = screen.getByText('Delete');
      fireEvent.click(deleteButton);
    });

    await waitFor(() => {
      expect(screen.getByText('Delete Product')).toBeInTheDocument();
      expect(screen.getByText(/Are you sure you want to delete/)).toBeInTheDocument();
    });
  });

  it('displays loading spinner when loading', () => {
    const store = createMockStore({
      products: {
        products: [],
        loading: true
      }
    });

    render(
      <Provider store={store}>
        <ProductList />
      </Provider>
    );

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('displays no products message when list is empty', async () => {
    const store = createMockStore({
      products: {
        products: [],
        loading: false
      }
    });

    render(
      <Provider store={store}>
        <ProductList />
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('No products found')).toBeInTheDocument();
    });
  });

  it('displays placeholder image when product has no images', () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <ProductList />
      </Provider>
    );

    const images = screen.getAllByRole('img');
    const product3Image = images.find(img => img.alt === 'Product 3');
    
    expect(product3Image.src).toContain('placeholder-product.png');
  });

  it('flattens nested categories for dropdown', async () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <ProductList />
      </Provider>
    );

    // Get all comboboxes - Category is the first one
    const comboboxes = screen.getAllByRole('combobox');
    const categorySelect = comboboxes[0];
    fireEvent.mouseDown(categorySelect);

    await waitFor(() => {
      // Should show both parent and child categories
      expect(screen.getByText('Electronics')).toBeInTheDocument();
      expect(screen.getByText(/Phones/)).toBeInTheDocument();
      expect(screen.getByText('Clothing')).toBeInTheDocument();
    });
  });

  it('handles edit action click', async () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <ProductList />
      </Provider>
    );

    const moreButtons = screen.getAllByLabelText('product actions');
    fireEvent.click(moreButtons[0]);

    await waitFor(() => {
      const editButton = screen.getByText('Edit');
      fireEvent.click(editButton);
    });

    await waitFor(() => {
      expect(toast.info).toHaveBeenCalledWith(
        expect.stringContaining('Edit functionality for "Product 1"')
      );
    });
  });

  it('handles view analytics action click', async () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <ProductList />
      </Provider>
    );

    const moreButtons = screen.getAllByLabelText('product actions');
    fireEvent.click(moreButtons[0]);

    await waitFor(() => {
      const analyticsButton = screen.getByText('View Analytics');
      fireEvent.click(analyticsButton);
    });

    await waitFor(() => {
      expect(toast.info).toHaveBeenCalledWith(
        expect.stringContaining('Analytics for "Product 1"')
      );
    });
  });

  it('handles toggle featured action for featured product', async () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <ProductList />
      </Provider>
    );

    const moreButtons = screen.getAllByLabelText('product actions');
    fireEvent.click(moreButtons[0]); // Product 1 is featured

    await waitFor(() => {
      const unfeaturedButton = screen.getByText('Unfeature');
      expect(unfeaturedButton).toBeInTheDocument();
    });
  });

  it('handles toggle featured action for non-featured product', async () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <ProductList />
      </Provider>
    );

    const moreButtons = screen.getAllByLabelText('product actions');
    fireEvent.click(moreButtons[1]); // Product 2 is not featured

    await waitFor(() => {
      const featureButton = screen.getByText('Feature');
      expect(featureButton).toBeInTheDocument();
    });
  });

  it('toggles featured status and shows success toast', async () => {
    // Mock the API response
    productService.toggleFeatured.mockResolvedValueOnce({
      id: 2,
      name: 'Product 2',
      sku: 'SKU002',
      price: 200,
      stock: 30,
      status: 'inactive',
      featured: true, // Now featured
      images: ['image2.jpg']
    });

    const store = createMockStore();
    render(
      <Provider store={store}>
        <ProductList />
      </Provider>
    );

    // Click on the more button for Product 2 (not featured)
    const moreButtons = screen.getAllByLabelText('product actions');
    fireEvent.click(moreButtons[1]);

    await waitFor(() => {
      const featureButton = screen.getByText('Feature');
      fireEvent.click(featureButton);
    });

    // Wait for the action to complete
    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith('Product featured successfully');
    }, { timeout: 3000 });
  });

  it('toggles unfeatured status and shows success toast', async () => {
    // Mock the API response
    productService.toggleFeatured.mockResolvedValueOnce({
      id: 1,
      name: 'Product 1',
      sku: 'SKU001',
      price: 100,
      stock: 50,
      status: 'active',
      featured: false, // Now unfeatured
      images: ['image1.jpg']
    });

    const store = createMockStore();
    render(
      <Provider store={store}>
        <ProductList />
      </Provider>
    );

    // Click on the more button for Product 1 (featured)
    const moreButtons = screen.getAllByLabelText('product actions');
    fireEvent.click(moreButtons[0]);

    await waitFor(() => {
      const unfeaturedButton = screen.getByText('Unfeature');
      fireEvent.click(unfeaturedButton);
    });

    // Wait for the action to complete
    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith('Product unfeatured successfully');
    }, { timeout: 3000 });
  });

  it('shows error toast when toggle featured fails', async () => {
    // Mock the API to reject
    productService.toggleFeatured.mockRejectedValueOnce({
      response: {
        data: {
          message: 'Failed to toggle featured status'
        }
      }
    });

    const store = createMockStore();
    render(
      <Provider store={store}>
        <ProductList />
      </Provider>
    );

    // Click on the more button for Product 2
    const moreButtons = screen.getAllByLabelText('product actions');
    fireEvent.click(moreButtons[1]);

    await waitFor(() => {
      const featureButton = screen.getByText('Feature');
      fireEvent.click(featureButton);
    });

    // Wait for error toast
    await waitFor(() => {
      expect(toast.error).toHaveBeenCalled();
    }, { timeout: 3000 });
  });
});
