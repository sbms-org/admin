import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PaymentLogs from './PaymentLogs';
import { paymentService } from '../../services/payments';

// Mock dependencies
vi.mock('../../services/payments');
vi.mock('react-hot-toast');

// Mock useDebounce hook
vi.mock('../../hooks/useDebounce', () => ({
  useDebounce: (value) => value
}));

describe('PaymentLogs', () => {
  const mockLogs = [
    {
      id: 1,
      transactionId: 'TXN001',
      timestamp: '2024-01-15T10:30:00Z',
      createdAt: '2024-01-15T10:30:00Z',
      status: 'failed',
      level: 'error',
      message: 'Payment gateway timeout',
      errorDetails: 'Connection timeout after 30 seconds',
      errorCode: 'TIMEOUT_ERROR',
      source: 'chapa'
    },
    {
      id: 2,
      transactionId: 'TXN002',
      timestamp: '2024-01-15T11:00:00Z',
      createdAt: '2024-01-15T11:00:00Z',
      status: 'success',
      level: 'info',
      message: 'Payment processed successfully',
      errorDetails: null,
      source: 'chapa'
    },
    {
      id: 3,
      transactionId: 'TXN003',
      timestamp: '2024-01-15T11:30:00Z',
      createdAt: '2024-01-15T11:30:00Z',
      status: 'failed',
      level: 'error',
      message: 'Invalid payment credentials',
      errorDetails: 'API key validation failed',
      errorCode: 'AUTH_ERROR',
      source: 'chapa'
    }
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    paymentService.getPaymentLogs.mockResolvedValue({
      data: mockLogs,
      total: mockLogs.length,
      pagination: {
        page: 1,
        limit: 10,
        total: mockLogs.length
      }
    });
    paymentService.retryPayment.mockResolvedValue({ success: true });
  });

  it('renders payment logs component', async () => {
    render(<PaymentLogs />);
    
    expect(screen.getByPlaceholderText(/search by transaction id/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/status/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/start date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/end date/i)).toBeInTheDocument();
  });

  it('fetches and displays payment logs on mount', async () => {
    render(<PaymentLogs />);

    await waitFor(() => {
      expect(paymentService.getPaymentLogs).toHaveBeenCalledWith({
        page: 1,
        limit: 10,
        search: '',
        status: undefined,
        startDate: undefined,
        endDate: undefined
      });
    });

    await waitFor(() => {
      expect(screen.getByText('TXN001')).toBeInTheDocument();
      expect(screen.getByText('TXN002')).toBeInTheDocument();
      expect(screen.getByText('TXN003')).toBeInTheDocument();
    });
  });

  it('displays error messages and details', async () => {
    render(<PaymentLogs />);

    await waitFor(() => {
      expect(screen.getByText('Payment gateway timeout')).toBeInTheDocument();
      expect(screen.getByText('Invalid payment credentials')).toBeInTheDocument();
    });

    // Check for error details (they should be in tooltips)
    const errorIcons = screen.getAllByTestId('ErrorIcon');
    expect(errorIcons.length).toBeGreaterThan(0);
  });

  it('displays error count alert', async () => {
    render(<PaymentLogs />);

    await waitFor(() => {
      const alert = screen.getByText(/2 errors found in current page/i);
      expect(alert).toBeInTheDocument();
    });
  });

  it('filters logs by status', async () => {
    const user = userEvent.setup();
    render(<PaymentLogs />);

    await waitFor(() => {
      expect(screen.getByText('TXN001')).toBeInTheDocument();
    });

    // Open status dropdown and select 'Failed'
    const statusSelect = screen.getByLabelText(/status/i);
    await user.click(statusSelect);
    
    const failedOption = screen.getByRole('option', { name: /failed/i });
    await user.click(failedOption);

    await waitFor(() => {
      expect(paymentService.getPaymentLogs).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'failed'
        })
      );
    });
  });

  it('filters logs by date range', async () => {
    const user = userEvent.setup();
    render(<PaymentLogs />);

    await waitFor(() => {
      expect(screen.getByText('TXN001')).toBeInTheDocument();
    });

    // Set start date
    const startDateInput = screen.getByLabelText(/start date/i);
    await user.type(startDateInput, '2024-01-15');

    // Set end date
    const endDateInput = screen.getByLabelText(/end date/i);
    await user.type(endDateInput, '2024-01-16');

    await waitFor(() => {
      expect(paymentService.getPaymentLogs).toHaveBeenCalledWith(
        expect.objectContaining({
          startDate: '2024-01-15',
          endDate: '2024-01-16'
        })
      );
    });
  });

  it('searches logs by transaction ID', async () => {
    const user = userEvent.setup();
    render(<PaymentLogs />);

    await waitFor(() => {
      expect(screen.getByText('TXN001')).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(/search by transaction id/i);
    await user.type(searchInput, 'TXN001');

    await waitFor(() => {
      expect(paymentService.getPaymentLogs).toHaveBeenCalledWith(
        expect.objectContaining({
          search: 'TXN001'
        })
      );
    });
  });

  it('displays log levels with appropriate colors', async () => {
    render(<PaymentLogs />);

    await waitFor(() => {
      const errorChips = screen.getAllByText('ERROR');
      expect(errorChips.length).toBe(2);
      
      const infoChips = screen.getAllByText('INFO');
      expect(infoChips.length).toBe(1);
    });
  });

  it('displays source/payment gateway', async () => {
    render(<PaymentLogs />);

    await waitFor(() => {
      const chapaChips = screen.getAllByText(/chapa/i);
      expect(chapaChips.length).toBeGreaterThan(0);
    });
  });

  it('handles pagination', async () => {
    const user = userEvent.setup();
    
    // Mock response with more logs for pagination
    paymentService.getPaymentLogs.mockResolvedValue({
      data: mockLogs,
      total: 25,
      pagination: {
        page: 1,
        limit: 10,
        total: 25
      }
    });

    render(<PaymentLogs />);

    await waitFor(() => {
      expect(screen.getByText('TXN001')).toBeInTheDocument();
    });

    // Check if pagination controls are present
    const nextButton = screen.getByRole('button', { name: /next page/i });
    expect(nextButton).toBeInTheDocument();
  });

  it('refreshes logs when refresh button is clicked', async () => {
    const user = userEvent.setup();
    render(<PaymentLogs />);

    await waitFor(() => {
      expect(screen.getByText('TXN001')).toBeInTheDocument();
    });

    const refreshButton = screen.getByRole('button', { name: /refresh logs/i });
    await user.click(refreshButton);

    await waitFor(() => {
      expect(paymentService.getPaymentLogs).toHaveBeenCalledTimes(2);
    });
  });

  it('displays info alert about payment logs', async () => {
    render(<PaymentLogs />);

    await waitFor(() => {
      const infoAlert = screen.getByText(/payment logs show detailed information/i);
      expect(infoAlert).toBeInTheDocument();
    });
  });

  it('handles empty logs state', async () => {
    paymentService.getPaymentLogs.mockResolvedValue({
      data: [],
      total: 0,
      pagination: {
        page: 1,
        limit: 10,
        total: 0
      }
    });

    render(<PaymentLogs />);

    await waitFor(() => {
      expect(screen.getByText(/no payment logs found/i)).toBeInTheDocument();
    });
  });

  it('handles API error gracefully', async () => {
    paymentService.getPaymentLogs.mockRejectedValue(new Error('API Error'));

    render(<PaymentLogs />);

    await waitFor(() => {
      expect(paymentService.getPaymentLogs).toHaveBeenCalled();
    });

    // Component should still render without crashing
    expect(screen.getByPlaceholderText(/search by transaction id/i)).toBeInTheDocument();
  });

  it('displays error code when available', async () => {
    render(<PaymentLogs />);

    await waitFor(() => {
      expect(screen.getByText(/code: TIMEOUT_ERROR/i)).toBeInTheDocument();
      expect(screen.getByText(/code: AUTH_ERROR/i)).toBeInTheDocument();
    });
  });

  it('displays timestamp in correct format', async () => {
    render(<PaymentLogs />);

    await waitFor(() => {
      // Check that timestamps are displayed (format may vary based on formatDateTime implementation)
      const timestamps = screen.getAllByText(/2024/);
      expect(timestamps.length).toBeGreaterThan(0);
    });
  });

  it('resets to first page when filters change', async () => {
    const user = userEvent.setup();
    
    // Mock initial response
    paymentService.getPaymentLogs.mockResolvedValue({
      data: mockLogs,
      total: 25,
      pagination: {
        page: 2,
        limit: 10,
        total: 25
      }
    });

    render(<PaymentLogs />);

    await waitFor(() => {
      expect(screen.getByText('TXN001')).toBeInTheDocument();
    });

    // Change status filter
    const statusSelect = screen.getByLabelText(/status/i);
    await user.click(statusSelect);
    
    const failedOption = screen.getByRole('option', { name: /failed/i });
    await user.click(failedOption);

    // Should reset to page 1
    await waitFor(() => {
      expect(paymentService.getPaymentLogs).toHaveBeenCalledWith(
        expect.objectContaining({
          page: 1,
          status: 'failed'
        })
      );
    });
  });

  it('displays retry button for failed payments', async () => {
    render(<PaymentLogs />);

    await waitFor(() => {
      expect(screen.getByText('TXN001')).toBeInTheDocument();
    });

    // Should have retry buttons for failed payments
    const retryButtons = screen.getAllByRole('button', { name: /retry failed payment/i });
    expect(retryButtons.length).toBe(2); // Two failed payments in mockLogs
  });

  it('does not display retry button for successful payments', async () => {
    render(<PaymentLogs />);

    await waitFor(() => {
      expect(screen.getByText('TXN002')).toBeInTheDocument();
    });

    // Get all table rows
    const rows = screen.getAllByRole('row');
    
    // Find the row with TXN002 (successful payment)
    const successRow = rows.find(row => {
      const cells = within(row).queryAllByRole('cell');
      return cells.some(cell => cell.textContent.includes('TXN002'));
    });

    // Check that this row doesn't have a retry button
    if (successRow) {
      const retryButton = within(successRow).queryByRole('button', { name: /retry failed payment/i });
      expect(retryButton).not.toBeInTheDocument();
    }
  });

  it('opens confirmation modal when retry button is clicked', async () => {
    const user = userEvent.setup();
    render(<PaymentLogs />);

    await waitFor(() => {
      expect(screen.getByText('TXN001')).toBeInTheDocument();
    });

    // Click retry button for first failed payment
    const retryButtons = screen.getAllByRole('button', { name: /retry failed payment/i });
    await user.click(retryButtons[0]);

    // Check that confirmation modal is displayed
    await waitFor(() => {
      expect(screen.getByText('Retry Failed Payment')).toBeInTheDocument();
      expect(screen.getByText(/are you sure you want to retry the payment/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /retry payment/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
    });
  });

  it('closes confirmation modal when cancel is clicked', async () => {
    const user = userEvent.setup();
    render(<PaymentLogs />);

    await waitFor(() => {
      expect(screen.getByText('TXN001')).toBeInTheDocument();
    });

    // Click retry button
    const retryButtons = screen.getAllByRole('button', { name: /retry failed payment/i });
    await user.click(retryButtons[0]);

    // Wait for modal to appear
    await waitFor(() => {
      expect(screen.getByText('Retry Failed Payment')).toBeInTheDocument();
    });

    // Click cancel button
    const cancelButton = screen.getByRole('button', { name: /cancel/i });
    await user.click(cancelButton);

    // Modal should be closed
    await waitFor(() => {
      expect(screen.queryByText('Retry Failed Payment')).not.toBeInTheDocument();
    });
  });

  it('retries payment when confirmed', async () => {
    const user = userEvent.setup();
    paymentService.retryPayment.mockResolvedValue({ success: true });

    render(<PaymentLogs />);

    await waitFor(() => {
      expect(screen.getByText('TXN001')).toBeInTheDocument();
    });

    // Click retry button
    const retryButtons = screen.getAllByRole('button', { name: /retry failed payment/i });
    await user.click(retryButtons[0]);

    // Wait for modal and confirm
    await waitFor(() => {
      expect(screen.getByText('Retry Failed Payment')).toBeInTheDocument();
    });

    const confirmButton = screen.getByRole('button', { name: /retry payment/i });
    await user.click(confirmButton);

    // Check that retry API was called
    await waitFor(() => {
      expect(paymentService.retryPayment).toHaveBeenCalledWith(1); // ID of first failed payment
    });

    // Modal should be closed
    await waitFor(() => {
      expect(screen.queryByText('Retry Failed Payment')).not.toBeInTheDocument();
    });

    // Logs should be refreshed
    expect(paymentService.getPaymentLogs).toHaveBeenCalledTimes(2);
  });

  it('handles retry payment error', async () => {
    const user = userEvent.setup();
    const errorMessage = 'Payment retry failed';
    paymentService.retryPayment.mockRejectedValue({
      response: { data: { message: errorMessage } }
    });

    render(<PaymentLogs />);

    await waitFor(() => {
      expect(screen.getByText('TXN001')).toBeInTheDocument();
    });

    // Click retry button
    const retryButtons = screen.getAllByRole('button', { name: /retry failed payment/i });
    await user.click(retryButtons[0]);

    // Confirm retry
    await waitFor(() => {
      expect(screen.getByText('Retry Failed Payment')).toBeInTheDocument();
    });

    const confirmButton = screen.getByRole('button', { name: /retry payment/i });
    await user.click(confirmButton);

    // Check that retry API was called
    await waitFor(() => {
      expect(paymentService.retryPayment).toHaveBeenCalled();
    });

    // Modal should still be closed even on error
    await waitFor(() => {
      expect(screen.queryByText('Retry Failed Payment')).not.toBeInTheDocument();
    });
  });

  it('disables retry buttons while retrying', async () => {
    const user = userEvent.setup();
    
    // Make retry take some time
    paymentService.retryPayment.mockImplementation(() => 
      new Promise(resolve => setTimeout(() => resolve({ success: true }), 100))
    );

    render(<PaymentLogs />);

    await waitFor(() => {
      expect(screen.getByText('TXN001')).toBeInTheDocument();
    });

    // Click retry button
    const retryButtons = screen.getAllByRole('button', { name: /retry failed payment/i });
    await user.click(retryButtons[0]);

    // Confirm retry
    await waitFor(() => {
      expect(screen.getByText('Retry Failed Payment')).toBeInTheDocument();
    });

    const confirmButton = screen.getByRole('button', { name: /retry payment/i });
    await user.click(confirmButton);

    // Wait for modal to close
    await waitFor(() => {
      expect(screen.queryByText('Retry Failed Payment')).not.toBeInTheDocument();
    });

    // All retry buttons should be disabled during retry (after modal closes)
    await waitFor(() => {
      const allRetryButtons = screen.getAllByRole('button', { name: /retry failed payment/i });
      allRetryButtons.forEach(button => {
        expect(button).toBeDisabled();
      });
    });

    // Wait for retry to complete
    await waitFor(() => {
      expect(paymentService.retryPayment).toHaveBeenCalled();
    });
  });

  it('displays transaction ID in confirmation modal', async () => {
    const user = userEvent.setup();
    render(<PaymentLogs />);

    await waitFor(() => {
      expect(screen.getByText('TXN001')).toBeInTheDocument();
    });

    // Click retry button for first failed payment
    const retryButtons = screen.getAllByRole('button', { name: /retry failed payment/i });
    await user.click(retryButtons[0]);

    // Check that transaction ID is in the modal message
    await waitFor(() => {
      expect(screen.getByText(/transaction TXN001/i)).toBeInTheDocument();
    });
  });
});
