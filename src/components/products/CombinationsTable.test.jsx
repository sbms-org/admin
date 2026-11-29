import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import CombinationsTable from './CombinationsTable';
import * as toastUtils from '../../utils/toast';

// Mock toast utilities
vi.mock('../../utils/toast', () => ({
  showToast: {
    error: vi.fn(),
    success: vi.fn(),
    info: vi.fn()
  }
}));

describe('CombinationsTable', () => {
  const mockCombinations = [
    {
      id: 1,
      sku: 'PROD-001-S-RED',
      price: 29.99,
      stock_quantity: 10,
      image_url: '/images/variant1.jpg',
      is_active: true,
      variant_values: [
        { value_name: 'Small' },
        { value_name: 'Red' }
      ]
    },
    {
      id: 2,
      sku: 'PROD-001-M-BLUE',
      price: 34.99,
      stock_quantity: 3,
      image_url: null,
      is_active: true,
      variant_values: [
        { value_name: 'Medium' },
        { value_name: 'Blue' }
      ]
    },
    {
      id: 3,
      sku: 'PROD-001-L-GREEN',
      price: 39.99,
      stock_quantity: 0,
      image_url: '/images/variant3.jpg',
      is_active: false,
      variant_values: [
        { value_name: 'Large' },
        { value_name: 'Green' }
      ]
    }
  ];

  const defaultProps = {
    combinations: mockCombinations,
    onUpdate: vi.fn(),
    onDelete: vi.fn(),
    onImageUpload: vi.fn(),
    onBulkActivate: vi.fn(),
    onBulkDeactivate: vi.fn()
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render table with combinations', () => {
      render(<CombinationsTable {...defaultProps} />);

      expect(screen.getByText('Small / Red')).toBeInTheDocument();
      expect(screen.getByText('Medium / Blue')).toBeInTheDocument();
      expect(screen.getByText('Large / Green')).toBeInTheDocument();
    });

    it('should render empty state when no combinations', () => {
      render(<CombinationsTable {...defaultProps} combinations={[]} />);

      expect(screen.getByText('No variant combinations generated yet')).toBeInTheDocument();
    });

    it('should render all table columns', () => {
      render(<CombinationsTable {...defaultProps} />);

      expect(screen.getByText('Variant')).toBeInTheDocument();
      expect(screen.getByText('SKU')).toBeInTheDocument();
      expect(screen.getByText('Price')).toBeInTheDocument();
      expect(screen.getByText('Stock')).toBeInTheDocument();
      expect(screen.getByText('Image')).toBeInTheDocument();
      expect(screen.getByText('Status')).toBeInTheDocument();
      expect(screen.getByText('Actions')).toBeInTheDocument();
    });

    it('should display variant description correctly', () => {
      render(<CombinationsTable {...defaultProps} />);

      expect(screen.getByText('Small / Red')).toBeInTheDocument();
      expect(screen.getByText('Medium / Blue')).toBeInTheDocument();
    });

    it('should display SKU values', () => {
      render(<CombinationsTable {...defaultProps} />);

      expect(screen.getByText('PROD-001-S-RED')).toBeInTheDocument();
      expect(screen.getByText('PROD-001-M-BLUE')).toBeInTheDocument();
    });

    it('should display formatted prices', () => {
      render(<CombinationsTable {...defaultProps} />);

      expect(screen.getByText('ETB 29.99')).toBeInTheDocument();
      expect(screen.getByText('ETB 34.99')).toBeInTheDocument();
    });

    it('should display stock quantities', () => {
      render(<CombinationsTable {...defaultProps} />);

      expect(screen.getByText('10')).toBeInTheDocument();
      expect(screen.getByText('3')).toBeInTheDocument();
      expect(screen.getByText('0')).toBeInTheDocument();
    });

    it('should display active/inactive status chips', () => {
      render(<CombinationsTable {...defaultProps} />);

      const activeChips = screen.getAllByText('Active');
      const inactiveChips = screen.getAllByText('Inactive');

      expect(activeChips).toHaveLength(2);
      expect(inactiveChips).toHaveLength(1);
    });
  });

  describe('Low Stock Warning', () => {
    it('should display warning icon for low stock (stock <= 5)', () => {
      render(<CombinationsTable {...defaultProps} />);

      // Combination with stock_quantity = 3 should have warning
      const warningIcons = screen.getAllByLabelText(/Low stock warning/i);
      expect(warningIcons).toHaveLength(1);
    });

    it('should not display warning for adequate stock', () => {
      const combinations = [
        {
          id: 1,
          sku: 'TEST-SKU',
          price: 10,
          stock_quantity: 10,
          is_active: true,
          variant_values: [{ value_name: 'Test' }]
        }
      ];

      render(<CombinationsTable {...defaultProps} combinations={combinations} />);

      expect(screen.queryByTitle('Low stock warning')).not.toBeInTheDocument();
    });

    it('should not display warning for zero stock', () => {
      const combinations = [
        {
          id: 1,
          sku: 'TEST-SKU',
          price: 10,
          stock_quantity: 0,
          is_active: true,
          variant_values: [{ value_name: 'Test' }]
        }
      ];

      render(<CombinationsTable {...defaultProps} combinations={combinations} />);

      expect(screen.queryByTitle('Low stock warning')).not.toBeInTheDocument();
    });
  });

  describe('Image Display', () => {
    it('should display image thumbnail when image_url exists', () => {
      render(<CombinationsTable {...defaultProps} />);

      const images = screen.getAllByRole('img', { name: /Variant/i });
      expect(images).toHaveLength(2); // Two combinations have images
      expect(images[0]).toHaveAttribute('src', '/images/variant1.jpg');
    });

    it('should display placeholder icon when no image', () => {
      render(<CombinationsTable {...defaultProps} />);

      // Check for image icon placeholders
      const uploadButtons = screen.getAllByLabelText('upload image');
      expect(uploadButtons).toHaveLength(3);
    });
  });

  describe('Selection', () => {
    it('should select individual combination', async () => {
      const user = userEvent.setup();
      render(<CombinationsTable {...defaultProps} />);

      const checkboxes = screen.getAllByRole('checkbox');
      await user.click(checkboxes[1]); // First data row checkbox

      expect(checkboxes[1]).toBeChecked();
    });

    it('should select all combinations', async () => {
      const user = userEvent.setup();
      render(<CombinationsTable {...defaultProps} />);

      const selectAllCheckbox = screen.getByLabelText('select all combinations');
      await user.click(selectAllCheckbox);

      // Check only the selection checkboxes, not the toggle switches
      const selectionCheckboxes = screen.getAllByLabelText(/select combination/i);
      selectionCheckboxes.forEach(checkbox => {
        expect(checkbox).toBeChecked();
      });
    });

    it('should deselect all when clicking select all again', async () => {
      const user = userEvent.setup();
      render(<CombinationsTable {...defaultProps} />);

      const selectAllCheckbox = screen.getByLabelText('select all combinations');
      await user.click(selectAllCheckbox);
      await user.click(selectAllCheckbox);

      // Check only the selection checkboxes, not the toggle switches
      const selectionCheckboxes = screen.getAllByLabelText(/select combination/i);
      selectionCheckboxes.forEach(checkbox => {
        expect(checkbox).not.toBeChecked();
      });
    });

    it('should show bulk actions toolbar when items selected', async () => {
      const user = userEvent.setup();
      render(<CombinationsTable {...defaultProps} />);

      const checkboxes = screen.getAllByRole('checkbox');
      await user.click(checkboxes[1]);

      expect(screen.getByText('1 selected')).toBeInTheDocument();
      expect(screen.getByText('Activate')).toBeInTheDocument();
      expect(screen.getByText('Deactivate')).toBeInTheDocument();
    });
  });

  describe('Bulk Actions', () => {
    it('should call onBulkActivate with selected IDs', async () => {
      const user = userEvent.setup();
      render(<CombinationsTable {...defaultProps} />);

      const checkboxes = screen.getAllByLabelText(/select combination/i);
      await user.click(checkboxes[0]); // Select first combination
      await user.click(checkboxes[1]); // Select second combination

      const activateButton = screen.getByText('Activate');
      await user.click(activateButton);

      expect(defaultProps.onBulkActivate).toHaveBeenCalledWith([1, 2]);
    });

    it('should call onBulkDeactivate with selected IDs', async () => {
      const user = userEvent.setup();
      render(<CombinationsTable {...defaultProps} />);

      const checkboxes = screen.getAllByRole('checkbox');
      await user.click(checkboxes[1]);

      const deactivateButton = screen.getByText('Deactivate');
      await user.click(deactivateButton);

      expect(defaultProps.onBulkDeactivate).toHaveBeenCalledWith([1]);
    });

    it('should clear selection after bulk action', async () => {
      const user = userEvent.setup();
      render(<CombinationsTable {...defaultProps} />);

      const checkboxes = screen.getAllByRole('checkbox');
      await user.click(checkboxes[1]);

      const activateButton = screen.getByText('Activate');
      await user.click(activateButton);

      expect(screen.queryByText('1 selected')).not.toBeInTheDocument();
    });
  });

  describe('Inline Editing - SKU', () => {
    it('should enable SKU editing on click', async () => {
      const user = userEvent.setup();
      render(<CombinationsTable {...defaultProps} />);

      const skuCell = screen.getByText('PROD-001-S-RED');
      await user.click(skuCell);

      const input = screen.getByDisplayValue('PROD-001-S-RED');
      expect(input).toBeInTheDocument();
    });

    it('should update SKU on blur', async () => {
      const user = userEvent.setup();
      render(<CombinationsTable {...defaultProps} />);

      const skuCell = screen.getByText('PROD-001-S-RED');
      await user.click(skuCell);

      const input = screen.getByDisplayValue('PROD-001-S-RED');
      await user.clear(input);
      await user.type(input, 'NEW-SKU-123');
      fireEvent.blur(input);

      await waitFor(() => {
        expect(defaultProps.onUpdate).toHaveBeenCalledWith(1, { sku: 'NEW-SKU-123' });
      });
    });

    it('should update SKU on Enter key', async () => {
      const user = userEvent.setup();
      render(<CombinationsTable {...defaultProps} />);

      const skuCell = screen.getByText('PROD-001-S-RED');
      await user.click(skuCell);

      const input = screen.getByDisplayValue('PROD-001-S-RED');
      await user.clear(input);
      await user.type(input, 'NEW-SKU-456{Enter}');

      await waitFor(() => {
        expect(defaultProps.onUpdate).toHaveBeenCalledWith(1, { sku: 'NEW-SKU-456' });
      });
    });

    it('should cancel editing on Escape key', async () => {
      const user = userEvent.setup();
      render(<CombinationsTable {...defaultProps} />);

      const skuCell = screen.getByText('PROD-001-S-RED');
      await user.click(skuCell);

      const input = screen.getByDisplayValue('PROD-001-S-RED');
      await user.clear(input);
      await user.type(input, 'TEMP-SKU{Escape}');

      expect(defaultProps.onUpdate).not.toHaveBeenCalled();
      expect(screen.getByText('PROD-001-S-RED')).toBeInTheDocument();
    });

    it('should validate SKU - empty', async () => {
      const user = userEvent.setup();
      render(<CombinationsTable {...defaultProps} />);

      const skuCell = screen.getByText('PROD-001-S-RED');
      await user.click(skuCell);

      const input = screen.getByDisplayValue('PROD-001-S-RED');
      await user.clear(input);
      fireEvent.blur(input);

      await waitFor(() => {
        expect(toastUtils.showToast.error).toHaveBeenCalledWith('SKU is required');
      });
      expect(defaultProps.onUpdate).not.toHaveBeenCalled();
    });

    it('should validate SKU - too long', async () => {
      const user = userEvent.setup();
      render(<CombinationsTable {...defaultProps} />);

      const skuCell = screen.getByText('PROD-001-S-RED');
      await user.click(skuCell);

      const input = screen.getByDisplayValue('PROD-001-S-RED');
      await user.clear(input);
      await user.type(input, 'A'.repeat(101));
      fireEvent.blur(input);

      await waitFor(() => {
        expect(toastUtils.showToast.error).toHaveBeenCalledWith('SKU must be 100 characters or less');
      });
      expect(defaultProps.onUpdate).not.toHaveBeenCalled();
    });

    it('should validate SKU - invalid characters', async () => {
      const user = userEvent.setup();
      render(<CombinationsTable {...defaultProps} />);

      const skuCell = screen.getByText('PROD-001-S-RED');
      await user.click(skuCell);

      const input = screen.getByDisplayValue('PROD-001-S-RED');
      await user.clear(input);
      await user.type(input, 'INVALID@SKU#123');
      fireEvent.blur(input);

      await waitFor(() => {
        expect(toastUtils.showToast.error).toHaveBeenCalledWith(
          'SKU must contain only alphanumeric characters and hyphens'
        );
      });
      expect(defaultProps.onUpdate).not.toHaveBeenCalled();
    });
  });

  describe('Inline Editing - Price', () => {
    it('should enable price editing on click', async () => {
      const user = userEvent.setup();
      render(<CombinationsTable {...defaultProps} />);

      const priceCell = screen.getByText('ETB 29.99');
      await user.click(priceCell);

      const input = screen.getByDisplayValue('29.99');
      expect(input).toBeInTheDocument();
    });

    it('should update price on blur', async () => {
      const user = userEvent.setup();
      render(<CombinationsTable {...defaultProps} />);

      const priceCell = screen.getByText('ETB 29.99');
      await user.click(priceCell);

      const input = screen.getByDisplayValue('29.99');
      await user.clear(input);
      await user.type(input, '49.99');
      fireEvent.blur(input);

      await waitFor(() => {
        expect(defaultProps.onUpdate).toHaveBeenCalledWith(1, { price: '49.99' });
      });
    });

    it('should validate price - not a number', async () => {
      const user = userEvent.setup();
      render(<CombinationsTable {...defaultProps} />);

      const priceCell = screen.getByText('ETB 29.99');
      await user.click(priceCell);

      const input = screen.getByDisplayValue('29.99');
      await user.clear(input);
      await user.type(input, 'abc');
      fireEvent.blur(input);

      await waitFor(() => {
        expect(toastUtils.showToast.error).toHaveBeenCalledWith('Price must be a valid number');
      });
      expect(defaultProps.onUpdate).not.toHaveBeenCalled();
    });

    it('should validate price - negative', async () => {
      const user = userEvent.setup();
      render(<CombinationsTable {...defaultProps} />);

      const priceCell = screen.getByText('ETB 29.99');
      await user.click(priceCell);

      const input = screen.getByDisplayValue('29.99');
      await user.clear(input);
      await user.type(input, '-10');
      fireEvent.blur(input);

      await waitFor(() => {
        expect(toastUtils.showToast.error).toHaveBeenCalledWith('Price must be positive');
      });
      expect(defaultProps.onUpdate).not.toHaveBeenCalled();
    });

    it('should validate price - too many decimals', async () => {
      const user = userEvent.setup();
      render(<CombinationsTable {...defaultProps} />);

      const priceCell = screen.getByText('ETB 29.99');
      await user.click(priceCell);

      const input = screen.getByDisplayValue('29.99');
      await user.clear(input);
      await user.type(input, '29.999');
      fireEvent.blur(input);

      await waitFor(() => {
        expect(toastUtils.showToast.error).toHaveBeenCalledWith(
          'Price must have at most 2 decimal places'
        );
      });
      expect(defaultProps.onUpdate).not.toHaveBeenCalled();
    });
  });

  describe('Inline Editing - Stock', () => {
    it('should enable stock editing on click', async () => {
      const user = userEvent.setup();
      render(<CombinationsTable {...defaultProps} />);

      const stockCell = screen.getByText('10');
      await user.click(stockCell);

      const input = screen.getByDisplayValue('10');
      expect(input).toBeInTheDocument();
    });

    it('should update stock on blur', async () => {
      const user = userEvent.setup();
      render(<CombinationsTable {...defaultProps} />);

      const stockCell = screen.getByText('10');
      await user.click(stockCell);

      const input = screen.getByDisplayValue('10');
      await user.clear(input);
      await user.type(input, '25');
      fireEvent.blur(input);

      await waitFor(() => {
        expect(defaultProps.onUpdate).toHaveBeenCalledWith(1, { stock_quantity: '25' });
      });
    });

    it('should validate stock - not a number', async () => {
      const user = userEvent.setup();
      render(<CombinationsTable {...defaultProps} />);

      const stockCell = screen.getByText('10');
      await user.click(stockCell);

      const input = screen.getByDisplayValue('10');
      await user.clear(input);
      await user.type(input, 'abc');
      fireEvent.blur(input);

      await waitFor(() => {
        expect(toastUtils.showToast.error).toHaveBeenCalledWith('Stock must be a valid number');
      });
      expect(defaultProps.onUpdate).not.toHaveBeenCalled();
    });

    it('should validate stock - negative', async () => {
      const user = userEvent.setup();
      render(<CombinationsTable {...defaultProps} />);

      const stockCell = screen.getByText('10');
      await user.click(stockCell);

      const input = screen.getByDisplayValue('10');
      await user.clear(input);
      await user.type(input, '-5');
      fireEvent.blur(input);

      await waitFor(() => {
        expect(toastUtils.showToast.error).toHaveBeenCalledWith('Stock must be non-negative');
      });
      expect(defaultProps.onUpdate).not.toHaveBeenCalled();
    });

    it('should validate stock - not an integer', async () => {
      const user = userEvent.setup();
      render(<CombinationsTable {...defaultProps} />);

      const stockCell = screen.getByText('10');
      await user.click(stockCell);

      const input = screen.getByDisplayValue('10');
      await user.clear(input);
      await user.type(input, '10.5');
      fireEvent.blur(input);

      await waitFor(() => {
        expect(toastUtils.showToast.error).toHaveBeenCalledWith('Stock must be an integer');
      });
      expect(defaultProps.onUpdate).not.toHaveBeenCalled();
    });
  });

  describe('Active/Inactive Toggle', () => {
    it('should toggle active status', async () => {
      const user = userEvent.setup();
      render(<CombinationsTable {...defaultProps} />);

      const switches = screen.getAllByRole('checkbox', { name: /toggle active status/i });
      await user.click(switches[0]);

      expect(defaultProps.onUpdate).toHaveBeenCalledWith(1, { is_active: false });
    });

    it('should toggle inactive to active', async () => {
      const user = userEvent.setup();
      render(<CombinationsTable {...defaultProps} />);

      const switches = screen.getAllByRole('checkbox', { name: /toggle active status/i });
      await user.click(switches[2]); // Third combination is inactive

      expect(defaultProps.onUpdate).toHaveBeenCalledWith(3, { is_active: true });
    });
  });

  describe('Image Upload', () => {
    it('should trigger file input on upload button click', async () => {
      const user = userEvent.setup();
      render(<CombinationsTable {...defaultProps} />);

      const uploadButtons = screen.getAllByLabelText('upload image');
      
      // Mock document.createElement to capture file input
      const createElementSpy = vi.spyOn(document, 'createElement');
      
      await user.click(uploadButtons[0]);

      expect(createElementSpy).toHaveBeenCalledWith('input');
    });
  });

  describe('Delete Action', () => {
    it('should show confirmation modal on delete click', async () => {
      const user = userEvent.setup();
      render(<CombinationsTable {...defaultProps} />);

      const deleteButtons = screen.getAllByLabelText('delete combination');
      await user.click(deleteButtons[0]);

      expect(screen.getByText('Delete Variant Combination')).toBeInTheDocument();
      expect(screen.getByText(/Are you sure you want to delete/)).toBeInTheDocument();
    });

    it('should call onDelete when confirmed', async () => {
      const user = userEvent.setup();
      render(<CombinationsTable {...defaultProps} />);

      const deleteButtons = screen.getAllByLabelText('delete combination');
      await user.click(deleteButtons[0]);

      const confirmButton = screen.getByText('Delete');
      await user.click(confirmButton);

      expect(defaultProps.onDelete).toHaveBeenCalledWith(1);
    });

    it('should not call onDelete when cancelled', async () => {
      const user = userEvent.setup();
      render(<CombinationsTable {...defaultProps} />);

      const deleteButtons = screen.getAllByLabelText('delete combination');
      await user.click(deleteButtons[0]);

      const cancelButton = screen.getByText('Cancel');
      await user.click(cancelButton);

      expect(defaultProps.onDelete).not.toHaveBeenCalled();
    });
  });

  describe('Edge Cases', () => {
    it('should handle combinations with missing variant_values', () => {
      const combinations = [
        {
          id: 1,
          sku: 'TEST-SKU',
          price: 10,
          stock_quantity: 5,
          is_active: true,
          variant_values: null
        }
      ];

      render(<CombinationsTable {...defaultProps} combinations={combinations} />);

      expect(screen.getByText('N/A')).toBeInTheDocument();
    });

    it('should handle combinations with empty variant_values array', () => {
      const combinations = [
        {
          id: 1,
          sku: 'TEST-SKU',
          price: 10,
          stock_quantity: 5,
          is_active: true,
          variant_values: []
        }
      ];

      render(<CombinationsTable {...defaultProps} combinations={combinations} />);

      expect(screen.getByText('N/A')).toBeInTheDocument();
    });

    it('should handle price as string', () => {
      const combinations = [
        {
          id: 1,
          sku: 'TEST-SKU',
          price: '29.99',
          stock_quantity: 5,
          is_active: true,
          variant_values: [{ value_name: 'Test' }]
        }
      ];

      render(<CombinationsTable {...defaultProps} combinations={combinations} />);

      expect(screen.getByText('ETB 29.99')).toBeInTheDocument();
    });

    it('should handle variant_values with valueName instead of value_name', () => {
      const combinations = [
        {
          id: 1,
          sku: 'TEST-SKU',
          price: 10,
          stock_quantity: 5,
          is_active: true,
          variant_values: [{ valueName: 'Test' }]
        }
      ];

      render(<CombinationsTable {...defaultProps} combinations={combinations} />);

      expect(screen.getByText('Test')).toBeInTheDocument();
    });
  });
});
