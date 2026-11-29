import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import ProductApproval from './ProductApproval';
import productReducer from '../../store/productSlice';
import toast from 'react-hot-toast';

// Mock toast
vi.mock('react-hot-toast');

// Mock formatters
vi.mock('../../utils/formatters', () => ({
  formatCurrency: (amount) => `ETB ${amount}`,
  formatDate: (date) => 'Jan 01, 2024'
}));

// Mock product service
vi.mock('../../services/products', () => ({
  productService: {
    getPendingProducts: vi.fn(),
    approveProduct: vi.fn(),
    rejectProduct: vi.fn()
  }
}));

const mockPendingProducts = [
  {
    id: 1,
    name: 'Test Product 1',
    sku: 'TEST-001',
    description: 'This is a test product description',
    price: 1000,
    stock: 50,
    status: 'pending',
    images: ['/image1.jpg', '/image2.jpg'],
    category: { id: 1, name: 'Electronics' },
    brand: { id: 1, name: 'TestBrand' },
    seller: { id: 1, businessName: 'Test Seller' },
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 2,
    name: 'Test Product 2',
    sku: 'TEST-002',
    description: 'Another test product',
    price: 2000,
    stock: 30,
    status: 'pending',
    images: ['/image3.jpg'],
    category: { id: 2, name: 'Clothing' },
    seller: { id: 2, businessName: 'Another Seller' },
    createdAt: '2024-01-02T00:00:00Z'
  }
];

const createMockStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      products: productReducer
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
        error: null,
        ...initialState
      }
    }
  });
};

