import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event';
import OrderDetailsModal from './OrderDetailsModal';
import { orderService } from '../../services/orders';

// Mock services
vi.mock('../../services/orders');
vi.mock('../../utils/toast');

describe('OrderDetailsModal', () => {
  const mockOrder = {
    id: 1,
    orderNumber: 'ORD-001',
    status: 'confirmed',
    paymentMethod: 'chapa',
    paymentStatus: 'completed',
    totalAmount: 1500,
    subtotal: 1400,
    shippingCost: 100,
    tax: 0,
    discount: 0,
    createdAt: '2024-01-15T10:00:00Z',
    customer: {
      fullName: 'John Doe',
      email: 'john@example.com',
      phone: '+251911234567',
      orderCount: 5
    },
    shippingAddress: {
      fullName: 'John Doe',
      addressLine1: '123 Main St',
      addressLine2: 'Apt 4B',
      city: 'Addis Ababa',
      region: 'Addis Ababa',
      postalCode: '1000',
      country: 'Ethiopia',
      phone: '+251911234567'
    },
    items: [
      {
        id: 1,
        productName: 'Test Product 1',
        price: 500,
        quantity: 2,
        product: {
          name: 'Test Product 1',
          sku: 'SKU-001',
          image: 'https://example.com/image1.jpg'
        }
      },
      {
        id: 2,
        productName: 'Test Product 2',
        price: 400,
        quantity: 1,
        product: {
          name: 'Test Product 2',
          sku: 'SKU-002',
          image: 'https://example.com/image2.jpg'
        }
      }
    ],
    trackingNumber: 'TRACK-123456',
    notes: 'Please deliver before 5 PM',
    timeline: [
      {
        status: 'pending',
        timestamp: '2024-01-15T10:00:00Z',
        notes: 'Order placed',
        updatedBy: 'System'
      },
      {
        status: 'confirmed',
        timestamp: '2024-01-15T11:00:00Z',
        notes: 'Order confirmed by admin',
        updatedBy: 'Admin User'
      }
    ]
  };

  const mockOnClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders nothing when closed', () => {
    render(
      <OrderDetailsModal
        open={false}
        orderId={1}
        onClose={mockOnClose}
      />
    );

    expect(screen.queryByText(/Order Details/i)).not.toBeInTheDocument();
  });

  it('shows loading state while fetching order', () => {
    orderService.getOrderById.mockReturnValue(new Promise(() => {}));

    render(
      <OrderDetailsModal
        open={true}
        orderId={1}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('fetches and displays order details', async () => {
    orderService.getOrderById.mockResolvedValue({ order: mockOrder });

    render(
      <OrderDetailsModal
        open={true}
        orderId={1}
        onClose={mockOnClose}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/Order Details #ORD-001/i)).toBeInTheDocument();
    });

    // Check order information
    expect(screen.getByText('#ORD-001')).toBeInTheDocument();
    expect(screen.getByText(/Jan 15, 2024/i)).toBeInTheDocument();
    expect(screen.getByText(/chapa/i)).toBeInTheDocument();

    // Check customer details (using getAllByText since name appears in both customer and shipping sections)
    expect(screen.getAllByText('John Doe')[0]).toBeInTheDocument();
    expect(screen.getByText('john@example.com')).toBeInTheDocument();
    expect(screen.getAllByText('+251911234567')[0]).toBeInTheDocument();

    // Check shipping address
    expect(screen.getByText('123 Main St')).toBeInTheDocument();
    expect(screen.getByText('Apt 4B')).toBeInTheDocument();
    expect(screen.getByText(/Addis Ababa/i)).toBeInTheDocument();

    // Check order items
    expect(screen.getByText('Test Product 1')).toBeInTheDocument();
    expect(screen.getByText('Test Product 2')).toBeInTheDocument();
    expect(screen.getByText(/SKU: SKU-001/i)).toBeInTheDocument();
    expect(screen.getByText(/SKU: SKU-002/i)).toBeInTheDocument();

    // Check tracking number
    expect(screen.getByText('TRACK-123456')).toBeInTheDocument();

    // Check notes
    expect(screen.getByText('Please deliver before 5 PM')).toBeInTheDocument();
  });

  it('displays order summary with correct calculations', async () => {
    orderService.getOrderById.mockResolvedValue({ order: mockOrder });

    render(
      <OrderDetailsModal
        open={true}
        orderId={1}
        onClose={mockOnClose}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/Order Details #ORD-001/i)).toBeInTheDocument();
    });

    // Check subtotal
    expect(screen.getByText(/Subtotal:/i)).toBeInTheDocument();
    expect(screen.getByText(/ETB 1,400\.00/i)).toBeInTheDocument();

    // Check shipping
    expect(screen.getByText(/Shipping:/i)).toBeInTheDocument();
    expect(screen.getByText(/ETB 100\.00/i)).toBeInTheDocument();

    // Check total
    expect(screen.getAllByText(/ETB 1,500\.00/i).length).toBeGreaterThan(0);
  });

  it('handles error when fetching order fails', async () => {
    const errorMessage = 'Failed to fetch order';
    orderService.getOrderById.mockRejectedValue({
      response: { data: { message: errorMessage } }
    });

    render(
      <OrderDetailsModal
        open={true}
        orderId={1}
        onClose={mockOnClose}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });
  });

  it('closes modal when close button is clicked', async () => {
    orderService.getOrderById.mockResolvedValue({ order: mockOrder });

    render(
      <OrderDetailsModal
        open={true}
        orderId={1}
        onClose={mockOnClose}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/Order Details #ORD-001/i)).toBeInTheDocument();
    });

    const closeButton = screen.getAllByRole('button', { name: /close/i })[1]; // Get the "Close" button in DialogActions
    await userEvent.click(closeButton);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('closes modal when X icon is clicked', async () => {
    orderService.getOrderById.mockResolvedValue({ order: mockOrder });

    render(
      <OrderDetailsModal
        open={true}
        orderId={1}
        onClose={mockOnClose}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/Order Details #ORD-001/i)).toBeInTheDocument();
    });

    const closeIconButton = screen.getByLabelText('close');
    await userEvent.click(closeIconButton);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('displays customer order history count', async () => {
    orderService.getOrderById.mockResolvedValue({ order: mockOrder });

    render(
      <OrderDetailsModal
        open={true}
        orderId={1}
        onClose={mockOnClose}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/Order Details #ORD-001/i)).toBeInTheDocument();
    });

    // Check that order history count is displayed
    expect(screen.getByText(/Order History:/i)).toBeInTheDocument();
    expect(screen.getByText('5 orders')).toBeInTheDocument();
  });

  it('displays order without optional fields', async () => {
    const minimalOrder = {
      id: 2,
      orderNumber: 'ORD-002',
      status: 'pending',
      paymentMethod: 'cash',
      totalAmount: 500,
      createdAt: '2024-01-16T10:00:00Z',
      customer: {
        fullName: 'Jane Smith',
        email: 'jane@example.com'
      },
      items: [
        {
          id: 1,
          productName: 'Simple Product',
          price: 500,
          quantity: 1,
          product: {
            name: 'Simple Product'
          }
        }
      ]
    };

    orderService.getOrderById.mockResolvedValue({ order: minimalOrder });

    render(
      <OrderDetailsModal
        open={true}
        orderId={2}
        onClose={mockOnClose}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/Order Details #ORD-002/i)).toBeInTheDocument();
    });

    expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    expect(screen.getByText('jane@example.com')).toBeInTheDocument();
    expect(screen.getByText('Simple Product')).toBeInTheDocument();
  });

  it('displays discount when present', async () => {
    const orderWithDiscount = {
      ...mockOrder,
      discount: 200
    };

    orderService.getOrderById.mockResolvedValue({ order: orderWithDiscount });

    render(
      <OrderDetailsModal
        open={true}
        orderId={1}
        onClose={mockOnClose}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/Order Details #ORD-001/i)).toBeInTheDocument();
    });

    expect(screen.getByText(/Discount:/i)).toBeInTheDocument();
    expect(screen.getByText(/-ETB 200\.00/i)).toBeInTheDocument();
  });

  it('displays tax when present', async () => {
    const orderWithTax = {
      ...mockOrder,
      tax: 150
    };

    orderService.getOrderById.mockResolvedValue({ order: orderWithTax });

    render(
      <OrderDetailsModal
        open={true}
        orderId={1}
        onClose={mockOnClose}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/Order Details #ORD-001/i)).toBeInTheDocument();
    });

    expect(screen.getByText(/Tax:/i)).toBeInTheDocument();
    expect(screen.getByText(/ETB 150\.00/i)).toBeInTheDocument();
  });

  it('handles empty items array', async () => {
    const orderWithNoItems = {
      ...mockOrder,
      items: []
    };

    orderService.getOrderById.mockResolvedValue({ order: orderWithNoItems });

    render(
      <OrderDetailsModal
        open={true}
        orderId={1}
        onClose={mockOnClose}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/Order Details #ORD-001/i)).toBeInTheDocument();
    });

    expect(screen.getByText('No items found')).toBeInTheDocument();
  });

  it('refetches order when orderId changes', async () => {
    orderService.getOrderById.mockResolvedValue({ order: mockOrder });

    const { rerender } = render(
      <OrderDetailsModal
        open={true}
        orderId={1}
        onClose={mockOnClose}
      />
    );

    await waitFor(() => {
      expect(orderService.getOrderById).toHaveBeenCalledWith(1);
    });

    const newOrder = { ...mockOrder, id: 2, orderNumber: 'ORD-002' };
    orderService.getOrderById.mockResolvedValue({ order: newOrder });

    rerender(
      <OrderDetailsModal
        open={true}
        orderId={2}
        onClose={mockOnClose}
      />
    );

    await waitFor(() => {
      expect(orderService.getOrderById).toHaveBeenCalledWith(2);
    });
  });

  describe('OrderTimeline Integration', () => {
    it('displays order timeline component', async () => {
      orderService.getOrderById.mockResolvedValue({ order: mockOrder });

      render(
        <OrderDetailsModal
          open={true}
          orderId={1}
          onClose={mockOnClose}
        />
      );

      await waitFor(() => {
        expect(screen.getByText(/Order Details #ORD-001/i)).toBeInTheDocument();
      });

      // Check that timeline is rendered
      expect(screen.getByText('Order Timeline')).toBeInTheDocument();
    });

    it('passes timeline data to OrderTimeline component', async () => {
      orderService.getOrderById.mockResolvedValue({ order: mockOrder });

      render(
        <OrderDetailsModal
          open={true}
          orderId={1}
          onClose={mockOnClose}
        />
      );

      await waitFor(() => {
        expect(screen.getByText(/Order Details #ORD-001/i)).toBeInTheDocument();
      });

      // Check that timeline events are displayed
      expect(screen.getByText('Order placed')).toBeInTheDocument();
      expect(screen.getByText('Order confirmed by admin')).toBeInTheDocument();
    });

    it('handles order without timeline data', async () => {
      const orderWithoutTimeline = {
        ...mockOrder,
        timeline: undefined
      };

      orderService.getOrderById.mockResolvedValue({ order: orderWithoutTimeline });

      render(
        <OrderDetailsModal
          open={true}
          orderId={1}
          onClose={mockOnClose}
        />
      );

      await waitFor(() => {
        expect(screen.getByText(/Order Details #ORD-001/i)).toBeInTheDocument();
      });

      // Timeline component should still render with empty array
      expect(screen.getByText('Order Timeline')).toBeInTheDocument();
      expect(screen.getByText('No timeline events available')).toBeInTheDocument();
    });

    it('displays timeline for cancelled orders', async () => {
      const cancelledOrder = {
        ...mockOrder,
        status: 'cancelled',
        timeline: [
          {
            status: 'pending',
            timestamp: '2024-01-15T10:00:00Z',
            notes: 'Order placed'
          },
          {
            status: 'cancelled',
            timestamp: '2024-01-15T12:00:00Z',
            notes: 'Customer requested cancellation'
          }
        ]
      };

      orderService.getOrderById.mockResolvedValue({ order: cancelledOrder });

      render(
        <OrderDetailsModal
          open={true}
          orderId={1}
          onClose={mockOnClose}
        />
      );

      await waitFor(() => {
        expect(screen.getByText(/Order Details #ORD-001/i)).toBeInTheDocument();
      });

      // Check cancelled timeline
      expect(screen.getByText('Order Cancelled')).toBeInTheDocument();
      expect(screen.getByText(/Reason: Customer requested cancellation/i)).toBeInTheDocument();
    });
  });
});
