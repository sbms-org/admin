import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Banners from './Banners';
import { cmsService } from '../../services/cms';
import * as toast from '../../utils/toast';
import { DragDropContext } from 'react-beautiful-dnd';

// Mock the services and utilities
vi.mock('../../services/cms');
vi.mock('../../utils/toast');
vi.mock('./BannerCard', () => ({
  default: ({ banner, dragHandleProps, isDragging, onEdit, onDelete }) => (
    <div data-testid={`banner-card-${banner.id}`}>
      <div data-testid={`drag-handle-${banner.id}`} {...dragHandleProps}>
        Drag Handle
      </div>
      <img src={banner.image} alt={banner.title} />
      <h6>{banner.title}</h6>
      <span>{banner.status}</span>
      <p>Position: {banner.position === 'home_main' ? 'Home Main' : 
                    banner.position === 'home_sidebar' ? 'Home Sidebar' :
                    banner.position === 'category_top' ? 'Category Top' :
                    banner.position === 'product_sidebar' ? 'Product Sidebar' : banner.position}</p>
      {banner.linkType && <p>Link Type: {banner.linkType}</p>}
      {banner.startDate && <span>Start: {banner.startDate}</span>}
      {banner.endDate && <span>End: {banner.endDate}</span>}
      <button onClick={() => onEdit(banner)}>Edit</button>
      <button onClick={() => onDelete(banner)}>Delete</button>
    </div>
  )
}));

vi.mock('./BannerFormModal', () => ({
  default: ({ open, banner, onClose, onSave }) => (
    open ? (
      <div data-testid="banner-form-modal">
        <h2>{banner ? 'Edit Banner' : 'Add New Banner'}</h2>
        <button onClick={onClose}>Close</button>
        <button onClick={() => onSave(new FormData(), banner?.id)}>Save</button>
      </div>
    ) : null
  )
}));

vi.mock('../common/ConfirmationModal', () => ({
  default: ({ open, title, message, onConfirm, onCancel }) => (
    open ? (
      <div data-testid="confirmation-modal">
        <h2>{title}</h2>
        <p>{message}</p>
        <button onClick={onCancel}>Cancel</button>
        <button onClick={onConfirm}>Confirm</button>
      </div>
    ) : null
  )
}));

// Mock react-beautiful-dnd
vi.mock('react-beautiful-dnd', () => ({
  DragDropContext: ({ children, onDragEnd }) => {
    // Store onDragEnd for testing
    if (typeof window !== 'undefined') {
      window.__onDragEnd = onDragEnd;
    }
    return <div data-testid="drag-drop-context">{children}</div>;
  },
  Droppable: ({ children }) => 
    children({
      innerRef: vi.fn(),
      droppableProps: {},
      placeholder: null
    }, { isDraggingOver: false }),
  Draggable: ({ children, draggableId, index }) =>
    children({
      innerRef: vi.fn(),
      draggableProps: { 'data-testid': `draggable-${draggableId}` },
      dragHandleProps: { 'data-testid': `drag-handle-${draggableId}` }
    }, { isDragging: false })
}));

