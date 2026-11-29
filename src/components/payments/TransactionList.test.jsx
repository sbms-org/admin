import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import TransactionList from './TransactionList';
import { paymentService } from '../../services/payments';
import toast from 'react-hot-toast';

// Mock dependencies
vi.mock('../../services/payments');
vi.mock('react-hot-toast');
vi.mock('../../hooks/useDebounce', () => ({
  useDebounce: (value) => value
}));
vi.mock('./TransactionDetailsModal', () => ({
  default: ({ open, transaction, onClose }) => (
    open ? (
      <div data-testid="transaction-details-modal">
        <div>Transaction: {transaction?.chapa_tx_ref || transaction?.id}</div>
        <button onClick={onClose}>Close Modal</button>
      </div>
    ) : null
  )
}));

describe('TransactionList', () => {
  const mockTransactions = [
    {
      id: 1,
      payment_type: 'featured_product',
      chapa_tx_ref: 'TXN-001',
      transaction_id: 'TXN-001',
      amount: 1500.00,
      status: 'completed',
      created_at: '2024-01-15T10:30:00Z',
      featured_product: {
        product_name: 'Product A',
        pharmacy_name: 'Pharmacy 1',
        duration_days: 30,
      },
    },
    {
      id: 2,
      payment_type: 'subscription',
      chapa_tx_ref: 'TXN-002',
      transaction_id: 'TXN-002',
      amount: 2500.50,
      status: 'pending',
      created_at: '2024-01-16T14:20:00Z',
      subscription: {
        subscription_type: 'monthly',
        pharmacy_name: 'Pharmacy 2',
      },
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    paymentService.getTransactions.mockResolvedValue({
      data: mockTransactions,
      total: 2,
    });
  });

  it('renders transaction list with data', async () => {
    render(<TransactionList />);

    await waitFor(() => {
      expect(screen.getByText('TXN-001')).toBeInTheDocument();
      expect(screen.getByText('TXN-002')).toBeInTheDocument();
    });

    expect(screen.getByText('Product A')).toBeInTheDocument();
    expect(screen.getByText('Monthly Plan')).toBeInTheDocument();
  });

  it('displays all required columns', async () => {
    render(<TransactionList />);

    await waitFor(() => {
      expect(screen.getByText('Transaction ID')).toBeInTheDocument();
    });

    const typeElements = screen.getAllByText('Type');
    expect(typeElements.length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Reference')).toBeInTheDocument();
    expect(screen.getByText('Amount')).toBeInTheDocument();
    const statusElements = screen.getAllByText('Status');
    expect(statusElements.length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Date')).toBeInTheDocument();
  });

  it('renders search input', () => {
    render(<TransactionList />);

    const searchInput = screen.getByPlaceholderText(/search by transaction, product, or pharmacy/i);
    expect(searchInput).toBeInTheDocument();
  });

  it('renders type filter dropdown', () => {
    render(<TransactionList />);

    const typeFilter = screen.getByLabelText('Type');
    expect(typeFilter).toBeInTheDocument();
  });

  it('renders status filter dropdown', () => {
    render(<TransactionList />);

    const statusFilter = screen.getByLabelText('Status');
    expect(statusFilter).toBeInTheDocument();
  });

  it('renders Record Payment button', () => {
    render(<TransactionList />);

    const recordButton = screen.getByRole('button', { name: /record payment/i });
    expect(recordButton).toBeInTheDocument();
  });

  it('fetches transactions on mount', async () => {
    render(<TransactionList />);

    await waitFor(() => {
      expect(paymentService.getTransactions).toHaveBeenCalledWith({
        page: 1,
        limit: 10,
        search: '',
        status: undefined,
        type: undefined,
      });
    });
  });

  it('handles search input', async () => {
    render(<TransactionList />);

    const searchInput = screen.getByPlaceholderText(/search by transaction, product, or pharmacy/i);
    fireEvent.change(searchInput, { target: { value: 'TXN-001' } });

    await waitFor(() => {
      expect(paymentService.getTransactions).toHaveBeenCalledWith(
        expect.objectContaining({
          search: 'TXN-001',
        })
      );
    });
  });

  it('handles type filter change', async () => {
    render(<TransactionList />);

    await waitFor(() => {
      expect(screen.getByText('TXN-001')).toBeInTheDocument();
    });

    const typeFilter = screen.getByLabelText('Type');
    fireEvent.mouseDown(typeFilter);

    const featuredOption = await screen.findByRole('option', { name: /featured product/i });
    fireEvent.click(featuredOption);

    await waitFor(() => {
      expect(paymentService.getTransactions).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'featured_product',
        })
      );
    });
  });

  it('handles status filter change', async () => {
    render(<TransactionList />);

    await waitFor(() => {
      expect(screen.getByText('TXN-001')).toBeInTheDocument();
    });

    const statusFilter = screen.getByLabelText('Status');
    fireEvent.mouseDown(statusFilter);

    const completedOption = await screen.findByRole('option', { name: /completed/i });
    fireEvent.click(completedOption);

    await waitFor(() => {
      expect(paymentService.getTransactions).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'completed',
        })
      );
    });
  });

  it('resets to page 1 when filters change', async () => {
    render(<TransactionList />);

    await waitFor(() => {
      expect(screen.getByText('TXN-001')).toBeInTheDocument();
    });

    const statusFilter = screen.getByLabelText('Status');
    fireEvent.mouseDown(statusFilter);

    const pendingOption = await screen.findByRole('option', { name: /pending/i });
    fireEvent.click(pendingOption);

    await waitFor(() => {
      expect(paymentService.getTransactions).toHaveBeenCalledWith(
        expect.objectContaining({
          page: 1,
          status: 'pending',
        })
      );
    });
  });

  it('displays loading state', () => {
    paymentService.getTransactions.mockImplementation(
      () => new Promise(() => {})
    );

    render(<TransactionList />);

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('displays empty message when no transactions', async () => {
    paymentService.getTransactions.mockResolvedValue({
      data: [],
      total: 0,
    });

    render(<TransactionList />);

    await waitFor(() => {
      expect(screen.getByText('No payments found')).toBeInTheDocument();
    });
  });

  it('handles API error gracefully', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    paymentService.getTransactions.mockRejectedValue(new Error('API Error'));

    render(<TransactionList />);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Failed to load transactions');
    });

    consoleError.mockRestore();
  });

  it('formats currency correctly', async () => {
    render(<TransactionList />);

    await waitFor(() => {
      expect(screen.getByText(/ETB 1,500\.00/)).toBeInTheDocument();
      expect(screen.getByText(/ETB 2,500\.50/)).toBeInTheDocument();
    });
  });

  it('displays type chips', async () => {
    render(<TransactionList />);

    await waitFor(() => {
      expect(screen.getByText('Featured Product')).toBeInTheDocument();
      expect(screen.getByText('Subscription')).toBeInTheDocument();
    });
  });

  it('displays transaction status badges', async () => {
    render(<TransactionList />);

    await waitFor(() => {
      expect(screen.getByText('TXN-001')).toBeInTheDocument();
    });

    const statusElements = screen.getAllByText(/completed|pending/i);
    expect(statusElements.length).toBeGreaterThan(0);
  });

  it('handles pagination', async () => {
    render(<TransactionList />);

    await waitFor(() => {
      expect(screen.getByText('TXN-001')).toBeInTheDocument();
    });

    const nextButton = screen.getByRole('button', { name: /go to next page/i });
    expect(nextButton).toBeInTheDocument();
  });

  it('opens transaction details modal when clicking row', async () => {
    render(<TransactionList />);

    await waitFor(() => {
      expect(screen.getByText('TXN-001')).toBeInTheDocument();
    });

    const row = screen.getByText('TXN-001').closest('tr');
    fireEvent.click(row);

    await waitFor(() => {
      expect(screen.getByTestId('transaction-details-modal')).toBeInTheDocument();
    });
  });

  it('opens transaction details modal for second row', async () => {
    render(<TransactionList />);

    await waitFor(() => {
      expect(screen.getByText('TXN-002')).toBeInTheDocument();
    });

    const row = screen.getByText('TXN-002').closest('tr');
    fireEvent.click(row);

    await waitFor(() => {
      expect(screen.getByTestId('transaction-details-modal')).toBeInTheDocument();
    });
  });

  it('closes transaction details modal', async () => {
    render(<TransactionList />);

    await waitFor(() => {
      expect(screen.getByText('TXN-001')).toBeInTheDocument();
    });

    const row = screen.getByText('TXN-001').closest('tr');
    fireEvent.click(row);

    await waitFor(() => {
      expect(screen.getByTestId('transaction-details-modal')).toBeInTheDocument();
    });

    const closeButton = screen.getByText('Close Modal');
    fireEvent.click(closeButton);

    await waitFor(() => {
      expect(screen.queryByTestId('transaction-details-modal')).not.toBeInTheDocument();
    });
  });

  it('handles alternative data structure', async () => {
    paymentService.getTransactions.mockResolvedValue({
      transactions: mockTransactions,
      pagination: { total: 2 },
    });

    render(<TransactionList />);

    await waitFor(() => {
      expect(screen.getByText('TXN-001')).toBeInTheDocument();
    });
  });

  it('handles missing optional fields gracefully', async () => {
    const minimalTransaction = {
      id: 3,
      payment_type: 'featured_product',
      amount: 1000,
      status: 'pending',
      created_at: '2024-01-17T10:00:00Z',
    };

    paymentService.getTransactions.mockResolvedValue({
      data: [minimalTransaction],
      total: 1,
    });

    render(<TransactionList />);

    await waitFor(() => {
      expect(screen.getByText(/ETB 1,000\.00/)).toBeInTheDocument();
    });
  });
});
