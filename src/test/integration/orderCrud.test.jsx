import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import orderReducer from '../../store/orderSlice';
import uiReducer from '../../store/uiSlice';
import Orders from '../../pages/Orders/Orders';
import { orderService } from '../../services/orders';

// Mock services
vi.mock('../../services/orders', () => ({
  orderService: {
    getOrders: vi.fn(),
    getOrderById: vi.fn(),
    updateOrderStatus: vi.fn()
  }
}));

// Mock react-hot-toast
vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn()
  }
}));

describe('Order CRUD Integration Tests', () => {
  let store;

  const createTestStore = (preloadedState = {}) => {
    return configureStore({
      reducer: {
        orders: orderReducer,
        ui: uiReducer
      },
      preloadedState: {
        orders: {
          orders: [],
          selectedOrder: null,
          filters: {
            status: null,
            dateRange: null,
            paymentMethod: null
          },
          pagination: {
            page: 1,
            limit: 10,
            total: 0
          },
          loading: false,
          error: null
        },
        ui: {
          sidebarOpen: true,
          darkMode: false,
          notifications: [],
          modals: {},
          loading: { global: false, specific: {} }
        },
        ...preloadedState
      }
    });
  };

  const renderOrdersPage = () => {
    return render(
      <Provider store={store}>
        <BrowserRouter>
          <Orders />
        </BrowserRouter>
      </Provider>
    );
  };

  const mockOrders = [
    {
      id: 1,
      orderNumber: 'ORD-001',
      customer: {
        id: 1,
        fullName: 'John Doe',
        email: 'john@test.com'
      },
      items: [
        {
          id: 1,
          productName: 'Product 1',
          quantity: 2,
          price: 99.99,
          subtotal: 199.98
        }
      ],
      total: 199.98,
      status: 'pending',
      paymentMethod: 'chapa',
      paymentStatus: 'paid',
      shippingAddress: {
        street: '123 Main St',
        city: 'Addis Ababa',
        country: 'Ethiopia'
      },
      createdAt: '2024-01-01T00:00:00Z',
      timeline: [
        { status: 'pending', timestamp: '2024-01-01T00:00:00Z' }
      ]
    },
    {
      id: 2,
      orderNumber: 'ORD-002',
      customer: {
        id: 2,
        fullName: 'Jane Smith',
        email: 'jane@test.com'
      },
      items: [
        {
          id: 2,
          productName: 'Product 2',
          quantity: 1,
          price: 149.99,
          subtotal: 149.99
        }
      ],
      total: 149.99,
      status: 'processing',
      paymentMethod: 'chapa',
      paymentStatus: 'paid',
      shippingAddress: {
        street: '456 Oak Ave',
        city: 'Addis Ababa',
        country: 'Ethiopia'
      },
      createdAt: '2024-01-02T00:00:00Z',
      timeline: [
        { status: 'pending', timestamp: '2024-01-02T00:00:00Z' },
        { status: 'processing', timestamp: '2024-01-02T01:00:00Z' }
      ]
    },
    {
      id: 3,
      orderNumber: 'ORD-003',
      customer: {
        id: 3,
        fullName: 'Bob Wilson',
        email: 'bob@test.com'
      },
      items: [
        {
          id: 3,
          productName: 'Product 3',
          quantity: 3,
          price: 79.99,
          subtotal: 239.97
        }
      ],
      total: 239.97,
      status: 'delivered',
      paymentMethod: 'chapa',
      paymentStatus: 'paid',
      trackingNumber: 'TRACK-123',
      shippingAddress: {
        street: '789 Pine Rd',
        city: 'Addis Ababa',
        country: 'Ethiopia'
      },
      createdAt: '2024-01-03T00:00:00Z',
      timeline: [
        { status: 'pending', timestamp: '2024-01-03T00:00:00Z' },
        { status: 'processing', timestamp: '2024-01-03T01:00:00Z' },
        { status: 'shipped', timestamp: '2024-01-03T02:00:00Z' },
        { status: 'delivered', timestamp: '2024-01-03T03:00:00Z' }
      ]
    }
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    store = createTestStore();
  });

  describe('READ Operations', () => {
    it('should fetch and display all orders', async () => {
      orderService.getOrders.mockResolvedValue({
        data: {
          orders: mockOrders,
          pagination: { page: 1, limit: 10, total: 3, totalPages: 1 }
        }
      });

      renderOrdersPage();

      await waitFor(() => {
        expect(orderService.getOrders).toHaveBeenCalledWith({
          page: 1,
          limit: 10,
          status: null,
          paymentMethod: null,
          dateRange: null
        });
      });

      await waitFor(() => {
        expect(screen.getByText('ORD-001')).toBeInTheDocument();
        expect(screen.getByText('John Doe')).toBeInTheDocument();
        expect(screen.getByText('ORD-002')).toBeInTheDocument();
        expect(screen.getByText('ORD-003')).toBeInTheDocument();
      });
    });

    it('should fetch order details by ID', async () => {
      orderService.getOrders.mockResolvedValue({
        data: { orders: mockOrders, pagination: { page: 1, limit: 10, total: 3 } }
      });

      orderService.getOrderById.mockResolvedValue({
        data: mockOrders[0]
      });

      renderOrdersPage();

      await waitFor(() => {
        expect(screen.getByText('ORD-001')).toBeInTheDocument();
      });

      // Click view details button
      const viewButtons = screen.getAllByRole('button', { name: /view/i });
      fireEvent.click(viewButtons[0]);

      await waitFor(() => {
        expect(orderService.getOrderById).toHaveBeenCalledWith(1);
      });

      // Verify order details are displayed
      await waitFor(() => {
        expect(screen.getByText(/order #ORD-001/i)).toBeInTheDocument();
        expect(screen.getByText(/john@test.com/i)).toBeInTheDocument();
        expect(screen.getByText(/product 1/i)).toBeInTheDocument();
      });
    });

    it('should filter orders by status', async () => {
      const pendingOrders = mockOrders.filter(o => o.status === 'pending');

      orderService.getOrders.mockResolvedValue({
        data: { orders: pendingOrders, pagination: { page: 1, limit: 10, total: 1 } }
      });

      renderOrdersPage();

      // Find and change status filter
      const statusFilter = screen.getByLabelText(/status/i);
      fireEvent.change(statusFilter, { target: { value: 'pending' } });

      await waitFor(() => {
        expect(orderService.getOrders).toHaveBeenCalledWith(
          expect.objectContaining({ status: 'pending' })
        );
      });
    });

    it('should filter orders by payment method', async () => {
      orderService.getOrders.mockResolvedValue({
        data: { orders: mockOrders, pagination: { page: 1, limit: 10, total: 3 } }
      });

      renderOrdersPage();

      // Find and change payment method filter
      const paymentFilter = screen.getByLabelText(/payment method/i);
      fireEvent.change(paymentFilter, { target: { value: 'chapa' } });

      await waitFor(() => {
        expect(orderService.getOrders).toHaveBeenCalledWith(
          expect.objectContaining({ paymentMethod: 'chapa' })
        );
      });
    });

    it('should filter orders by date range', async () => {
      orderService.getOrders.mockResolvedValue({
        data: { orders: mockOrders, pagination: { page: 1, limit: 10, total: 3 } }
      });

      renderOrdersPage();

      // Find date range picker
      const startDateInput = screen.getByLabelText(/start date/i);
      const endDateInput = screen.getByLabelText(/end date/i);

      fireEvent.change(startDateInput, { target: { value: '2024-01-01' } });
      fireEvent.change(endDateInput, { target: { value: '2024-01-31' } });

      await waitFor(() => {
        expect(orderService.getOrders).toHaveBeenCalledWith(
          expect.objectContaining({
            dateRange: expect.objectContaining({
              start: expect.any(String),
              end: expect.any(String)
            })
          })
        );
      });
    });

    it('should search orders by order number', async () => {
      const searchResults = [mockOrders[0]];

      orderService.getOrders.mockResolvedValue({
        data: { orders: searchResults, pagination: { page: 1, limit: 10, total: 1 } }
      });

      renderOrdersPage();

      // Find search input
      const searchInput = screen.getByPlaceholderText(/search.*order/i);
      fireEvent.change(searchInput, { target: { value: 'ORD-001' } });

      await waitFor(() => {
        expect(orderService.getOrders).toHaveBeenCalledWith(
          expect.objectContaining({ search: 'ORD-001' })
        );
      }, { timeout: 1000 });
    });

    it('should paginate through orders', async () => {
      const page1Orders = mockOrders.slice(0, 2);
      const page2Orders = [mockOrders[2]];

      // First page
      orderService.getOrders.mockResolvedValueOnce({
        data: { orders: page1Orders, pagination: { page: 1, limit: 2, total: 3, totalPages: 2 } }
      });

      renderOrdersPage();

      await waitFor(() => {
        expect(screen.getByText('ORD-001')).toBeInTheDocument();
      });

      // Second page
      orderService.getOrders.mockResolvedValueOnce({
        data: { orders: page2Orders, pagination: { page: 2, limit: 2, total: 3, totalPages: 2 } }
      });

      // Click next page
      const nextButton = screen.getByRole('button', { name: /next/i });
      fireEvent.click(nextButton);

      await waitFor(() => {
        expect(orderService.getOrders).toHaveBeenCalledWith(
          expect.objectContaining({ page: 2 })
        );
      });
    });
  });

  describe('UPDATE Operations', () => {
    it('should update order status from pending to processing', async () => {
      orderService.getOrders.mockResolvedValue({
        data: { orders: mockOrders, pagination: { page: 1, limit: 10, total: 3 } }
      });

      orderService.getOrderById.mockResolvedValue({
        data: mockOrders[0]
      });

      orderService.updateOrderStatus.mockResolvedValue({
        data: { ...mockOrders[0], status: 'processing' }
      });

      renderOrdersPage();

      await waitFor(() => {
        expect(screen.getByText('ORD-001')).toBeInTheDocument();
      });

      // Click view details to open modal
      const viewButtons = screen.getAllByRole('button', { name: /view/i });
      fireEvent.click(viewButtons[0]);

      await waitFor(() => {
        expect(screen.getByText(/order #ORD-001/i)).toBeInTheDocument();
      });

      // Find status dropdown
      const statusSelect = screen.getByLabelText(/update status/i);
      fireEvent.change(statusSelect, { target: { value: 'processing' } });

      // Click update button
      const updateButton = screen.getByRole('button', { name: /update status/i });
      fireEvent.click(updateButton);

      await waitFor(() => {
        expect(orderService.updateOrderStatus).toHaveBeenCalledWith(1, 'processing', undefined);
      });
    });

    it('should update order status to shipped with tracking number', async () => {
      orderService.getOrders.mockResolvedValue({
        data: { orders: mockOrders, pagination: { page: 1, limit: 10, total: 3 } }
      });

      orderService.getOrderById.mockResolvedValue({
        data: mockOrders[1]
      });

      orderService.updateOrderStatus.mockResolvedValue({
        data: { ...mockOrders[1], status: 'shipped', trackingNumber: 'TRACK-456' }
      });

      renderOrdersPage();

      await waitFor(() => {
        expect(screen.getByText('ORD-002')).toBeInTheDocument();
      });

      // Click view details
      const viewButtons = screen.getAllByRole('button', { name: /view/i });
      fireEvent.click(viewButtons[1]);

      await waitFor(() => {
        expect(screen.getByText(/order #ORD-002/i)).toBeInTheDocument();
      });

      // Update to shipped
      const statusSelect = screen.getByLabelText(/update status/i);
      fireEvent.change(statusSelect, { target: { value: 'shipped' } });

      // Enter tracking number
      const trackingInput = screen.getByLabelText(/tracking number/i);
      fireEvent.change(trackingInput, { target: { value: 'TRACK-456' } });

      // Click update button
      const updateButton = screen.getByRole('button', { name: /update status/i });
      fireEvent.click(updateButton);

      await waitFor(() => {
        expect(orderService.updateOrderStatus).toHaveBeenCalledWith(2, 'shipped', 'TRACK-456');
      });
    });

    it('should update order status to delivered', async () => {
      orderService.getOrders.mockResolvedValue({
        data: { orders: mockOrders, pagination: { page: 1, limit: 10, total: 3 } }
      });

      orderService.getOrderById.mockResolvedValue({
        data: { ...mockOrders[1], status: 'shipped', trackingNumber: 'TRACK-456' }
      });

      orderService.updateOrderStatus.mockResolvedValue({
        data: { ...mockOrders[1], status: 'delivered' }
      });

      renderOrdersPage();

      await waitFor(() => {
        expect(screen.getByText('ORD-002')).toBeInTheDocument();
      });

      // Click view details
      const viewButtons = screen.getAllByRole('button', { name: /view/i });
      fireEvent.click(viewButtons[1]);

      await waitFor(() => {
        expect(screen.getByText(/order #ORD-002/i)).toBeInTheDocument();
      });

      // Update to delivered
      const statusSelect = screen.getByLabelText(/update status/i);
      fireEvent.change(statusSelect, { target: { value: 'delivered' } });

      // Click update button
      const updateButton = screen.getByRole('button', { name: /update status/i });
      fireEvent.click(updateButton);

      await waitFor(() => {
        expect(orderService.updateOrderStatus).toHaveBeenCalledWith(2, 'delivered', undefined);
      });
    });

    it('should update order status to cancelled', async () => {
      orderService.getOrders.mockResolvedValue({
        data: { orders: mockOrders, pagination: { page: 1, limit: 10, total: 3 } }
      });

      orderService.getOrderById.mockResolvedValue({
        data: mockOrders[0]
      });

      orderService.updateOrderStatus.mockResolvedValue({
        data: { ...mockOrders[0], status: 'cancelled' }
      });

      renderOrdersPage();

      await waitFor(() => {
        expect(screen.getByText('ORD-001')).toBeInTheDocument();
      });

      // Click view details
      const viewButtons = screen.getAllByRole('button', { name: /view/i });
      fireEvent.click(viewButtons[0]);

      await waitFor(() => {
        expect(screen.getByText(/order #ORD-001/i)).toBeInTheDocument();
      });

      // Update to cancelled
      const statusSelect = screen.getByLabelText(/update status/i);
      fireEvent.change(statusSelect, { target: { value: 'cancelled' } });

      // Confirm cancellation
      const confirmButton = screen.getByRole('button', { name: /confirm/i });
      fireEvent.click(confirmButton);

      await waitFor(() => {
        expect(orderService.updateOrderStatus).toHaveBeenCalledWith(1, 'cancelled', undefined);
      });
    });

    it('should handle status update errors', async () => {
      orderService.getOrders.mockResolvedValue({
        data: { orders: mockOrders, pagination: { page: 1, limit: 10, total: 3 } }
      });

      orderService.getOrderById.mockResolvedValue({
        data: mockOrders[0]
      });

      orderService.updateOrderStatus.mockRejectedValue({
        response: { data: { message: 'Failed to update order status' } }
      });

      renderOrdersPage();

      await waitFor(() => {
        expect(screen.getByText('ORD-001')).toBeInTheDocument();
      });

      // Click view details
      const viewButtons = screen.getAllByRole('button', { name: /view/i });
      fireEvent.click(viewButtons[0]);

      await waitFor(() => {
        expect(screen.getByText(/order #ORD-001/i)).toBeInTheDocument();
      });

      // Try to update status
      const statusSelect = screen.getByLabelText(/update status/i);
      fireEvent.change(statusSelect, { target: { value: 'processing' } });

      const updateButton = screen.getByRole('button', { name: /update status/i });
      fireEvent.click(updateButton);

      await waitFor(() => {
        expect(orderService.updateOrderStatus).toHaveBeenCalled();
      });
    });

    it('should validate tracking number is required for shipped status', async () => {
      orderService.getOrders.mockResolvedValue({
        data: { orders: mockOrders, pagination: { page: 1, limit: 10, total: 3 } }
      });

      orderService.getOrderById.mockResolvedValue({
        data: mockOrders[1]
      });

      renderOrdersPage();

      await waitFor(() => {
        expect(screen.getByText('ORD-002')).toBeInTheDocument();
      });

      // Click view details
      const viewButtons = screen.getAllByRole('button', { name: /view/i });
      fireEvent.click(viewButtons[1]);

      await waitFor(() => {
        expect(screen.getByText(/order #ORD-002/i)).toBeInTheDocument();
      });

      // Try to update to shipped without tracking number
      const statusSelect = screen.getByLabelText(/update status/i);
      fireEvent.change(statusSelect, { target: { value: 'shipped' } });

      const updateButton = screen.getByRole('button', { name: /update status/i });
      fireEvent.click(updateButton);

      // Should show validation error
      await waitFor(() => {
        expect(screen.getByText(/tracking number is required/i)).toBeInTheDocument();
      });

      // Verify API was not called
      expect(orderService.updateOrderStatus).not.toHaveBeenCalled();
    });
  });

  describe('Order Timeline', () => {
    it('should display order status timeline', async () => {
      orderService.getOrders.mockResolvedValue({
        data: { orders: mockOrders, pagination: { page: 1, limit: 10, total: 3 } }
      });

      orderService.getOrderById.mockResolvedValue({
        data: mockOrders[2]
      });

      renderOrdersPage();

      await waitFor(() => {
        expect(screen.getByText('ORD-003')).toBeInTheDocument();
      });

      // Click view details
      const viewButtons = screen.getAllByRole('button', { name: /view/i });
      fireEvent.click(viewButtons[2]);

      await waitFor(() => {
        expect(screen.getByText(/order #ORD-003/i)).toBeInTheDocument();
      });

      // Verify timeline events are displayed
      await waitFor(() => {
        expect(screen.getByText(/pending/i)).toBeInTheDocument();
        expect(screen.getByText(/processing/i)).toBeInTheDocument();
        expect(screen.getByText(/shipped/i)).toBeInTheDocument();
        expect(screen.getByText(/delivered/i)).toBeInTheDocument();
      });
    });
  });

  describe('Complete Order CRUD Flow', () => {
    it('should perform read -> update -> read flow', async () => {
      // Initial read
      orderService.getOrders.mockResolvedValue({
        data: { orders: mockOrders, pagination: { page: 1, limit: 10, total: 3 } }
      });

      renderOrdersPage();

      await waitFor(() => {
        expect(screen.getByText('ORD-001')).toBeInTheDocument();
      });

      // Get order details
      orderService.getOrderById.mockResolvedValue({
        data: mockOrders[0]
      });

      const viewButtons = screen.getAllByRole('button', { name: /view/i });
      fireEvent.click(viewButtons[0]);

      await waitFor(() => {
        expect(orderService.getOrderById).toHaveBeenCalledWith(1);
      });

      // Update status
      orderService.updateOrderStatus.mockResolvedValue({
        data: { ...mockOrders[0], status: 'processing' }
      });

      const statusSelect = screen.getByLabelText(/update status/i);
      fireEvent.change(statusSelect, { target: { value: 'processing' } });

      const updateButton = screen.getByRole('button', { name: /update status/i });
      fireEvent.click(updateButton);

      await waitFor(() => {
        expect(orderService.updateOrderStatus).toHaveBeenCalledWith(1, 'processing', undefined);
      });

      // Re-read to verify update
      const updatedOrders = mockOrders.map(o => 
        o.id === 1 ? { ...o, status: 'processing' } : o
      );

      orderService.getOrders.mockResolvedValue({
        data: { orders: updatedOrders, pagination: { page: 1, limit: 10, total: 3 } }
      });

      expect(orderService.updateOrderStatus).toHaveBeenCalled();
    });

    it('should perform complete order lifecycle: pending -> processing -> shipped -> delivered', async () => {
      let currentOrder = { ...mockOrders[0] };

      orderService.getOrders.mockResolvedValue({
        data: { orders: [currentOrder], pagination: { page: 1, limit: 10, total: 1 } }
      });

      orderService.getOrderById.mockResolvedValue({
        data: currentOrder
      });

      renderOrdersPage();

      await waitFor(() => {
        expect(screen.getByText('ORD-001')).toBeInTheDocument();
      });

      // Open order details
      const viewButtons = screen.getAllByRole('button', { name: /view/i });
      fireEvent.click(viewButtons[0]);

      // Step 1: pending -> processing
      currentOrder = { ...currentOrder, status: 'processing' };
      orderService.updateOrderStatus.mockResolvedValue({ data: currentOrder });

      let statusSelect = screen.getByLabelText(/update status/i);
      fireEvent.change(statusSelect, { target: { value: 'processing' } });

      let updateButton = screen.getByRole('button', { name: /update status/i });
      fireEvent.click(updateButton);

      await waitFor(() => {
        expect(orderService.updateOrderStatus).toHaveBeenCalledWith(1, 'processing', undefined);
      });

      // Step 2: processing -> shipped
      currentOrder = { ...currentOrder, status: 'shipped', trackingNumber: 'TRACK-789' };
      orderService.updateOrderStatus.mockResolvedValue({ data: currentOrder });
      orderService.getOrderById.mockResolvedValue({ data: currentOrder });

      statusSelect = screen.getByLabelText(/update status/i);
      fireEvent.change(statusSelect, { target: { value: 'shipped' } });

      const trackingInput = screen.getByLabelText(/tracking number/i);
      fireEvent.change(trackingInput, { target: { value: 'TRACK-789' } });

      updateButton = screen.getByRole('button', { name: /update status/i });
      fireEvent.click(updateButton);

      await waitFor(() => {
        expect(orderService.updateOrderStatus).toHaveBeenCalledWith(1, 'shipped', 'TRACK-789');
      });

      // Step 3: shipped -> delivered
      currentOrder = { ...currentOrder, status: 'delivered' };
      orderService.updateOrderStatus.mockResolvedValue({ data: currentOrder });
      orderService.getOrderById.mockResolvedValue({ data: currentOrder });

      statusSelect = screen.getByLabelText(/update status/i);
      fireEvent.change(statusSelect, { target: { value: 'delivered' } });

      updateButton = screen.getByRole('button', { name: /update status/i });
      fireEvent.click(updateButton);

      await waitFor(() => {
        expect(orderService.updateOrderStatus).toHaveBeenCalledWith(1, 'delivered', undefined);
      });

      // Verify all status updates were called
      expect(orderService.updateOrderStatus).toHaveBeenCalledTimes(3);
    });
  });
});