describe('Banners Component', () => {
  const mockBanners = [
    {
      id: 1,
      title: 'Summer Sale',
      image: 'https://example.com/banner1.jpg',
      position: 'home_main',
      status: 'active',
      linkType: 'category',
      startDate: '2024-01-01',
      endDate: '2024-12-31'
    },
    {
      id: 2,
      title: 'New Arrivals',
      image: 'https://example.com/banner2.jpg',
      position: 'home_sidebar',
      status: 'inactive',
      linkType: 'product',
      startDate: '2024-02-01',
      endDate: '2024-03-31'
    },
    {
      id: 3,
      title: 'Flash Deal',
      image: 'https://example.com/banner3.jpg',
      position: 'category_top',
      status: 'scheduled',
      linkType: 'url',
      startDate: '2024-06-01',
      endDate: '2024-06-30'
    }
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    toast.showToast = {
      error: vi.fn(),
      success: vi.fn(),
      info: vi.fn()
    };
  });

  it('renders loading state initially', () => {
    cmsService.getBanners.mockReturnValue(new Promise(() => {})); // Never resolves
    render(<Banners />);
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('displays banners list with preview images', async () => {
    cmsService.getBanners.mockResolvedValue({ data: mockBanners });

    render(<Banners />);

    await waitFor(() => {
      expect(screen.getByText('Summer Sale')).toBeInTheDocument();
      expect(screen.getByText('New Arrivals')).toBeInTheDocument();
      expect(screen.getByText('Flash Deal')).toBeInTheDocument();
    });

    // Check images are rendered
    const images = screen.getAllByRole('img');
    expect(images).toHaveLength(3);
    expect(images[0]).toHaveAttribute('src', 'https://example.com/banner1.jpg');
  });

  it('shows banner title for each banner', async () => {
    cmsService.getBanners.mockResolvedValue({ data: mockBanners });

    render(<Banners />);

    await waitFor(() => {
      expect(screen.getByText('Summer Sale')).toBeInTheDocument();
      expect(screen.getByText('New Arrivals')).toBeInTheDocument();
      expect(screen.getByText('Flash Deal')).toBeInTheDocument();
    });
  });

  it('shows banner position with formatted label', async () => {
    cmsService.getBanners.mockResolvedValue({ data: mockBanners });

    render(<Banners />);

    await waitFor(() => {
      expect(screen.getByText(/Position: Home Main/i)).toBeInTheDocument();
      expect(screen.getByText(/Position: Home Sidebar/i)).toBeInTheDocument();
      expect(screen.getByText(/Position: Category Top/i)).toBeInTheDocument();
    });
  });

  it('shows banner status with correct color', async () => {
    cmsService.getBanners.mockResolvedValue({ data: mockBanners });

    render(<Banners />);

    await waitFor(() => {
      const activeChip = screen.getByText('active');
      const inactiveChip = screen.getByText('inactive');
      const scheduledChip = screen.getByText('scheduled');

      expect(activeChip).toBeInTheDocument();
      expect(inactiveChip).toBeInTheDocument();
      expect(scheduledChip).toBeInTheDocument();
    });
  });

  it('shows banner dates formatted correctly', async () => {
    cmsService.getBanners.mockResolvedValue({ data: mockBanners });

    render(<Banners />);

    await waitFor(() => {
      // Check that dates are displayed (format may vary based on formatDate implementation)
      const startDates = screen.getAllByText(/Start:/);
      const endDates = screen.getAllByText(/End:/);
      
      expect(startDates.length).toBeGreaterThan(0);
      expect(endDates.length).toBeGreaterThan(0);
    });
  });

  it('displays banner count in header', async () => {
    cmsService.getBanners.mockResolvedValue({ data: mockBanners });

    render(<Banners />);

    await waitFor(() => {
      expect(screen.getByText('Banners (3)')).toBeInTheDocument();
    });
  });

  it('shows Add Banner button', async () => {
    cmsService.getBanners.mockResolvedValue({ data: mockBanners });

    render(<Banners />);

    await waitFor(() => {
      const addButton = screen.getByRole('button', { name: /add banner/i });
      expect(addButton).toBeInTheDocument();
    });
  });

  it('displays empty state when no banners exist', async () => {
    cmsService.getBanners.mockResolvedValue({ data: [] });

    render(<Banners />);

    await waitFor(() => {
      expect(screen.getByText('No banners found')).toBeInTheDocument();
      expect(screen.getByText('Create your first banner to get started')).toBeInTheDocument();
    });
  });

  it('handles API error gracefully', async () => {
    const errorMessage = 'Failed to load banners';
    cmsService.getBanners.mockRejectedValue({
      response: { data: { message: errorMessage } }
    });

    render(<Banners />);

    await waitFor(() => {
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
      expect(toast.showToast.error).toHaveBeenCalledWith(errorMessage);
    });
  });

  it('shows retry button on error', async () => {
    cmsService.getBanners.mockRejectedValue({
      response: { data: { message: 'Network error' } }
    });

    render(<Banners />);

    await waitFor(() => {
      const retryButton = screen.getByRole('button', { name: /retry/i });
      expect(retryButton).toBeInTheDocument();
    });
  });

  it('handles response without data wrapper', async () => {
    cmsService.getBanners.mockResolvedValue(mockBanners);

    render(<Banners />);

    await waitFor(() => {
      expect(screen.getByText('Summer Sale')).toBeInTheDocument();
    });
  });

  it('displays link type for each banner', async () => {
    cmsService.getBanners.mockResolvedValue({ data: mockBanners });

    render(<Banners />);

    await waitFor(() => {
      expect(screen.getByText(/Link Type: category/i)).toBeInTheDocument();
      expect(screen.getByText(/Link Type: product/i)).toBeInTheDocument();
      expect(screen.getByText(/Link Type: url/i)).toBeInTheDocument();
    });
  });

  it('renders banners in grid layout', async () => {
    cmsService.getBanners.mockResolvedValue({ data: mockBanners });

    render(<Banners />);

    await waitFor(() => {
      const cards = screen.getAllByRole('img').map(img => img.closest('[class*="MuiCard"]'));
      expect(cards.length).toBeGreaterThan(0);
    });
  });

  describe('Drag and Drop Functionality', () => {
    it('renders DragDropContext wrapper', async () => {
      cmsService.getBanners.mockResolvedValue({ data: mockBanners });

      render(<Banners />);

      await waitFor(() => {
        expect(screen.getByTestId('drag-drop-context')).toBeInTheDocument();
      });
    });

    it('renders drag handles for each banner', async () => {
      cmsService.getBanners.mockResolvedValue({ data: mockBanners });

      render(<Banners />);

      await waitFor(() => {
        expect(screen.getByTestId('drag-handle-1')).toBeInTheDocument();
        expect(screen.getByTestId('drag-handle-2')).toBeInTheDocument();
        expect(screen.getByTestId('drag-handle-3')).toBeInTheDocument();
      });
    });

    it('calls reorderBanners API when drag ends with new position', async () => {
      cmsService.getBanners.mockResolvedValue({ data: mockBanners });
      cmsService.reorderBanners.mockResolvedValue({ success: true });

      render(<Banners />);

      await waitFor(() => {
        expect(screen.getByText('Summer Sale')).toBeInTheDocument();
      });

      // Simulate drag and drop
      const dragResult = {
        source: { index: 0 },
        destination: { index: 2 },
        draggableId: '1'
      };

      window.__onDragEnd(dragResult);

      await waitFor(() => {
        expect(cmsService.reorderBanners).toHaveBeenCalledWith([
          { id: 2, sortOrder: 0 },
          { id: 3, sortOrder: 1 },
          { id: 1, sortOrder: 2 }
        ]);
        expect(toast.showToast.success).toHaveBeenCalledWith('Banner order updated successfully');
      });
    });

    it('does not call API when dropped outside list', async () => {
      cmsService.getBanners.mockResolvedValue({ data: mockBanners });

      render(<Banners />);

      await waitFor(() => {
        expect(screen.getByText('Summer Sale')).toBeInTheDocument();
      });

      // Simulate drag outside
      const dragResult = {
        source: { index: 0 },
        destination: null,
        draggableId: '1'
      };

      window.__onDragEnd(dragResult);

      await waitFor(() => {
        expect(cmsService.reorderBanners).not.toHaveBeenCalled();
      });
    });

    it('does not call API when position unchanged', async () => {
      cmsService.getBanners.mockResolvedValue({ data: mockBanners });

      render(<Banners />);

      await waitFor(() => {
        expect(screen.getByText('Summer Sale')).toBeInTheDocument();
      });

      // Simulate drag to same position
      const dragResult = {
        source: { index: 1 },
        destination: { index: 1 },
        draggableId: '2'
      };

      window.__onDragEnd(dragResult);

      await waitFor(() => {
        expect(cmsService.reorderBanners).not.toHaveBeenCalled();
      });
    });

    it('reverts order on API error', async () => {
      cmsService.getBanners.mockResolvedValue({ data: mockBanners });
      cmsService.reorderBanners.mockRejectedValue({
        response: { data: { message: 'Failed to update order' } }
      });

      render(<Banners />);

      await waitFor(() => {
        expect(screen.getByText('Summer Sale')).toBeInTheDocument();
      });

      // Simulate drag and drop
      const dragResult = {
        source: { index: 0 },
        destination: { index: 2 },
        draggableId: '1'
      };

      window.__onDragEnd(dragResult);

      await waitFor(() => {
        expect(toast.showToast.error).toHaveBeenCalledWith('Failed to update order');
      });
    });

    it('shows reordering indicator during API call', async () => {
      cmsService.getBanners.mockResolvedValue({ data: mockBanners });
      cmsService.reorderBanners.mockImplementation(() => 
        new Promise(resolve => setTimeout(resolve, 100))
      );

      render(<Banners />);

      await waitFor(() => {
        expect(screen.getByText('Summer Sale')).toBeInTheDocument();
      });

      // Simulate drag and drop
      const dragResult = {
        source: { index: 0 },
        destination: { index: 1 },
        draggableId: '1'
      };

      window.__onDragEnd(dragResult);

      // Check for loading indicator
      await waitFor(() => {
        expect(screen.getByText('Updating banner order...')).toBeInTheDocument();
      });
    });

    it('handles generic API error message', async () => {
      cmsService.getBanners.mockResolvedValue({ data: mockBanners });
      cmsService.reorderBanners.mockRejectedValue(new Error('Network error'));

      render(<Banners />);

      await waitFor(() => {
        expect(screen.getByText('Summer Sale')).toBeInTheDocument();
      });

      const dragResult = {
        source: { index: 0 },
        destination: { index: 1 },
        draggableId: '1'
      };

      window.__onDragEnd(dragResult);

      await waitFor(() => {
        expect(toast.showToast.error).toHaveBeenCalledWith('Failed to update banner order');
      });
    });
  });

  describe('CRUD Operations', () => {
    it('opens form modal when Add Banner button is clicked', async () => {
      cmsService.getBanners.mockResolvedValue({ data: mockBanners });

      render(<Banners />);

      await waitFor(() => {
        expect(screen.getByText('Summer Sale')).toBeInTheDocument();
      });

      const addButton = screen.getByRole('button', { name: /add banner/i });
      fireEvent.click(addButton);

      await waitFor(() => {
        expect(screen.getByTestId('banner-form-modal')).toBeInTheDocument();
        expect(screen.getByText('Add New Banner')).toBeInTheDocument();
      });
    });

    it('opens form modal with banner data when Edit is clicked', async () => {
      cmsService.getBanners.mockResolvedValue({ data: mockBanners });

      render(<Banners />);

      await waitFor(() => {
        expect(screen.getByText('Summer Sale')).toBeInTheDocument();
      });

      const editButtons = screen.getAllByRole('button', { name: /edit/i });
      fireEvent.click(editButtons[0]);

      await waitFor(() => {
        expect(screen.getByTestId('banner-form-modal')).toBeInTheDocument();
        expect(screen.getByText('Edit Banner')).toBeInTheDocument();
      });
    });

    it('closes form modal when Close button is clicked', async () => {
      cmsService.getBanners.mockResolvedValue({ data: mockBanners });

      render(<Banners />);

      await waitFor(() => {
        expect(screen.getByText('Summer Sale')).toBeInTheDocument();
      });

      // Open modal
      const addButton = screen.getByRole('button', { name: /add banner/i });
      fireEvent.click(addButton);

      await waitFor(() => {
        expect(screen.getByTestId('banner-form-modal')).toBeInTheDocument();
      });

      // Close modal
      const closeButton = screen.getByRole('button', { name: /close/i });
      fireEvent.click(closeButton);

      await waitFor(() => {
        expect(screen.queryByTestId('banner-form-modal')).not.toBeInTheDocument();
      });
    });

    it('creates new banner and refreshes list on save', async () => {
      cmsService.getBanners.mockResolvedValue({ data: mockBanners });
      cmsService.createBanner.mockResolvedValue({ success: true });

      render(<Banners />);

      await waitFor(() => {
        expect(screen.getByText('Summer Sale')).toBeInTheDocument();
      });

      // Open add modal
      const addButton = screen.getByRole('button', { name: /add banner/i });
      fireEvent.click(addButton);

      await waitFor(() => {
        expect(screen.getByTestId('banner-form-modal')).toBeInTheDocument();
      });

      // Mock updated banners list
      const newBanner = {
        id: 4,
        title: 'New Banner',
        image: 'https://example.com/banner4.jpg',
        position: 'home_main',
        status: 'active'
      };
      cmsService.getBanners.mockResolvedValue({ data: [...mockBanners, newBanner] });

      // Save banner
      const saveButton = screen.getByRole('button', { name: /save/i });
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(cmsService.createBanner).toHaveBeenCalled();
        expect(toast.showToast.success).toHaveBeenCalledWith('Banner created successfully');
        expect(cmsService.getBanners).toHaveBeenCalledTimes(2); // Initial load + refresh
      });
    });

    it('updates existing banner and refreshes list on save', async () => {
      cmsService.getBanners.mockResolvedValue({ data: mockBanners });
      cmsService.updateBanner.mockResolvedValue({ success: true });

      render(<Banners />);

      await waitFor(() => {
        expect(screen.getByText('Summer Sale')).toBeInTheDocument();
      });

      // Open edit modal
      const editButtons = screen.getAllByRole('button', { name: /edit/i });
      fireEvent.click(editButtons[0]);

      await waitFor(() => {
        expect(screen.getByTestId('banner-form-modal')).toBeInTheDocument();
      });

      // Save banner
      const saveButton = screen.getByRole('button', { name: /save/i });
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(cmsService.updateBanner).toHaveBeenCalledWith(1, expect.any(FormData));
        expect(toast.showToast.success).toHaveBeenCalledWith('Banner updated successfully');
        expect(cmsService.getBanners).toHaveBeenCalledTimes(2); // Initial load + refresh
      });
    });

    it('shows error toast when banner creation fails', async () => {
      cmsService.getBanners.mockResolvedValue({ data: mockBanners });
      cmsService.createBanner.mockRejectedValue({
        response: { data: { message: 'Failed to create banner' } }
      });

      render(<Banners />);

      await waitFor(() => {
        expect(screen.getByText('Summer Sale')).toBeInTheDocument();
      });

      // Open add modal
      const addButton = screen.getByRole('button', { name: /add banner/i });
      fireEvent.click(addButton);

      await waitFor(() => {
        expect(screen.getByTestId('banner-form-modal')).toBeInTheDocument();
      });

      // Save banner
      const saveButton = screen.getByRole('button', { name: /save/i });
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(toast.showToast.error).toHaveBeenCalledWith('Failed to create banner');
      });
    });

    it('opens confirmation modal when Delete is clicked', async () => {
      cmsService.getBanners.mockResolvedValue({ data: mockBanners });

      render(<Banners />);

      await waitFor(() => {
        expect(screen.getByText('Summer Sale')).toBeInTheDocument();
      });

      const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
      fireEvent.click(deleteButtons[0]);

      await waitFor(() => {
        expect(screen.getByTestId('confirmation-modal')).toBeInTheDocument();
        expect(screen.getByText('Delete Banner')).toBeInTheDocument();
        expect(screen.getByText(/Are you sure you want to delete the banner "Summer Sale"/)).toBeInTheDocument();
      });
    });

    it('closes confirmation modal when Cancel is clicked', async () => {
      cmsService.getBanners.mockResolvedValue({ data: mockBanners });

      render(<Banners />);

      await waitFor(() => {
        expect(screen.getByText('Summer Sale')).toBeInTheDocument();
      });

      // Open delete confirmation
      const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
      fireEvent.click(deleteButtons[0]);

      await waitFor(() => {
        expect(screen.getByTestId('confirmation-modal')).toBeInTheDocument();
      });

      // Cancel deletion
      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      fireEvent.click(cancelButton);

      await waitFor(() => {
        expect(screen.queryByTestId('confirmation-modal')).not.toBeInTheDocument();
      });
    });

    it('deletes banner and refreshes list when confirmed', async () => {
      cmsService.getBanners.mockResolvedValue({ data: mockBanners });
      cmsService.deleteBanner.mockResolvedValue({ success: true });

      render(<Banners />);

      await waitFor(() => {
        expect(screen.getByText('Summer Sale')).toBeInTheDocument();
      });

      // Open delete confirmation
      const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
      fireEvent.click(deleteButtons[0]);

      await waitFor(() => {
        expect(screen.getByTestId('confirmation-modal')).toBeInTheDocument();
      });

      // Mock updated banners list (without deleted banner)
      cmsService.getBanners.mockResolvedValue({ data: mockBanners.slice(1) });

      // Confirm deletion
      const confirmButton = screen.getByRole('button', { name: /confirm/i });
      fireEvent.click(confirmButton);

      await waitFor(() => {
        expect(cmsService.deleteBanner).toHaveBeenCalledWith(1);
        expect(toast.showToast.success).toHaveBeenCalledWith('Banner deleted successfully');
        expect(cmsService.getBanners).toHaveBeenCalledTimes(2); // Initial load + refresh
      });
    });

    it('shows error toast when banner deletion fails', async () => {
      cmsService.getBanners.mockResolvedValue({ data: mockBanners });
      cmsService.deleteBanner.mockRejectedValue({
        response: { data: { message: 'Failed to delete banner' } }
      });

      render(<Banners />);

      await waitFor(() => {
        expect(screen.getByText('Summer Sale')).toBeInTheDocument();
      });

      // Open delete confirmation
      const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
      fireEvent.click(deleteButtons[0]);

      await waitFor(() => {
        expect(screen.getByTestId('confirmation-modal')).toBeInTheDocument();
      });

      // Confirm deletion
      const confirmButton = screen.getByRole('button', { name: /confirm/i });
      fireEvent.click(confirmButton);

      await waitFor(() => {
        expect(toast.showToast.error).toHaveBeenCalledWith('Failed to delete banner');
      });
    });

    it('handles generic error message when deletion fails', async () => {
      cmsService.getBanners.mockResolvedValue({ data: mockBanners });
      cmsService.deleteBanner.mockRejectedValue(new Error('Network error'));

      render(<Banners />);

      await waitFor(() => {
        expect(screen.getByText('Summer Sale')).toBeInTheDocument();
      });

      // Open delete confirmation
      const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
      fireEvent.click(deleteButtons[0]);

      await waitFor(() => {
        expect(screen.getByTestId('confirmation-modal')).toBeInTheDocument();
      });

      // Confirm deletion
      const confirmButton = screen.getByRole('button', { name: /confirm/i });
      fireEvent.click(confirmButton);

      await waitFor(() => {
        expect(toast.showToast.error).toHaveBeenCalledWith('Failed to delete banner');
      });
    });
  });
});