describe('ProductApproval Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders loading spinner when loading', () => {
    const store = createMockStore({ loading: true, pendingProducts: [] });
    
    render(
      <Provider store={store}>
        <ProductApproval />
      </Provider>
    );

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('renders empty state when no pending products', async () => {
    const store = createMockStore({ loading: false, pendingProducts: [] });
    
    render(
      <Provider store={store}>
        <ProductApproval />
      </Provider>
    );

    // Wait for the component to finish loading
    await waitFor(() => {
      expect(screen.getByText('No pending products for approval')).toBeInTheDocument();
    });
    expect(screen.getByText('All products have been reviewed')).toBeInTheDocument();
  });

  it('renders pending products in grid view', () => {
    const store = createMockStore({ 
      loading: false, 
      pendingProducts: mockPendingProducts 
    });
    
    render(
      <Provider store={store}>
        <ProductApproval />
      </Provider>
    );

    expect(screen.getByText('Test Product 1')).toBeInTheDocument();
    expect(screen.getByText('Test Product 2')).toBeInTheDocument();
    expect(screen.getByText('SKU: TEST-001')).toBeInTheDocument();
    expect(screen.getByText('SKU: TEST-002')).toBeInTheDocument();
  });

  it('displays product images with carousel', () => {
    const store = createMockStore({ 
      loading: false, 
      pendingProducts: [mockPendingProducts[0]] 
    });
    
    render(
      <Provider store={store}>
        <ProductApproval />
      </Provider>
    );

    const image = screen.getByAltText('Test Product 1');
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src', '/image1.jpg');

    // Check for image navigation buttons (product has 2 images)
    const prevButton = screen.getByLabelText('previous image');
    const nextButton = screen.getByLabelText('next image');
    expect(prevButton).toBeInTheDocument();
    expect(nextButton).toBeInTheDocument();

    // Check image indicator
    expect(screen.getByText('1 / 2')).toBeInTheDocument();
  });

  it('navigates through product images', () => {
    const store = createMockStore({ 
      loading: false, 
      pendingProducts: [mockPendingProducts[0]] 
    });
    
    render(
      <Provider store={store}>
        <ProductApproval />
      </Provider>
    );

    const nextButton = screen.getByLabelText('next image');
    fireEvent.click(nextButton);

    // After clicking next, indicator should show 2 / 2
    expect(screen.getByText('2 / 2')).toBeInTheDocument();
  });

  it('displays all product details', () => {
    const store = createMockStore({ 
      loading: false, 
      pendingProducts: [mockPendingProducts[0]] 
    });
    
    render(
      <Provider store={store}>
        <ProductApproval />
      </Provider>
    );

    // Product name
    expect(screen.getByText('Test Product 1')).toBeInTheDocument();
    
    // SKU
    expect(screen.getByText('SKU: TEST-001')).toBeInTheDocument();
    
    // Category
    expect(screen.getByText('Category: Electronics')).toBeInTheDocument();
    
    // Brand
    expect(screen.getByText('Brand: TestBrand')).toBeInTheDocument();
    
    // Description
    expect(screen.getByText('This is a test product description')).toBeInTheDocument();
    
    // Price
    expect(screen.getByText('ETB 1000')).toBeInTheDocument();
    
    // Stock
    expect(screen.getByText('50')).toBeInTheDocument();
    
    // Seller
    expect(screen.getByText('Seller: Test Seller')).toBeInTheDocument();
    
    // Submitted date
    expect(screen.getByText('Submitted: Jan 01, 2024')).toBeInTheDocument();
  });

  it('displays approve and reject buttons', () => {
    const store = createMockStore({ 
      loading: false, 
      pendingProducts: [mockPendingProducts[0]] 
    });
    
    render(
      <Provider store={store}>
        <ProductApproval />
      </Provider>
    );

    const approveButton = screen.getByLabelText('Approve Test Product 1');
    const rejectButton = screen.getByLabelText('Reject Test Product 1');

    expect(approveButton).toBeInTheDocument();
    expect(rejectButton).toBeInTheDocument();
  });

  it('opens approve confirmation modal when approve button is clicked', () => {
    const store = createMockStore({ 
      loading: false, 
      pendingProducts: [mockPendingProducts[0]] 
    });
    
    render(
      <Provider store={store}>
        <ProductApproval />
      </Provider>
    );

    const approveButton = screen.getByLabelText('Approve Test Product 1');
    fireEvent.click(approveButton);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Approve Product')).toBeInTheDocument();
    expect(screen.getByText(/Are you sure you want to approve/)).toBeInTheDocument();
    expect(screen.getByText(/The product will be made active and visible to customers/)).toBeInTheDocument();
    expect(screen.getByText(/The seller will be notified of the approval/)).toBeInTheDocument();
  });

  it('closes approve confirmation modal when cancel is clicked', async () => {
    const store = createMockStore({ 
      loading: false, 
      pendingProducts: [mockPendingProducts[0]] 
    });
    
    render(
      <Provider store={store}>
        <ProductApproval />
      </Provider>
    );

    // Open approve modal
    const approveButton = screen.getByLabelText('Approve Test Product 1');
    fireEvent.click(approveButton);

    expect(screen.getByRole('dialog')).toBeInTheDocument();

    // Click cancel
    const cancelButtons = screen.getAllByRole('button', { name: 'Cancel' });
    fireEvent.click(cancelButtons[0]);

    // Modal should be closed
    await waitFor(() => {
      expect(screen.queryByText('Approve Product')).not.toBeInTheDocument();
    });
  });

  it('opens reject modal when reject button is clicked', () => {
    const store = createMockStore({ 
      loading: false, 
      pendingProducts: [mockPendingProducts[0]] 
    });
    
    render(
      <Provider store={store}>
        <ProductApproval />
      </Provider>
    );

    const rejectButton = screen.getByLabelText('Reject Test Product 1');
    fireEvent.click(rejectButton);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/Please provide a reason for rejecting/)).toBeInTheDocument();
    expect(screen.getByLabelText('Rejection reason')).toBeInTheDocument();
  });

  it('requires rejection reason to be entered', async () => {
    const store = createMockStore({ 
      loading: false, 
      pendingProducts: [mockPendingProducts[0]] 
    });
    
    render(
      <Provider store={store}>
        <ProductApproval />
      </Provider>
    );

    // Open reject modal
    const rejectButton = screen.getByLabelText('Reject Test Product 1');
    fireEvent.click(rejectButton);

    // Try to submit without reason
    const confirmButton = screen.getByRole('button', { name: 'Reject Product' });
    expect(confirmButton).toBeDisabled();

    // Enter reason - use the textarea element directly
    const reasonInput = screen.getByLabelText('Rejection reason');
    const textarea = reasonInput.querySelector('textarea');
    fireEvent.change(textarea, { target: { value: 'Poor quality images' } });

    // Wait for state update
    await waitFor(() => {
      expect(confirmButton).not.toBeDisabled();
    });
  });

  it('closes reject modal when cancel is clicked', async () => {
    const store = createMockStore({ 
      loading: false, 
      pendingProducts: [mockPendingProducts[0]] 
    });
    
    render(
      <Provider store={store}>
        <ProductApproval />
      </Provider>
    );

    // Open reject modal
    const rejectButton = screen.getByLabelText('Reject Test Product 1');
    fireEvent.click(rejectButton);

    expect(screen.getByRole('dialog')).toBeInTheDocument();

    // Click cancel
    const cancelButton = screen.getByRole('button', { name: 'Cancel' });
    fireEvent.click(cancelButton);

    // Modal should be closed
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('handles product with no images gracefully', () => {
    const productWithoutImages = {
      ...mockPendingProducts[0],
      images: []
    };

    const store = createMockStore({ 
      loading: false, 
      pendingProducts: [productWithoutImages] 
    });
    
    render(
      <Provider store={store}>
        <ProductApproval />
      </Provider>
    );

    const image = screen.getByAltText('Test Product 1');
    expect(image).toHaveAttribute('src', '/placeholder-product.png');

    // Should not show navigation buttons
    expect(screen.queryByLabelText('previous image')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('next image')).not.toBeInTheDocument();
  });

  it('handles product with single image', () => {
    const store = createMockStore({ 
      loading: false, 
      pendingProducts: [mockPendingProducts[1]] 
    });
    
    render(
      <Provider store={store}>
        <ProductApproval />
      </Provider>
    );

    // Should not show navigation buttons for single image
    expect(screen.queryByLabelText('previous image')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('next image')).not.toBeInTheDocument();
  });

  it('displays multiple products in grid layout', () => {
    const store = createMockStore({ 
      loading: false, 
      pendingProducts: mockPendingProducts 
    });
    
    render(
      <Provider store={store}>
        <ProductApproval />
      </Provider>
    );

    expect(screen.getByText('Test Product 1')).toBeInTheDocument();
    expect(screen.getByText('Test Product 2')).toBeInTheDocument();
    
    // Should have 2 approve buttons
    const approveButtons = screen.getAllByRole('button', { name: /Approve/ });
    expect(approveButtons).toHaveLength(2);
  });

  it('truncates long product descriptions', () => {
    const longDescriptionProduct = {
      ...mockPendingProducts[0],
      description: 'This is a very long product description that should be truncated after three lines to prevent the card from becoming too tall and maintain a consistent grid layout across all product cards in the approval interface.'
    };

    const store = createMockStore({ 
      loading: false, 
      pendingProducts: [longDescriptionProduct] 
    });
    
    render(
      <Provider store={store}>
        <ProductApproval />
      </Provider>
    );

    const description = screen.getByText(/This is a very long product description/);
    expect(description).toBeInTheDocument();
    
    // Check that the description has the truncation styles
    expect(description).toHaveStyle({
      overflow: 'hidden',
      textOverflow: 'ellipsis'
    });
  });
});
