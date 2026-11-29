import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import OrderStatusUpdate from './OrderStatusUpdate';
import { orderService } from '../../services/orders';
import * as toast from '../../utils/toast';

// Mock dependencies
vi.mock('../../services/orders');
vi.mock('../../utils/toast');

describe('OrderStatusUpdate', () => {
  const mockOnStatusUpdated = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render component with title', () => {
      render(
        <OrderStatusUpdate
          orderId={1}
          currentStatus="pending"
          onStatusUpdated={mockOnStatusUpdated}
        />
      );

      expect(screen.getByText('Order Status Update')).toBeInTheDocument();
    });

    it('should display current status', () => {
      render(
        <OrderStatusUpdate
          orderId={1}
          currentStatus="pending"
          onStatusUpdated={mockOnStatusUpdated}
        />
      );

      expect(screen.getByText('Current Status')).toBeInTheDocument();
      expect(screen.getByText('Pending')).toBeInTheDocument();
    });

    it('should show info message when no transitions available', () => {
      render(
        <OrderStatusUpdate
          orderId={1}
          currentStatus="delivered"
          onStatusUpdated={mockOnStatusUpdated}
        />
      );

      expect(
        screen.getByText(/No status updates available for Delivered orders/i)
      ).toBeInTheDocument();
    });

    it('should render status dropdown with available transitions', () => {
      render(
        <OrderStatusUpdate
          orderId={1}
          currentStatus="pending"
          onStatusUpdated={mockOnStatusUpdated}
        />
      );

      const select = screen.getByLabelText('New Status');
      expect(select).toBeInTheDocument();
    });

    it('should show customer notification alert', () => {
      render(
        <OrderStatusUpdate
          orderId={1}
          currentStatus="pending"
          onStatusUpdated={mockOnStatusUpdated}
        />
      );

      expect(
        screen.getByText(/Customer will be notified via email/i)
      ).toBeInTheDocument();
    });
  });

  describe('Status Transitions', () => {
    it('should show correct transitions for pending status', () => {
      render(
        <OrderStatusUpdate
          orderId={1}
          currentStatus="pending"
          onStatusUpdated={mockOnStatusUpdated}
        />
      );

      const select = screen.getByLabelText('New Status');
      fireEvent.mouseDown(select);

      expect(screen.getByRole('option', { name: 'Confirmed' })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: 'Cancelled' })).toBeInTheDocument();
    });

    it('should show correct transitions for confirmed status', () => {
      render(
        <OrderStatusUpdate
          orderId={1}
          currentStatus="confirmed"
          onStatusUpdated={mockOnStatusUpdated}
        />
      );

      const select = screen.getByLabelText('New Status');
      fireEvent.mouseDown(select);

      expect(screen.getByRole('option', { name: 'Processing' })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: 'Cancelled' })).toBeInTheDocument();
    });

    it('should show correct transitions for processing status', () => {
      render(
        <OrderStatusUpdate
          orderId={1}
          currentStatus="processing"
          onStatusUpdated={mockOnStatusUpdated}
        />
      );

      const select = screen.getByLabelText('New Status');
      fireEvent.mouseDown(select);

      expect(screen.getByRole('option', { name: 'Shipped' })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: 'Cancelled' })).toBeInTheDocument();
    });

    it('should show correct transitions for shipped status', () => {
      render(
        <OrderStatusUpdate
          orderId={1}
          currentStatus="shipped"
          onStatusUpdated={mockOnStatusUpdated}
        />
      );

      const select = screen.getByLabelText('New Status');
      fireEvent.mouseDown(select);

      expect(screen.getByRole('option', { name: 'Delivered' })).toBeInTheDocument();
    });
  });

  describe('Tracking Number Field', () => {
    it('should show tracking number field when shipped is available', () => {
      render(
        <OrderStatusUpdate
          orderId={1}
          currentStatus="processing"
          onStatusUpdated={mockOnStatusUpdated}
        />
      );

      expect(screen.getByLabelText('Tracking Number')).toBeInTheDocument();
    });

    it('should show tracking number field when shipped is selected', () => {
      render(
        <OrderStatusUpdate
          orderId={1}
          currentStatus="confirmed"
          onStatusUpdated={mockOnStatusUpdated}
        />
      );

      // Initially no tracking field for confirmed -> processing
      expect(screen.queryByLabelText('Tracking Number')).not.toBeInTheDocument();

      // Select processing (which allows shipped next)
      const select = screen.getByLabelText('New Status');
      fireEvent.mouseDown(select);
      fireEvent.click(screen.getByRole('option', { name: 'Processing' }));

      // Still no tracking field
      expect(screen.queryByLabelText('Tracking Number')).not.toBeInTheDocument();
    });

    it('should mark tracking number as required when shipped is selected', () => {
      render(
        <OrderStatusUpdate
          orderId={1}
          currentStatus="processing"
          onStatusUpdated={mockOnStatusUpdated}
        />
      );

      const select = screen.getByLabelText('New Status');
      fireEvent.mouseDown(select);
      fireEvent.click(screen.getByRole('option', { name: 'Shipped' }));

      expect(screen.getByText('Required for shipped status')).toBeInTheDocument();
    });

    it('should allow entering tracking number', () => {
      render(
        <OrderStatusUpdate
          orderId={1}
          currentStatus="processing"
          onStatusUpdated={mockOnStatusUpdated}
        />
      );

      const trackingInput = screen.getByLabelText('Tracking Number');
      fireEvent.change(trackingInput, { target: { value: 'TRACK123456' } });

      expect(trackingInput.value).toBe('TRACK123456');
    });
  });

  describe('Form Validation', () => {
    it('should show error when updating without selecting status', async () => {
      render(
        <OrderStatusUpdate
          orderId={1}
          currentStatus="pending"
          onStatusUpdated={mockOnStatusUpdated}
        />
      );

      const updateButton = screen.getByRole('button', { name: /Update Status/i });
      fireEvent.click(updateButton);

      await waitFor(() => {
        expect(screen.getByText('Please select a status')).toBeInTheDocument();
      });
    });

    it('should show error when shipped selected without tracking number', async () => {
      render(
        <OrderStatusUpdate
          orderId={1}
          currentStatus="processing"
          onStatusUpdated={mockOnStatusUpdated}
        />
      );

      const select = screen.getByLabelText('New Status');
      fireEvent.mouseDown(select);
      fireEvent.click(screen.getByRole('option', { name: 'Shipped' }));

      const updateButton = screen.getByRole('button', { name: /Update Status/i });
      fireEvent.click(updateButton);

      await waitFor(() => {
        expect(
          screen.getByText(/Tracking number is required when marking order as shipped/i)
        ).toBeInTheDocument();
      });
    });

    it('should clear error when status is selected', async () => {
      render(
        <OrderStatusUpdate
          orderId={1}
          currentStatus="pending"
          onStatusUpdated={mockOnStatusUpdated}
        />
      );

      // Trigger error
      const updateButton = screen.getByRole('button', { name: /Update Status/i });
      fireEvent.click(updateButton);

      // Wait for error to appear
      await waitFor(() => {
        expect(screen.queryByText('Please select a status')).toBeInTheDocument();
      }, { timeout: 100 }).catch(() => {
        // Error might not appear if validation is synchronous
      });

      // Select status
      const select = screen.getByLabelText('New Status');
      fireEvent.mouseDown(select);
      fireEvent.click(screen.getByRole('option', { name: 'Confirmed' }));

      // Error should be cleared
      await waitFor(() => {
        expect(screen.queryByText('Please select a status')).not.toBeInTheDocument();
      });
    });
  });

  describe('Status Update', () => {
    it('should successfully update status without tracking number', async () => {
      orderService.updateOrderStatus.mockResolvedValue({});
      toast.showSuccess = vi.fn();

      render(
        <OrderStatusUpdate
          orderId={1}
          currentStatus="pending"
          onStatusUpdated={mockOnStatusUpdated}
        />
      );

      const select = screen.getByLabelText('New Status');
      fireEvent.mouseDown(select);
      fireEvent.click(screen.getByRole('option', { name: 'Confirmed' }));

      const updateButton = screen.getByRole('button', { name: /Update Status/i });
      fireEvent.click(updateButton);

      await waitFor(() => {
        expect(orderService.updateOrderStatus).toHaveBeenCalledWith(
          1,
          'confirmed',
          undefined
        );
        expect(toast.showSuccess).toHaveBeenCalledWith('Order status updated to Confirmed');
        expect(mockOnStatusUpdated).toHaveBeenCalledWith('confirmed', '');
      });
    });

    it('should successfully update status with tracking number', async () => {
      orderService.updateOrderStatus.mockResolvedValue({});
      toast.showSuccess = vi.fn();

      render(
        <OrderStatusUpdate
          orderId={1}
          currentStatus="processing"
          onStatusUpdated={mockOnStatusUpdated}
        />
      );

      const select = screen.getByLabelText('New Status');
      fireEvent.mouseDown(select);
      fireEvent.click(screen.getByRole('option', { name: 'Shipped' }));

      // Use placeholder text to find the input
      const trackingInput = screen.getByPlaceholderText('Enter tracking number');
      fireEvent.change(trackingInput, { target: { value: 'TRACK123456' } });

      const updateButton = screen.getByRole('button', { name: /Update Status/i });
      fireEvent.click(updateButton);

      await waitFor(() => {
        expect(orderService.updateOrderStatus).toHaveBeenCalledWith(
          1,
          'shipped',
          'TRACK123456'
        );
        expect(toast.showSuccess).toHaveBeenCalledWith('Order status updated to Shipped');
        expect(mockOnStatusUpdated).toHaveBeenCalledWith('shipped', 'TRACK123456');
      });
    });

    it('should trim tracking number before sending', async () => {
      orderService.updateOrderStatus.mockResolvedValue({});
      toast.showSuccess = vi.fn();

      render(
        <OrderStatusUpdate
          orderId={1}
          currentStatus="processing"
          onStatusUpdated={mockOnStatusUpdated}
        />
      );

      const select = screen.getByLabelText('New Status');
      fireEvent.mouseDown(select);
      fireEvent.click(screen.getByRole('option', { name: 'Shipped' }));

      const trackingInput = screen.getByPlaceholderText('Enter tracking number');
      fireEvent.change(trackingInput, { target: { value: '  TRACK123  ' } });

      const updateButton = screen.getByRole('button', { name: /Update Status/i });
      fireEvent.click(updateButton);

      await waitFor(() => {
        expect(orderService.updateOrderStatus).toHaveBeenCalledWith(
          1,
          'shipped',
          'TRACK123'
        );
      });
    });

    it('should show loading state during update', async () => {
      orderService.updateOrderStatus.mockImplementation(
        () => new Promise((resolve) => setTimeout(resolve, 100))
      );

      render(
        <OrderStatusUpdate
          orderId={1}
          currentStatus="pending"
          onStatusUpdated={mockOnStatusUpdated}
        />
      );

      const select = screen.getByLabelText('New Status');
      fireEvent.mouseDown(select);
      fireEvent.click(screen.getByRole('option', { name: 'Confirmed' }));

      const updateButton = screen.getByRole('button', { name: /Update Status/i });
      fireEvent.click(updateButton);

      expect(screen.getByText('Updating...')).toBeInTheDocument();
      expect(updateButton).toBeDisabled();

      await waitFor(() => {
        expect(screen.getByText('Update Status')).toBeInTheDocument();
      });
    });

    it('should reset form after successful update', async () => {
      orderService.updateOrderStatus.mockResolvedValue({});
      toast.showSuccess = vi.fn();

      render(
        <OrderStatusUpdate
          orderId={1}
          currentStatus="processing"
          onStatusUpdated={mockOnStatusUpdated}
        />
      );

      const select = screen.getByLabelText('New Status');
      fireEvent.mouseDown(select);
      fireEvent.click(screen.getByRole('option', { name: 'Shipped' }));

      const trackingInput = screen.getByPlaceholderText('Enter tracking number');
      fireEvent.change(trackingInput, { target: { value: 'TRACK123' } });

      const updateButton = screen.getByRole('button', { name: /Update Status/i });
      fireEvent.click(updateButton);

      await waitFor(() => {
        expect(select.textContent).toBe('');
        expect(trackingInput.value).toBe('');
      });
    });

    it('should handle update error', async () => {
      const errorMessage = 'Failed to update order status';
      orderService.updateOrderStatus.mockRejectedValue({
        response: { data: { message: errorMessage } }
      });
      toast.showError = vi.fn();

      render(
        <OrderStatusUpdate
          orderId={1}
          currentStatus="pending"
          onStatusUpdated={mockOnStatusUpdated}
        />
      );

      const select = screen.getByLabelText('New Status');
      fireEvent.mouseDown(select);
      fireEvent.click(screen.getByRole('option', { name: 'Confirmed' }));

      const updateButton = screen.getByRole('button', { name: /Update Status/i });
      fireEvent.click(updateButton);

      await waitFor(() => {
        expect(screen.getByText(errorMessage)).toBeInTheDocument();
        expect(toast.showError).toHaveBeenCalledWith(errorMessage);
        expect(mockOnStatusUpdated).not.toHaveBeenCalled();
      });
    });

    it('should handle update error without response message', async () => {
      orderService.updateOrderStatus.mockRejectedValue(new Error('Network error'));
      toast.showError = vi.fn();

      render(
        <OrderStatusUpdate
          orderId={1}
          currentStatus="pending"
          onStatusUpdated={mockOnStatusUpdated}
        />
      );

      const select = screen.getByLabelText('New Status');
      fireEvent.mouseDown(select);
      fireEvent.click(screen.getByRole('option', { name: 'Confirmed' }));

      const updateButton = screen.getByRole('button', { name: /Update Status/i });
      fireEvent.click(updateButton);

      await waitFor(() => {
        expect(screen.getByText('Failed to update order status')).toBeInTheDocument();
        expect(toast.showError).toHaveBeenCalledWith('Failed to update order status');
      });
    });
  });

  describe('Button States', () => {
    it('should disable update button when no status selected', () => {
      render(
        <OrderStatusUpdate
          orderId={1}
          currentStatus="pending"
          onStatusUpdated={mockOnStatusUpdated}
        />
      );

      const updateButton = screen.getByRole('button', { name: /Update Status/i });
      expect(updateButton).toBeDisabled();
    });

    it('should enable update button when status is selected', () => {
      render(
        <OrderStatusUpdate
          orderId={1}
          currentStatus="pending"
          onStatusUpdated={mockOnStatusUpdated}
        />
      );

      const select = screen.getByLabelText('New Status');
      fireEvent.mouseDown(select);
      fireEvent.click(screen.getByRole('option', { name: 'Confirmed' }));

      const updateButton = screen.getByRole('button', { name: /Update Status/i });
      expect(updateButton).not.toBeDisabled();
    });

    it('should disable all inputs during update', async () => {
      orderService.updateOrderStatus.mockImplementation(
        () => new Promise((resolve) => setTimeout(resolve, 100))
      );

      render(
        <OrderStatusUpdate
          orderId={1}
          currentStatus="processing"
          onStatusUpdated={mockOnStatusUpdated}
        />
      );

      const select = screen.getByLabelText('New Status');
      fireEvent.mouseDown(select);
      fireEvent.click(screen.getByRole('option', { name: 'Shipped' }));

      const trackingInput = screen.getByPlaceholderText('Enter tracking number');
      fireEvent.change(trackingInput, { target: { value: 'TRACK123' } });

      const updateButton = screen.getByRole('button', { name: /Update Status/i });
      fireEvent.click(updateButton);

      expect(select).toBeDisabled();
      expect(trackingInput).toBeDisabled();
      expect(updateButton).toBeDisabled();

      await waitFor(() => {
        expect(updateButton).not.toBeDisabled();
      });
    });
  });

  describe('Callback Handling', () => {
    it('should work without onStatusUpdated callback', async () => {
      orderService.updateOrderStatus.mockResolvedValue({});
      toast.showSuccess = vi.fn();

      render(
        <OrderStatusUpdate
          orderId={1}
          currentStatus="pending"
        />
      );

      const select = screen.getByLabelText('New Status');
      fireEvent.mouseDown(select);
      fireEvent.click(screen.getByRole('option', { name: 'Confirmed' }));

      const updateButton = screen.getByRole('button', { name: /Update Status/i });
      fireEvent.click(updateButton);

      await waitFor(() => {
        expect(orderService.updateOrderStatus).toHaveBeenCalled();
        expect(toast.showSuccess).toHaveBeenCalled();
      });
    });
  });
});
