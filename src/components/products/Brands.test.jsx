import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import Brands from './Brands';
import productReducer from '../../store/productSlice';
import * as toast from '../../utils/toast';

// Mock toast
vi.mock('../../utils/toast', () => ({
  showToast: {
    success: vi.fn(),
    error: vi.fn()
  }
}));

// Mock the DataTable component
vi.mock('../common/DataTable', () => ({
  default: ({ columns, data, loading, emptyMessage }) => (
    <div data-testid="data-table">
      {loading && <div>Loading...</div>}
      {!loading && data.length === 0 && <div>{emptyMessage}</div>}
      {!loading && data.length > 0 && (
        <table>
          <thead>
            <tr>
              {columns.map(col => <th key={col.id}>{col.label}</th>)}
            </tr>
          </thead>
          <tbody>
            {data.map(row => (
              <tr key={row.id}>
                {columns.map(col => (
                  <td key={col.id}>
                    {col.render ? col.render(row) : row[col.id]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}));

// Mock LoadingSpinner
vi.mock('../common/LoadingSpinner', () => ({
  default: () => <div role="progressbar">Loading...</div>
}));

// Mock ConfirmationModal
vi.mock('../common/ConfirmationModal', () => ({
  default: ({ open, title, message, onConfirm, onCancel }) => (
    open ? (
      <div data-testid="confirmation-modal">
        <h2>{title}</h2>
        <p>{message}</p>
        <button onClick={onConfirm}>Confirm</button>
        <button onClick={onCancel}>Cancel</button>
      </div>
    ) : null
  )
}));

describe('Brands Component', () => {
  let store;

  const mockBrands = [
    {
      id: 1,
      name: 'Nike',
      logo: 'https://example.com/nike-logo.png',
      productCount: 25
    },
    {
      id: 2,
      name: 'Adidas',
      logo: 'https://example.com/adidas-logo.png',
      productCount: 18
    },
    {
      id: 3,
      name: 'Puma',
      logo: null,
      productCount: 0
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

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render loading spinner when loading and no brands', () => {
    store = createMockStore({ loading: true, brands: [] });

    render(
      <Provider store={store}>
        <Brands />
      </Provider>
    );

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('should render brands table with correct columns', async () => {
    store = createMockStore({ brands: mockBrands, loading: false });

    render(
      <Provider store={store}>
        <Brands />
      </Provider>
    );

    // Check column headers
    expect(screen.getByText('Logo')).toBeInTheDocument();
    expect(screen.getByText('Brand Name')).toBeInTheDocument();
    expect(screen.getByText('Products')).toBeInTheDocument();
    expect(screen.getByText('Actions')).toBeInTheDocument();
  });

  it('should display brand data correctly', () => {
    store = createMockStore({ brands: mockBrands, loading: false });

    render(
      <Provider store={store}>
        <Brands />
      </Provider>
    );

    // Check brand names
    expect(screen.getByText('Nike')).toBeInTheDocument();
    expect(screen.getByText('Adidas')).toBeInTheDocument();
    expect(screen.getByText('Puma')).toBeInTheDocument();

    // Check product counts
    expect(screen.getByText('25')).toBeInTheDocument();
    expect(screen.getByText('18')).toBeInTheDocument();
  });

  it('should render Add Brand button', () => {
    store = createMockStore({ brands: mockBrands, loading: false });

    render(
      <Provider store={store}>
        <Brands />
      </Provider>
    );

    expect(screen.getByRole('button', { name: /add brand/i })).toBeInTheDocument();
  });

  it('should open form modal when Add Brand is clicked', async () => {
    const user = userEvent.setup();
    store = createMockStore({ brands: mockBrands, loading: false });

    render(
      <Provider store={store}>
        <Brands />
      </Provider>
    );

    const addButton = screen.getByRole('button', { name: /add brand/i });
    await user.click(addButton);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Add Brand')).toBeInTheDocument();
    expect(screen.getByLabelText(/brand name/i)).toBeInTheDocument();
  });

  it('should render edit and delete buttons for each brand', () => {
    store = createMockStore({ brands: mockBrands, loading: false });

    render(
      <Provider store={store}>
        <Brands />
      </Provider>
    );

    // Check for edit buttons
    const editButtons = screen.getAllByLabelText(/edit/i);
    expect(editButtons).toHaveLength(mockBrands.length);

    // Check for delete buttons
    const deleteButtons = screen.getAllByLabelText(/delete/i);
    expect(deleteButtons).toHaveLength(mockBrands.length);
  });

  it('should open edit form with brand data when edit is clicked', async () => {
    const user = userEvent.setup();
    store = createMockStore({ brands: mockBrands, loading: false });

    render(
      <Provider store={store}>
        <Brands />
      </Provider>
    );

    const editButtons = screen.getAllByLabelText(/edit nike/i);
    await user.click(editButtons[0]);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Edit Brand')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Nike')).toBeInTheDocument();
  });

  it('should open delete confirmation modal when delete is clicked', async () => {
    const user = userEvent.setup();
    store = createMockStore({ brands: mockBrands, loading: false });

    render(
      <Provider store={store}>
        <Brands />
      </Provider>
    );

    const deleteButtons = screen.getAllByLabelText(/delete puma/i);
    await user.click(deleteButtons[0]);

    expect(screen.getByTestId('confirmation-modal')).toBeInTheDocument();
    expect(screen.getByText('Delete Brand')).toBeInTheDocument();
  });

  it('should show error when trying to delete brand with products', async () => {
    const user = userEvent.setup();
    store = createMockStore({ brands: mockBrands, loading: false });

    render(
      <Provider store={store}>
        <Brands />
      </Provider>
    );

    // Try to delete Nike which has 25 products
    const deleteButtons = screen.getAllByLabelText(/delete nike/i);
    await user.click(deleteButtons[0]);

    expect(screen.getByTestId('confirmation-modal')).toBeInTheDocument();
    
    const confirmButton = screen.getByRole('button', { name: /confirm/i });
    await user.click(confirmButton);

    await waitFor(() => {
      expect(toast.showToast.error).toHaveBeenCalledWith(
        expect.stringContaining('Cannot delete brand with 25 associated products')
      );
    });
  });

  it('should validate brand name is required', async () => {
    const user = userEvent.setup();
    store = createMockStore({ brands: mockBrands, loading: false });

    render(
      <Provider store={store}>
        <Brands />
      </Provider>
    );

    const addButton = screen.getByRole('button', { name: /add brand/i });
    await user.click(addButton);

    const submitButton = screen.getByRole('button', { name: /create/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(toast.showToast.error).toHaveBeenCalledWith('Brand name is required');
    });
  });

  it('should close form modal when cancel is clicked', async () => {
    const user = userEvent.setup();
    store = createMockStore({ brands: mockBrands, loading: false });

    render(
      <Provider store={store}>
        <Brands />
      </Provider>
    );

    const addButton = screen.getByRole('button', { name: /add brand/i });
    await user.click(addButton);

    expect(screen.getByRole('dialog')).toBeInTheDocument();

    const cancelButton = screen.getByRole('button', { name: /cancel/i });
    await user.click(cancelButton);

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('should display empty message when no brands', () => {
    store = createMockStore({ brands: [], loading: false });

    render(
      <Provider store={store}>
        <Brands />
      </Provider>
    );

    expect(screen.getByText('No brands found')).toBeInTheDocument();
  });

  it('should show product count as 0 when productCount is missing', () => {
    const brandsWithoutCount = [
      {
        id: 1,
        name: 'Test Brand',
        logo: null
      }
    ];

    store = createMockStore({ brands: brandsWithoutCount, loading: false });

    render(
      <Provider store={store}>
        <Brands />
      </Provider>
    );

    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('should not show loading spinner when brands are loaded', () => {
    store = createMockStore({ brands: mockBrands, loading: true });

    render(
      <Provider store={store}>
        <Brands />
      </Provider>
    );

    // Should not show loading spinner when brands already exist
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it('should handle logo file upload', async () => {
    const user = userEvent.setup();
    store = createMockStore({ brands: mockBrands, loading: false });

    render(
      <Provider store={store}>
        <Brands />
      </Provider>
    );

    const addButton = screen.getByRole('button', { name: /add brand/i });
    await user.click(addButton);

    const file = new File(['logo'], 'logo.png', { type: 'image/png' });
    const input = screen.getByLabelText(/upload logo/i).querySelector('input[type="file"]');
    
    await user.upload(input, file);

    // File should be uploaded (we can't easily test the preview without more complex mocking)
    expect(input.files[0]).toBe(file);
  });

  describe('Form Validation - Comprehensive', () => {
    it('should validate brand name minimum length', async () => {
      const user = userEvent.setup();
      store = createMockStore({ brands: mockBrands, loading: false });

      render(
        <Provider store={store}>
          <Brands />
        </Provider>
      );

      const addButton = screen.getByRole('button', { name: /add brand/i });
      await user.click(addButton);

      const nameInput = screen.getByLabelText(/brand name/i);
      await user.type(nameInput, 'A');

      const submitButton = screen.getByRole('button', { name: /create/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(toast.showToast.error).toHaveBeenCalled();
      });
    });

    it('should trim whitespace from brand name', async () => {
      const user = userEvent.setup();
      store = createMockStore({ brands: mockBrands, loading: false });

      render(
        <Provider store={store}>
          <Brands />
        </Provider>
      );

      const addButton = screen.getByRole('button', { name: /add brand/i });
      await user.click(addButton);

      const nameInput = screen.getByLabelText(/brand name/i);
      await user.type(nameInput, '  Test Brand  ');

      const submitButton = screen.getByRole('button', { name: /create/i });
      await user.click(submitButton);

      // Should submit with trimmed name
      await waitFor(() => {
        expect(toast.showToast.success).toHaveBeenCalled();
      });
    });

    it('should validate logo file type', async () => {
      const user = userEvent.setup();
      store = createMockStore({ brands: mockBrands, loading: false });

      render(
        <Provider store={store}>
          <Brands />
        </Provider>
      );

      const addButton = screen.getByRole('button', { name: /add brand/i });
      await user.click(addButton);

      const file = new File(['content'], 'document.pdf', { type: 'application/pdf' });
      const input = screen.getByLabelText(/upload logo/i).querySelector('input[type="file"]');
      
      await user.upload(input, file);

      const submitButton = screen.getByRole('button', { name: /create/i });
      await user.click(submitButton);

      // Should show error for invalid file type
      await waitFor(() => {
        expect(toast.showToast.error).toHaveBeenCalled();
      });
    });

    it('should allow submission without logo', async () => {
      const user = userEvent.setup();
      store = createMockStore({ brands: mockBrands, loading: false });

      render(
        <Provider store={store}>
          <Brands />
        </Provider>
      );

      const addButton = screen.getByRole('button', { name: /add brand/i });
      await user.click(addButton);

      const nameInput = screen.getByLabelText(/brand name/i);
      await user.type(nameInput, 'New Brand');

      const submitButton = screen.getByRole('button', { name: /create/i });
      await user.click(submitButton);

      // Should succeed without logo
      await waitFor(() => {
        expect(toast.showToast.success).toHaveBeenCalled();
      });
    });

    it('should disable submit button while processing', async () => {
      const user = userEvent.setup();
      store = createMockStore({ brands: mockBrands, loading: false });

      render(
        <Provider store={store}>
          <Brands />
        </Provider>
      );

      const addButton = screen.getByRole('button', { name: /add brand/i });
      await user.click(addButton);

      const nameInput = screen.getByLabelText(/brand name/i);
      await user.type(nameInput, 'New Brand');

      const submitButton = screen.getByRole('button', { name: /create/i });
      
      // Click and check if disabled
      await user.click(submitButton);
      
      // Button should be disabled during submission
      expect(submitButton).toBeDisabled();
    });

    it('should reset form after successful submission', async () => {
      const user = userEvent.setup();
      store = createMockStore({ brands: mockBrands, loading: false });

      render(
        <Provider store={store}>
          <Brands />
        </Provider>
      );

      const addButton = screen.getByRole('button', { name: /add brand/i });
      await user.click(addButton);

      const nameInput = screen.getByLabelText(/brand name/i);
      await user.type(nameInput, 'New Brand');

      const submitButton = screen.getByRole('button', { name: /create/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(toast.showToast.success).toHaveBeenCalled();
      });

      // Form should be closed
      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      });
    });

    it('should preserve form data when validation fails', async () => {
      const user = userEvent.setup();
      store = createMockStore({ brands: mockBrands, loading: false });

      render(
        <Provider store={store}>
          <Brands />
        </Provider>
      );

      const addButton = screen.getByRole('button', { name: /add brand/i });
      await user.click(addButton);

      const nameInput = screen.getByLabelText(/brand name/i);
      await user.type(nameInput, 'A');

      const submitButton = screen.getByRole('button', { name: /create/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(toast.showToast.error).toHaveBeenCalled();
      });

      // Form should still be open with data
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(nameInput).toHaveValue('A');
    });
  });
});
