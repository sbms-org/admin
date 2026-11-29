import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import userEvent from '@testing-library/user-event';
import ProductAttributes from './ProductAttributes';
import productReducer from '../../store/productSlice';

// Mock toast notifications
vi.mock('../../utils/toast', () => ({
  showToast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
    warning: vi.fn()
  }
}));

// Mock the product slice actions
vi.mock('../../store/productSlice', async () => {
  const actual = await vi.importActual('../../store/productSlice');
  return {
    ...actual,
    fetchAttributes: vi.fn(() => ({ type: 'products/fetchAttributes/pending' })),
    createAttribute: vi.fn((data) => ({
      type: 'products/createAttribute/pending',
      payload: data
    })),
    updateAttribute: vi.fn(({ id, data }) => ({
      type: 'products/updateAttribute/pending',
      payload: { id, data }
    })),
    deleteAttribute: vi.fn((id) => ({
      type: 'products/deleteAttribute/pending',
      payload: id
    }))
  };
});

describe('ProductAttributes Component', () => {
  let store;

  const mockAttributes = [
    {
      id: 1,
      name: 'Color',
      values: ['Red', 'Blue', 'Green', 'Yellow'],
      productCount: 15
    },
    {
      id: 2,
      name: 'Size',
      values: ['Small', 'Medium', 'Large', 'XL'],
      productCount: 20
    },
    {
      id: 3,
      name: 'Material',
      values: ['Cotton', 'Polyester', 'Silk'],
      productCount: 8
    }
  ];

  beforeEach(() => {
    store = configureStore({
      reducer: {
        products: productReducer
      },
      preloadedState: {
        products: {
          products: [],
          pendingProducts: [],
          brands: [],
          attributes: mockAttributes,
          selectedProduct: null,
          filters: {
            category: null,
            brand: null,
            status: null,
            featured: null
          },
          loading: false,
          error: null
        }
      }
    });
  });

  const renderComponent = () => {
    return render(
      <Provider store={store}>
        <ProductAttributes />
      </Provider>
    );
  };

  it('renders without crashing', () => {
    renderComponent();
    expect(screen.getByText('Add Attribute')).toBeInTheDocument();
  });

  it('displays attributes list with names', () => {
    renderComponent();
    
    expect(screen.getByText('Color')).toBeInTheDocument();
    expect(screen.getByText('Size')).toBeInTheDocument();
    expect(screen.getByText('Material')).toBeInTheDocument();
  });

  it('displays attribute values as chips', () => {
    renderComponent();
    
    // Check Color values
    expect(screen.getByText('Red')).toBeInTheDocument();
    expect(screen.getByText('Blue')).toBeInTheDocument();
    expect(screen.getByText('Green')).toBeInTheDocument();
    expect(screen.getByText('Yellow')).toBeInTheDocument();
    
    // Check Size values
    expect(screen.getByText('Small')).toBeInTheDocument();
    expect(screen.getByText('Medium')).toBeInTheDocument();
    expect(screen.getByText('Large')).toBeInTheDocument();
    expect(screen.getByText('XL')).toBeInTheDocument();
    
    // Check Material values
    expect(screen.getByText('Cotton')).toBeInTheDocument();
    expect(screen.getByText('Polyester')).toBeInTheDocument();
    expect(screen.getByText('Silk')).toBeInTheDocument();
  });

  it('displays product count for each attribute', () => {
    renderComponent();
    
    // Check that product counts are displayed
    const productCounts = screen.getAllByText(/^\d+$/);
    expect(productCounts.length).toBeGreaterThan(0);
  });

  it('displays "No values" when attribute has no values', () => {
    const storeWithEmptyValues = configureStore({
      reducer: {
        products: productReducer
      },
      preloadedState: {
        products: {
          products: [],
          pendingProducts: [],
          brands: [],
          attributes: [
            {
              id: 4,
              name: 'Empty Attribute',
              values: [],
              productCount: 0
            }
          ],
          selectedProduct: null,
          filters: {
            category: null,
            brand: null,
            status: null,
            featured: null
          },
          loading: false,
          error: null
        }
      }
    });

    render(
      <Provider store={storeWithEmptyValues}>
        <ProductAttributes />
      </Provider>
    );
    
    expect(screen.getByText('No values')).toBeInTheDocument();
  });

  it('displays loading spinner when loading', () => {
    const loadingStore = configureStore({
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
          loading: true,
          error: null
        }
      }
    });

    render(
      <Provider store={loadingStore}>
        <ProductAttributes />
      </Provider>
    );
    
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('displays empty message when no attributes', () => {
    const emptyStore = configureStore({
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
          error: null
        }
      }
    });

    render(
      <Provider store={emptyStore}>
        <ProductAttributes />
      </Provider>
    );
    
    expect(screen.getByText('No attributes found')).toBeInTheDocument();
  });

  it('renders Add Attribute button', () => {
    renderComponent();
    
    const addButton = screen.getByRole('button', { name: /add attribute/i });
    expect(addButton).toBeInTheDocument();
  });

  it('renders Edit and Delete buttons for each attribute', () => {
    renderComponent();
    
    // Should have edit buttons for each attribute
    const editButtons = screen.getAllByLabelText(/edit/i);
    expect(editButtons).toHaveLength(mockAttributes.length);
    
    // Should have delete buttons for each attribute
    const deleteButtons = screen.getAllByLabelText(/delete/i);
    expect(deleteButtons).toHaveLength(mockAttributes.length);
  });

  it('opens add attribute modal when Add Attribute button is clicked', async () => {
    const user = userEvent.setup();
    renderComponent();
    
    const addButton = screen.getByRole('button', { name: /add attribute/i });
    await user.click(addButton);
    
    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getAllByText('Add Attribute')[1]).toBeInTheDocument(); // Get the dialog title, not the button
    });
  });

  it('opens edit attribute modal when Edit button is clicked', async () => {
    const user = userEvent.setup();
    renderComponent();
    
    const editButtons = screen.getAllByLabelText(/edit color/i);
    await user.click(editButtons[0]);
    
    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('Edit Attribute')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Color')).toBeInTheDocument();
    });
  });

  it('opens delete confirmation modal when Delete button is clicked', async () => {
    const user = userEvent.setup();
    renderComponent();
    
    const deleteButtons = screen.getAllByLabelText(/delete color/i);
    await user.click(deleteButtons[0]);
    
    await waitFor(() => {
      expect(screen.getByText('Delete Attribute')).toBeInTheDocument();
      expect(screen.getByText(/this action cannot be undone/i)).toBeInTheDocument();
    });
  });

  it('allows adding values to attribute in form', async () => {
    const user = userEvent.setup();
    renderComponent();
    
    const addButton = screen.getByRole('button', { name: /add attribute/i });
    await user.click(addButton);
    
    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
    
    // Type attribute name
    const nameInput = screen.getByLabelText(/attribute name/i);
    await user.type(nameInput, 'Test Attribute');
    
    // Add a value
    const valueInput = screen.getByLabelText(/add value/i);
    await user.type(valueInput, 'Test Value');
    
    const addValueButton = screen.getByRole('button', { name: /^add$/i });
    await user.click(addValueButton);
    
    await waitFor(() => {
      expect(screen.getByText('Test Value')).toBeInTheDocument();
    });
  });

  it('allows removing values from attribute in form', async () => {
    const user = userEvent.setup();
    renderComponent();
    
    // Open edit modal for Color attribute
    const editButtons = screen.getAllByLabelText(/edit color/i);
    await user.click(editButtons[0]);
    
    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
    
    // Get all chips with "Red" text - one in table, one in modal
    const redChips = screen.getAllByText('Red');
    expect(redChips.length).toBeGreaterThan(1);
    
    // Find the delete button within the modal's Red chip
    const modalRedChip = redChips.find(chip => {
      const chipElement = chip.closest('.MuiChip-root');
      return chipElement && chipElement.querySelector('[data-testid="CancelIcon"]');
    });
    
    if (modalRedChip) {
      const chipElement = modalRedChip.closest('.MuiChip-root');
      const deleteButton = chipElement.querySelector('[data-testid="CancelIcon"]').closest('button');
      await user.click(deleteButton);
      
      await waitFor(() => {
        // Check that there's one less "Red" chip now
        const remainingRedChips = screen.queryAllByText('Red');
        expect(remainingRedChips.length).toBe(redChips.length - 1);
      });
    }
  });

  it('prevents deletion of attribute with associated products', async () => {
    const user = userEvent.setup();
    const { showToast } = await import('../../utils/toast');
    
    renderComponent();
    
    // Click delete on Color attribute (has 15 products)
    const deleteButtons = screen.getAllByLabelText(/delete color/i);
    await user.click(deleteButtons[0]);
    
    await waitFor(() => {
      expect(screen.getByText(/this attribute has 15 associated products/i)).toBeInTheDocument();
    });
  });

  it('displays table headers correctly', () => {
    renderComponent();
    
    expect(screen.getByText('Attribute Name')).toBeInTheDocument();
    expect(screen.getByText('Values')).toBeInTheDocument();
    expect(screen.getByText('Products')).toBeInTheDocument();
    expect(screen.getByText('Actions')).toBeInTheDocument();
  });

  describe('Form Validation - Comprehensive', () => {
    it('should validate attribute name is required', async () => {
      const user = userEvent.setup();
      const { showToast } = await import('../../utils/toast');
      
      renderComponent();
      
      const addButton = screen.getByRole('button', { name: /add attribute/i });
      await user.click(addButton);
      
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
      });
      
      const submitButton = screen.getByRole('button', { name: /create/i });
      await user.click(submitButton);
      
      await waitFor(() => {
        expect(showToast.error).toHaveBeenCalledWith('Attribute name is required');
      });
    });

    it('should validate at least one value is required', async () => {
      const user = userEvent.setup();
      const { showToast } = await import('../../utils/toast');
      
      renderComponent();
      
      const addButton = screen.getByRole('button', { name: /add attribute/i });
      await user.click(addButton);
      
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
      });
      
      const nameInput = screen.getByLabelText(/attribute name/i);
      await user.type(nameInput, 'Test Attribute');
      
      const submitButton = screen.getByRole('button', { name: /create/i });
      await user.click(submitButton);
      
      await waitFor(() => {
        expect(showToast.error).toHaveBeenCalledWith('At least one value is required');
      });
    });

    it('should validate duplicate values are not allowed', async () => {
      const user = userEvent.setup();
      const { showToast } = await import('../../utils/toast');
      
      renderComponent();
      
      const addButton = screen.getByRole('button', { name: /add attribute/i });
      await user.click(addButton);
      
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
      });
      
      const nameInput = screen.getByLabelText(/attribute name/i);
      await user.type(nameInput, 'Test Attribute');
      
      // Add first value
      const valueInput = screen.getByLabelText(/add value/i);
      await user.type(valueInput, 'Value1');
      
      const addValueButton = screen.getByRole('button', { name: /^add$/i });
      await user.click(addValueButton);
      
      await waitFor(() => {
        expect(screen.getByText('Value1')).toBeInTheDocument();
      });
      
      // Try to add duplicate value
      await user.type(valueInput, 'Value1');
      await user.click(addValueButton);
      
      await waitFor(() => {
        expect(showToast.error).toHaveBeenCalledWith('Value already exists');
      });
    });

    it('should trim whitespace from attribute name', async () => {
      const user = userEvent.setup();
      
      renderComponent();
      
      const addButton = screen.getByRole('button', { name: /add attribute/i });
      await user.click(addButton);
      
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
      });
      
      const nameInput = screen.getByLabelText(/attribute name/i);
      await user.type(nameInput, '  Test Attribute  ');
      
      const valueInput = screen.getByLabelText(/add value/i);
      await user.type(valueInput, 'Value1');
      
      const addValueButton = screen.getByRole('button', { name: /^add$/i });
      await user.click(addValueButton);
      
      const submitButton = screen.getByRole('button', { name: /create/i });
      await user.click(submitButton);
      
      // Should succeed with trimmed name
      await waitFor(() => {
        const { showToast } = require('../../utils/toast');
        expect(showToast.success).toHaveBeenCalled();
      });
    });

    it('should trim whitespace from values', async () => {
      const user = userEvent.setup();
      
      renderComponent();
      
      const addButton = screen.getByRole('button', { name: /add attribute/i });
      await user.click(addButton);
      
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
      });
      
      const nameInput = screen.getByLabelText(/attribute name/i);
      await user.type(nameInput, 'Test Attribute');
      
      const valueInput = screen.getByLabelText(/add value/i);
      await user.type(valueInput, '  Value1  ');
      
      const addValueButton = screen.getByRole('button', { name: /^add$/i });
      await user.click(addValueButton);
      
      await waitFor(() => {
        expect(screen.getByText('Value1')).toBeInTheDocument();
      });
    });

    it('should not allow empty values', async () => {
      const user = userEvent.setup();
      const { showToast } = await import('../../utils/toast');
      
      renderComponent();
      
      const addButton = screen.getByRole('button', { name: /add attribute/i });
      await user.click(addButton);
      
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
      });
      
      const addValueButton = screen.getByRole('button', { name: /^add$/i });
      await user.click(addValueButton);
      
      await waitFor(() => {
        expect(showToast.error).toHaveBeenCalledWith('Value cannot be empty');
      });
    });

    it('should disable submit button while processing', async () => {
      const user = userEvent.setup();
      
      renderComponent();
      
      const addButton = screen.getByRole('button', { name: /add attribute/i });
      await user.click(addButton);
      
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
      });
      
      const nameInput = screen.getByLabelText(/attribute name/i);
      await user.type(nameInput, 'Test Attribute');
      
      const valueInput = screen.getByLabelText(/add value/i);
      await user.type(valueInput, 'Value1');
      
      const addValueButton = screen.getByRole('button', { name: /^add$/i });
      await user.click(addValueButton);
      
      const submitButton = screen.getByRole('button', { name: /create/i });
      await user.click(submitButton);
      
      // Button should be disabled during submission
      expect(submitButton).toBeDisabled();
    });

    it('should reset form after successful submission', async () => {
      const user = userEvent.setup();
      
      renderComponent();
      
      const addButton = screen.getByRole('button', { name: /add attribute/i });
      await user.click(addButton);
      
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
      });
      
      const nameInput = screen.getByLabelText(/attribute name/i);
      await user.type(nameInput, 'Test Attribute');
      
      const valueInput = screen.getByLabelText(/add value/i);
      await user.type(valueInput, 'Value1');
      
      const addValueButton = screen.getByRole('button', { name: /^add$/i });
      await user.click(addValueButton);
      
      const submitButton = screen.getByRole('button', { name: /create/i });
      await user.click(submitButton);
      
      await waitFor(() => {
        const { showToast } = require('../../utils/toast');
        expect(showToast.success).toHaveBeenCalled();
      });
      
      // Form should be closed
      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      });
    });

    it('should preserve form data when validation fails', async () => {
      const user = userEvent.setup();
      
      renderComponent();
      
      const addButton = screen.getByRole('button', { name: /add attribute/i });
      await user.click(addButton);
      
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
      });
      
      const nameInput = screen.getByLabelText(/attribute name/i);
      await user.type(nameInput, 'Test Attribute');
      
      const submitButton = screen.getByRole('button', { name: /create/i });
      await user.click(submitButton);
      
      await waitFor(() => {
        const { showToast } = require('../../utils/toast');
        expect(showToast.error).toHaveBeenCalled();
      });
      
      // Form should still be open with data
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(nameInput).toHaveValue('Test Attribute');
    });

    it('should allow editing existing attribute values', async () => {
      const user = userEvent.setup();
      
      renderComponent();
      
      // Open edit modal for Color attribute
      const editButtons = screen.getAllByLabelText(/edit color/i);
      await user.click(editButtons[0]);
      
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
        expect(screen.getByDisplayValue('Color')).toBeInTheDocument();
      });
      
      // Add new value
      const valueInput = screen.getByLabelText(/add value/i);
      await user.type(valueInput, 'Purple');
      
      const addValueButton = screen.getByRole('button', { name: /^add$/i });
      await user.click(addValueButton);
      
      await waitFor(() => {
        const purpleChips = screen.getAllByText('Purple');
        expect(purpleChips.length).toBeGreaterThan(0);
      });
      
      const submitButton = screen.getByRole('button', { name: /update/i });
      await user.click(submitButton);
      
      await waitFor(() => {
        const { showToast } = require('../../utils/toast');
        expect(showToast.success).toHaveBeenCalled();
      });
    });
  });
});
