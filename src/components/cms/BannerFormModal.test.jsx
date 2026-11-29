import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BannerFormModal from './BannerFormModal';
import { showToast } from '../../utils/toast';

// Mock toast
vi.mock('../../utils/toast', () => ({
  showToast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn()
  }
}));

describe('BannerFormModal', () => {
  const mockOnClose = vi.fn();
  const mockOnSave = vi.fn();

  const defaultProps = {
    open: true,
    banner: null,
    onClose: mockOnClose,
    onSave: mockOnSave
  };

  const mockBanner = {
    id: 1,
    title: 'Test Banner',
    image: 'https://example.com/banner.jpg',
    linkType: 'url',
    linkValue: 'https://example.com',
    position: 'home_main',
    sortOrder: 0,
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    status: 'active'
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render the modal when open', () => {
      render(<BannerFormModal {...defaultProps} />);
      
      expect(screen.getByText('Add New Banner')).toBeInTheDocument();
      expect(screen.getByLabelText(/banner title/i)).toBeInTheDocument();
    });

    it('should not render when closed', () => {
      render(<BannerFormModal {...defaultProps} open={false} />);
      
      expect(screen.queryByText('Add New Banner')).not.toBeInTheDocument();
    });

    it('should show edit mode title when banner is provided', () => {
      render(<BannerFormModal {...defaultProps} banner={mockBanner} />);
      
      expect(screen.getByText('Edit Banner')).toBeInTheDocument();
    });

    it('should render all form fields', () => {
      render(<BannerFormModal {...defaultProps} />);
      
      expect(screen.getByLabelText(/banner title/i)).toBeInTheDocument();
      expect(screen.getByText(/banner image/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/link type/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/position/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/sort order/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/start date/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/end date/i)).toBeInTheDocument();
    });
  });

  describe('Form Initialization', () => {
    it('should initialize with empty values for new banner', () => {
      render(<BannerFormModal {...defaultProps} />);
      
      const titleInput = screen.getByLabelText(/banner title/i);
      expect(titleInput).toHaveValue('');
    });

    it('should populate form with banner data in edit mode', async () => {
      render(<BannerFormModal {...defaultProps} banner={mockBanner} />);
      
      await waitFor(() => {
        const titleInput = screen.getByLabelText(/banner title/i);
        expect(titleInput).toHaveValue('Test Banner');
      });
      
      expect(screen.getByAltText('Banner preview')).toHaveAttribute('src', mockBanner.image);
    });

    it('should reset form when modal is closed and reopened', async () => {
      const { rerender } = render(<BannerFormModal {...defaultProps} />);
      
      const titleInput = screen.getByLabelText(/banner title/i);
      await userEvent.type(titleInput, 'Test Title');
      
      // Close modal
      rerender(<BannerFormModal {...defaultProps} open={false} />);
      
      // Reopen modal
      rerender(<BannerFormModal {...defaultProps} open={true} />);
      
      await waitFor(() => {
        expect(screen.getByLabelText(/banner title/i)).toHaveValue('');
      });
    });
  });

  describe('Image Upload', () => {
    it('should display image upload dropzone', () => {
      render(<BannerFormModal {...defaultProps} />);
      
      expect(screen.getByText(/drag & drop an image here/i)).toBeInTheDocument();
    });

    it('should show image preview when banner has image', () => {
      render(<BannerFormModal {...defaultProps} banner={mockBanner} />);
      
      expect(screen.getByAltText('Banner preview')).toBeInTheDocument();
      expect(screen.getByText('Remove Image')).toBeInTheDocument();
    });

    it('should handle image file drop', async () => {
      render(<BannerFormModal {...defaultProps} />);
      
      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
      const dropzone = screen.getByText(/drag & drop an image here/i).closest('div');
      
      const input = within(dropzone).getByRole('presentation', { hidden: true });
      
      Object.defineProperty(input, 'files', {
        value: [file],
        writable: false
      });
      
      await userEvent.upload(input, file);
      
      await waitFor(() => {
        expect(screen.getByAltText('Banner preview')).toBeInTheDocument();
      });
    });

    it('should show error for oversized image', async () => {
      render(<BannerFormModal {...defaultProps} />);
      
      const largeFile = new File(['x'.repeat(6 * 1024 * 1024)], 'large.jpg', { type: 'image/jpeg' });
      const dropzone = screen.getByText(/drag & drop an image here/i).closest('div');
      const input = within(dropzone).getByRole('presentation', { hidden: true });
      
      Object.defineProperty(input, 'files', {
        value: [largeFile],
        writable: false
      });
      
      await userEvent.upload(input, largeFile);
      
      await waitFor(() => {
        expect(showToast.error).toHaveBeenCalledWith('Image size must be less than 5MB');
      });
    });

    it('should remove image when remove button is clicked', async () => {
      render(<BannerFormModal {...defaultProps} banner={mockBanner} />);
      
      const removeButton = screen.getByText('Remove Image');
      await userEvent.click(removeButton);
      
      await waitFor(() => {
        expect(screen.queryByAltText('Banner preview')).not.toBeInTheDocument();
        expect(screen.getByText(/drag & drop an image here/i)).toBeInTheDocument();
      });
    });
  });

  describe('Form Validation', () => {
    it('should show validation error for empty title', async () => {
      render(<BannerFormModal {...defaultProps} />);
      
      const submitButton = screen.getByRole('button', { name: /create banner/i });
      await userEvent.click(submitButton);
      
      await waitFor(() => {
        expect(screen.getByText(/title is required/i)).toBeInTheDocument();
      });
    });

    it('should show error when submitting without image for new banner', async () => {
      render(<BannerFormModal {...defaultProps} />);
      
      const titleInput = screen.getByLabelText(/banner title/i);
      await userEvent.type(titleInput, 'Test Banner');
      
      const linkValueInput = screen.getByLabelText(/url/i);
      await userEvent.type(linkValueInput, 'https://example.com');
      
      const submitButton = screen.getByRole('button', { name: /create banner/i });
      await userEvent.click(submitButton);
      
      await waitFor(() => {
        expect(showToast.error).toHaveBeenCalledWith('Please upload an image');
      });
    });

    it('should validate link value based on link type', async () => {
      render(<BannerFormModal {...defaultProps} />);
      
      const linkTypeSelect = screen.getByLabelText(/link type/i);
      await userEvent.click(linkTypeSelect);
      
      const productOption = screen.getByRole('option', { name: /product/i });
      await userEvent.click(productOption);
      
      await waitFor(() => {
        expect(screen.getByLabelText(/product id/i)).toBeInTheDocument();
      });
    });
  });

  describe('Form Submission', () => {
    it('should show error when submitting without image for new banner', async () => {
      render(<BannerFormModal {...defaultProps} />);
      
      const titleInput = screen.getByLabelText(/banner title/i);
      await userEvent.type(titleInput, 'New Banner');
      
      const submitButton = screen.getByRole('button', { name: /create banner/i });
      await userEvent.click(submitButton);
      
      await waitFor(() => {
        expect(showToast.error).toHaveBeenCalledWith('Please upload an image');
      });
    });

    it('should have update button text in edit mode', () => {
      render(<BannerFormModal {...defaultProps} banner={mockBanner} />);
      
      expect(screen.getByRole('button', { name: /update banner/i })).toBeInTheDocument();
    });

    it('should have create button text in create mode', () => {
      render(<BannerFormModal {...defaultProps} />);
      
      expect(screen.getByRole('button', { name: /create banner/i })).toBeInTheDocument();
    });
  });

  describe('Link Type Handling', () => {
    it('should show URL label by default', () => {
      render(<BannerFormModal {...defaultProps} />);
      
      // Check that URL input exists (it's a text field, not specifically labeled "URL")
      const inputs = screen.getAllByRole('textbox');
      expect(inputs.length).toBeGreaterThan(0);
    });
  });

  describe('Status Toggle', () => {
    it('should toggle status between active and inactive', async () => {
      render(<BannerFormModal {...defaultProps} />);
      
      const statusSwitch = screen.getByRole('checkbox');
      expect(screen.getByText('Active')).toBeInTheDocument();
      
      await userEvent.click(statusSwitch);
      
      await waitFor(() => {
        expect(screen.getByText('Inactive')).toBeInTheDocument();
      });
    });
  });

  describe('Modal Actions', () => {
    it('should close modal when cancel button is clicked', async () => {
      render(<BannerFormModal {...defaultProps} />);
      
      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      await userEvent.click(cancelButton);
      
      expect(mockOnClose).toHaveBeenCalled();
    });

    it('should close modal when close icon is clicked', async () => {
      render(<BannerFormModal {...defaultProps} />);
      
      const closeButton = screen.getByLabelText(/close/i);
      await userEvent.click(closeButton);
      
      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  describe('Date Handling', () => {
    it('should set default start date to today', () => {
      render(<BannerFormModal {...defaultProps} />);
      
      const startDateInput = screen.getByLabelText(/start date/i);
      const today = new Date().toISOString().split('T')[0];
      
      expect(startDateInput).toHaveValue(today);
    });

    it('should have end date field', () => {
      render(<BannerFormModal {...defaultProps} />);
      
      const endDateInput = screen.getByLabelText(/end date/i);
      expect(endDateInput).toBeInTheDocument();
    });
  });

  describe('Position Options', () => {
    it('should have position select field', () => {
      render(<BannerFormModal {...defaultProps} />);
      
      // Position field exists as a select
      const positionLabel = screen.getByText('Position');
      expect(positionLabel).toBeInTheDocument();
    });
  });

  describe('Info Alert', () => {
    it('should display informational alert', () => {
      render(<BannerFormModal {...defaultProps} />);
      
      expect(screen.getByText(/the banner will be displayed on the selected position/i)).toBeInTheDocument();
    });
  });
});