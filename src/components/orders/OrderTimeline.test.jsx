import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import OrderTimeline from './OrderTimeline';

describe('OrderTimeline', () => {
  const mockTimeline = [
    {
      status: 'pending',
      timestamp: '2024-01-15T10:00:00Z',
      notes: 'Order received',
      updatedBy: 'System'
    },
    {
      status: 'confirmed',
      timestamp: '2024-01-15T11:00:00Z',
      notes: 'Order confirmed by admin',
      updatedBy: 'Admin User'
    },
    {
      status: 'processing',
      timestamp: '2024-01-15T14:00:00Z',
      notes: 'Order is being prepared',
      updatedBy: 'Warehouse'
    }
  ];

  describe('Rendering', () => {
    it('should render timeline title', () => {
      render(<OrderTimeline timeline={mockTimeline} currentStatus="processing" />);
      
      expect(screen.getByText('Order Timeline')).toBeInTheDocument();
    });

    it('should render all order status steps', () => {
      render(<OrderTimeline timeline={mockTimeline} currentStatus="processing" />);
      
      expect(screen.getByText('Order Placed')).toBeInTheDocument();
      expect(screen.getByText('Order Confirmed')).toBeInTheDocument();
      expect(screen.getByText('Processing')).toBeInTheDocument();
      expect(screen.getByText('Shipped')).toBeInTheDocument();
      expect(screen.getByText('Delivered')).toBeInTheDocument();
    });

    it('should render timestamps for completed steps', () => {
      render(<OrderTimeline timeline={mockTimeline} currentStatus="processing" />);
      
      // Check that timestamps are rendered (formatted dates)
      const timestamps = screen.getAllByText(/Jan \d{2}, \d{4}/);
      expect(timestamps.length).toBeGreaterThan(0);
    });

    it('should render notes for timeline events', () => {
      render(<OrderTimeline timeline={mockTimeline} currentStatus="processing" />);
      
      expect(screen.getByText('Order received')).toBeInTheDocument();
      expect(screen.getByText('Order confirmed by admin')).toBeInTheDocument();
      expect(screen.getByText('Order is being prepared')).toBeInTheDocument();
    });

    it('should render updatedBy information', () => {
      render(<OrderTimeline timeline={mockTimeline} currentStatus="processing" />);
      
      expect(screen.getByText(/Updated by: System/)).toBeInTheDocument();
      expect(screen.getByText(/Updated by: Admin User/)).toBeInTheDocument();
      expect(screen.getByText(/Updated by: Warehouse/)).toBeInTheDocument();
    });
  });

  describe('Status Progression', () => {
    it('should show pending status correctly', () => {
      render(<OrderTimeline timeline={[mockTimeline[0]]} currentStatus="pending" />);
      
      expect(screen.getByText('Order Placed')).toBeInTheDocument();
    });

    it('should show confirmed status correctly', () => {
      render(<OrderTimeline timeline={mockTimeline.slice(0, 2)} currentStatus="confirmed" />);
      
      expect(screen.getByText('Order Placed')).toBeInTheDocument();
      expect(screen.getByText('Order Confirmed')).toBeInTheDocument();
    });

    it('should show processing status correctly', () => {
      render(<OrderTimeline timeline={mockTimeline} currentStatus="processing" />);
      
      expect(screen.getByText('Order Placed')).toBeInTheDocument();
      expect(screen.getByText('Order Confirmed')).toBeInTheDocument();
      expect(screen.getByText('Processing')).toBeInTheDocument();
    });

    it('should show shipped status correctly', () => {
      const shippedTimeline = [
        ...mockTimeline,
        {
          status: 'shipped',
          timestamp: '2024-01-16T10:00:00Z',
          notes: 'Package shipped',
          trackingNumber: 'TRACK123456'
        }
      ];

      render(<OrderTimeline timeline={shippedTimeline} currentStatus="shipped" />);
      
      expect(screen.getByText('Shipped')).toBeInTheDocument();
      expect(screen.getByText(/Tracking: TRACK123456/)).toBeInTheDocument();
    });

    it('should show delivered status correctly', () => {
      const deliveredTimeline = [
        ...mockTimeline,
        {
          status: 'shipped',
          timestamp: '2024-01-16T10:00:00Z',
          notes: 'Package shipped'
        },
        {
          status: 'delivered',
          timestamp: '2024-01-17T15:00:00Z',
          notes: 'Package delivered successfully'
        }
      ];

      render(<OrderTimeline timeline={deliveredTimeline} currentStatus="delivered" />);
      
      expect(screen.getByText('Delivered')).toBeInTheDocument();
      expect(screen.getByText('Package delivered successfully')).toBeInTheDocument();
    });
  });

  describe('Cancelled Orders', () => {
    it('should render cancelled timeline', () => {
      const cancelledTimeline = [
        mockTimeline[0],
        {
          status: 'cancelled',
          timestamp: '2024-01-15T12:00:00Z',
          notes: 'Customer requested cancellation'
        }
      ];

      render(<OrderTimeline timeline={cancelledTimeline} currentStatus="cancelled" />);
      
      expect(screen.getByText('Order Cancelled')).toBeInTheDocument();
      expect(screen.getByText(/Reason: Customer requested cancellation/)).toBeInTheDocument();
    });

    it('should show cancellation timestamp', () => {
      const cancelledTimeline = [
        {
          status: 'cancelled',
          timestamp: '2024-01-15T12:00:00Z',
          notes: 'Out of stock'
        }
      ];

      render(<OrderTimeline timeline={cancelledTimeline} currentStatus="cancelled" />);
      
      expect(screen.getByText('Order Cancelled')).toBeInTheDocument();
      // Check for formatted date
      expect(screen.getByText(/Jan \d{2}, \d{4}/)).toBeInTheDocument();
    });
  });

  describe('Empty Timeline', () => {
    it('should show message when timeline is empty', () => {
      render(<OrderTimeline timeline={[]} currentStatus="pending" />);
      
      expect(screen.getByText('No timeline events available')).toBeInTheDocument();
    });

    it('should handle undefined timeline', () => {
      render(<OrderTimeline currentStatus="pending" />);
      
      expect(screen.getByText('No timeline events available')).toBeInTheDocument();
    });
  });

  describe('Tracking Number', () => {
    it('should display tracking number when available', () => {
      const timelineWithTracking = [
        ...mockTimeline,
        {
          status: 'shipped',
          timestamp: '2024-01-16T10:00:00Z',
          notes: 'Package shipped',
          trackingNumber: 'TRACK123456'
        }
      ];

      render(<OrderTimeline timeline={timelineWithTracking} currentStatus="shipped" />);
      
      expect(screen.getByText(/Tracking: TRACK123456/)).toBeInTheDocument();
    });

    it('should not display tracking section when not available', () => {
      render(<OrderTimeline timeline={mockTimeline} currentStatus="processing" />);
      
      expect(screen.queryByText(/Tracking:/)).not.toBeInTheDocument();
    });
  });

  describe('Case Insensitivity', () => {
    it('should handle uppercase status', () => {
      const upperCaseTimeline = [
        {
          status: 'PENDING',
          timestamp: '2024-01-15T10:00:00Z',
          notes: 'Order received'
        }
      ];

      render(<OrderTimeline timeline={upperCaseTimeline} currentStatus="PENDING" />);
      
      expect(screen.getByText('Order Placed')).toBeInTheDocument();
    });

    it('should handle mixed case status', () => {
      const mixedCaseTimeline = [
        {
          status: 'Confirmed',
          timestamp: '2024-01-15T11:00:00Z',
          notes: 'Order confirmed'
        }
      ];

      render(<OrderTimeline timeline={mixedCaseTimeline} currentStatus="Confirmed" />);
      
      expect(screen.getByText('Order Confirmed')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have proper heading structure', () => {
      render(<OrderTimeline timeline={mockTimeline} currentStatus="processing" />);
      
      const heading = screen.getByText('Order Timeline');
      expect(heading.tagName).toBe('H6');
    });

    it('should render within a Paper component', () => {
      const { container } = render(
        <OrderTimeline timeline={mockTimeline} currentStatus="processing" />
      );
      
      const paper = container.querySelector('.MuiPaper-root');
      expect(paper).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('should handle timeline with only one event', () => {
      const singleEventTimeline = [
        {
          status: 'pending',
          timestamp: '2024-01-15T10:00:00Z',
          notes: 'Order received'
        }
      ];

      render(<OrderTimeline timeline={singleEventTimeline} currentStatus="pending" />);
      
      expect(screen.getByText('Order Placed')).toBeInTheDocument();
      expect(screen.getByText('Order received')).toBeInTheDocument();
    });

    it('should handle timeline without notes', () => {
      const timelineWithoutNotes = [
        {
          status: 'pending',
          timestamp: '2024-01-15T10:00:00Z'
        }
      ];

      render(<OrderTimeline timeline={timelineWithoutNotes} currentStatus="pending" />);
      
      expect(screen.getByText('Order Placed')).toBeInTheDocument();
    });

    it('should handle timeline without updatedBy', () => {
      const timelineWithoutUpdatedBy = [
        {
          status: 'pending',
          timestamp: '2024-01-15T10:00:00Z',
          notes: 'Order received'
        }
      ];

      render(<OrderTimeline timeline={timelineWithoutUpdatedBy} currentStatus="pending" />);
      
      expect(screen.getByText('Order received')).toBeInTheDocument();
      expect(screen.queryByText(/Updated by:/)).not.toBeInTheDocument();
    });

    it('should handle missing currentStatus prop', () => {
      render(<OrderTimeline timeline={mockTimeline} />);
      
      // Should default to pending
      expect(screen.getByText('Order Timeline')).toBeInTheDocument();
    });
  });
});
