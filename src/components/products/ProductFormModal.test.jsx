import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import ProductFormModal from './ProductFormModal';
import categorySlice from '../../store/categorySlice';
import productSlice from '../../store/productSlice';

// Mock VariantManager component
vi.mock('./VariantManager', () => ({
  default: ({ onSave }) => (
    <div data-testid="variant-manager">
      <button onClick={() => onSave({ options: [], combinations: [] })}>
        Save Variants
      </button>
    </div>
  )
}));

// Mock toast
vi.mock('../../utils/toast', () => ({
  showToast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn()
  }
}));

describe('ProductFormModal Component', () => {
  let store;

  const mockCategories = [
    { id: 1, name: 'Electronics', children: [] },
    { id: 2, name: 'Clothing', children: [] }
  ];

  const mockBrands = [
    { id: 1, name: 'Brand A' },
    { id: 2, name: 'Brand B' }
  ];

  const mockProduct = {
    id: 1,
    name: 'Test Product',
    description: 'Test Description',
    category_id: 1,
    brand_id: 1,
    price: 99.99,
    stock: 10,
    sku: 'TEST-SKU-001',
    status: 'active',
    featured: false,
    has_variants: false
  };

  beforeEach(() => {
    store = configureStore({
      reducer: {
        categories: categorySlice,
        products: productSlice
      },
      preloadedState: {
        categories: {
          categories: mockCategories,
          loading: false,
          error: null
        },
        products: {
          products: [],
          brands: mockBrands,
          filters: {},
          loading: false,
          error: null
        }
      }
    });
  });

  it('renders create mode correctly', () => {
    render(
      <Provider store={store}>
        <ProductFormModal
          open={true}
          onClose={vi.fn()}
          mode="create"
        />
      </Provider>
    );

    expect(screen.getByText('Create New Product')).toBeInTheDocument();
    expect(screen.getByLabelText(/product name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/category/i)).toBeInTheDocument();
  });

  it('renders edit mode with product data', () => {
    render(
      <Provider store={store}>
        <ProductFormModal
          open={true}
          onClose={vi.fn()}
          product={mockProduct}
          mode="edit"
        />
      </Provider>
    );

    expect(screen.getByText('Edit Product')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Test Product')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Test Description')).toBeInTheDocument();
  });

  it('shows Add Variants button when no variants', () => {
    render(
      <Provider store={store}>
        <ProductFormModal
          open={true}
          onClose={vi.fn()}
          mode="create"
        />
      </Provider>
    );

    expect(screen.getByRole('button', { name: /add variants/i })).toBeInTheDocument();
  });

  it('displays VariantManager when Add Variants is clicked', async () => {
    render(
      <Provider store={store}>
        <ProductFormModal
          open={true}
          onClose={vi.fn()}
          mode="create"
        />
      </Provider>
    );

    const addVariantsButton = screen.getByRole('button', { name: /add variants/i });
    fireEvent.click(addVariantsButton);

    await waitFor(() => {
      expect(screen.getByTestId('variant-manager')).toBeInTheDocument();
    });
  });

  it('shows confirmation dialog when adding variants to existing product', async () => {
    render(
      <Provider store={store}>
        <ProductFormModal
          open={true}
          onClose={vi.fn()}
          product={mockProduct}
          mode="edit"
        />
      </Provider>
    );

    const addVariantsButton = screen.getByRole('button', { name: /add variants/i });
    fireEvent.click(addVariantsButton);

    await waitFor(() => {
      expect(screen.getByText('Add Variants to Product')).toBeInTheDocument();
      expect(screen.getByText(/adding variants will restructure this product/i)).toBeInTheDocument();
    });
  });

  it('validates required fields', async () => {
    const onClose = vi.fn();
    
    render(
      <Provider store={store}>
        <ProductFormModal
          open={true}
          onClose={onClose}
          mode="create"
        />
      </Provider>
    );

    const submitButton = screen.getByRole('button', { name: /create product/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Product name is required')).toBeInTheDocument();
      expect(screen.getByText('Category is required')).toBeInTheDocument();
    });

    expect(onClose).not.toHaveBeenCalled();
  });

  it('hides price and stock fields when variants are enabled', async () => {
    render(
      <Provider store={store}>
        <ProductFormModal
          open={true}
          onClose={vi.fn()}
          mode="create"
        />
      </Provider>
    );

    // Initially, price and stock fields should be visible
    expect(screen.getByLabelText(/^price$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/stock quantity/i)).toBeInTheDocument();

    // Click Add Variants
    const addVariantsButton = screen.getByRole('button', { name: /add variants/i });
    fireEvent.click(addVariantsButton);

    await waitFor(() => {
      expect(screen.queryByLabelText(/^price$/i)).not.toBeInTheDocument();
      expect(screen.queryByLabelText(/stock quantity/i)).not.toBeInTheDocument();
    });
  });

  it('calls onClose with success flag when form is submitted', async () => {
    const onClose = vi.fn();
    
    render(
      <Provider store={store}>
        <ProductFormModal
          open={true}
          onClose={onClose}
          mode="create"
        />
      </Provider>
    );

    // Fill in required fields
    fireEvent.change(screen.getByLabelText(/product name/i), {
      target: { value: 'New Product' }
    });
    fireEvent.change(screen.getByLabelText(/sku/i), {
      target: { value: 'NEW-SKU-001' }
    });
    
    // Select category
    const categorySelect = screen.getByLabelText(/category/i);
    fireEvent.mouseDown(categorySelect);
    const categoryOption = await screen.findByText('Electronics');
    fireEvent.click(categoryOption);

    // Fill price and stock
    fireEvent.change(screen.getByLabelText(/^price$/i), {
      target: { value: '49.99' }
    });
    fireEvent.change(screen.getByLabelText(/stock quantity/i), {
      target: { value: '20' }
    });

    // Submit form
    const submitButton = screen.getByRole('button', { name: /create product/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(onClose).toHaveBeenCalledWith(true);
    }, { timeout: 2000 });
  });

  it('displays migration note when adding variants to existing product', async () => {
    render(
      <Provider store={store}>
        <ProductFormModal
          open={true}
          onClose={vi.fn()}
          product={mockProduct}
          mode="edit"
        />
      </Provider>
    );

    const addVariantsButton = screen.getByRole('button', { name: /add variants/i });
    fireEvent.click(addVariantsButton);

    // Confirm adding variants
    const confirmButton = await screen.findByRole('button', { name: /^add variants$/i });
    fireEvent.click(confirmButton);

    await waitFor(() => {
      expect(screen.getByText(/the current price.*and stock.*will be migrated/i)).toBeInTheDocument();
    });
  });

  it('validates that at least one active variant is required', async () => {
    render(
      <Provider store={store}>
        <ProductFormModal
          open={true}
          onClose={vi.fn()}
          mode="create"
        />
      </Provider>
    );

    // Fill in required fields
    fireEvent.change(screen.getByLabelText(/product name/i), {
      target: { value: 'New Product' }
    });
    fireEvent.change(screen.getByLabelText(/sku/i), {
      target: { value: 'NEW-SKU-001' }
    });
    
    // Select category
    const categorySelect = screen.getByLabelText(/category/i);
    fireEvent.mouseDown(categorySelect);
    const categoryOption = await screen.findByText('Electronics');
    fireEvent.click(categoryOption);

    // Enable variants
    const addVariantsButton = screen.getByRole('button', { name: /add variants/i });
    fireEvent.click(addVariantsButton);

    // Submit without configuring variants
    const submitButton = screen.getByRole('button', { name: /create product/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/at least one variant combination is required/i)).toBeInTheDocument();
    });
  });
});
