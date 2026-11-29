import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import TransactionDetailsModal from './TransactionDetailsModal';

describe('TransactionDetailsModal', () => {
  const mockFeaturedProductTransaction = {
    id: 1,
    payment_type: 'featured_product',
    chapa_tx_ref: 'TXN-12345',
    transaction_id: 'TXN-12345',
    amount: 5000,
    status: 'completed',
    payment_method: 'chapa',
    created_at: '2024-01-15T10:30:00Z',
    featured_product: {
      product_name: 'Product A',
      pharmacy_name: 'Pharmacy 1',
      duration_days: 30,
      start_date: '2024-01-15T00:00:00Z',
      end_date: '2024-02-14T00:00:00Z',
      auto_renew: true,
    },
  };

  const mockSubscriptionTransaction = {
    id: 2,
    payment_type: 'subscription',
    chapa_tx_ref: 'TXN-67890',
    transaction_id: 'TXN-67890',
    amount: 3000,
    status: 'failed',
    payment_method: 'chapa',
    created_at: '2024-01-15T11:00:00Z',
    subscription: {
      pharmacy_name: 'Pharmacy 2',
      subscription_type: 'monthly',
      start_date: '2024-01-15T00:00:00Z',
      end_date: '2024-02-14T00:00:00Z',
      auto_renew: true,
      renewal_count: 0,
    },
  };

  const defaultProps = {
    open: true,
    transaction: mockFeaturedProductTransaction,
    onClose: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render modal when open', () => {
      render(<TransactionDetailsModal {...defaultProps} />);
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('Transaction Details')).toBeInTheDocument();
    });

    it('should not render modal when open but no transaction', () => {
      render(<TransactionDetailsModal {...defaultProps} transaction={null} />);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('should not render modal when closed', () => {
      render(<TransactionDetailsModal {...defaultProps} open={false} />);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  describe('Transaction Information Display', () => {
    it('should display transaction ID', () => {
      render(<TransactionDetailsModal {...defaultProps} />);
      expect(screen.getByText('TXN-12345')).toBeInTheDocument();
    });

    it('should display transaction amount', () => {
      render(<TransactionDetailsModal {...defaultProps} />);
      expect(screen.getByText(/5,000\.00/)).toBeInTheDocument();
    });

    it('should display transaction status', () => {
      render(<TransactionDetailsModal {...defaultProps} />);
      expect(screen.getByRole('status', { name: /completed/i })).toBeInTheDocument();
    });

    it('should display payment method', () => {
      render(<TransactionDetailsModal {...defaultProps} />);
      expect(screen.getByText('chapa')).toBeInTheDocument();
    });

    it('should display transaction type', () => {
      render(<TransactionDetailsModal {...defaultProps} />);
      expect(screen.getByText('Featured Product')).toBeInTheDocument();
    });

    it('should display transaction date', () => {
      render(<TransactionDetailsModal {...defaultProps} />);
      const dateElements = screen.getAllByText(/2024/);
      expect(dateElements.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('Featured Product Details', () => {
    beforeEach(() => {
      render(<TransactionDetailsModal {...defaultProps} />);
    });

    it('should display Featured Product Details section', () => {
      expect(screen.getByText('Featured Product Details')).toBeInTheDocument();
    });

    it('should display product name', () => {
      expect(screen.getByText('Product A')).toBeInTheDocument();
    });

    it('should display pharmacy name', () => {
      expect(screen.getByText('Pharmacy 1')).toBeInTheDocument();
    });

    it('should display duration', () => {
      expect(screen.getByText('30 days')).toBeInTheDocument();
    });

    it('should display auto-renew chip', () => {
      expect(screen.getByText('Auto-Renew Enabled')).toBeInTheDocument();
    });
  });

  describe('Subscription Details', () => {
    beforeEach(() => {
      render(
        <TransactionDetailsModal
          open={true}
          transaction={mockSubscriptionTransaction}
          onClose={vi.fn()}
        />
      );
    });

    it('should display Subscription Details section', () => {
      expect(screen.getByText('Subscription Details')).toBeInTheDocument();
    });

    it('should display pharmacy name', () => {
      expect(screen.getByText('Pharmacy 2')).toBeInTheDocument();
    });

    it('should display plan type', () => {
      expect(screen.getByText('Monthly')).toBeInTheDocument();
    });

    it('should display auto-renew status', () => {
      expect(screen.getByText('Enabled')).toBeInTheDocument();
    });

    it('should display transaction type as Subscription', () => {
      expect(screen.getByText('Subscription')).toBeInTheDocument();
    });
  });

  describe('Status Display', () => {
    it('should display success alert for completed transactions', () => {
      render(<TransactionDetailsModal {...defaultProps} />);
      expect(screen.getByText('Transaction completed successfully')).toBeInTheDocument();
    });

    it('should display failure alert for failed transactions', () => {
      render(
        <TransactionDetailsModal
          open={true}
          transaction={mockSubscriptionTransaction}
          onClose={vi.fn()}
        />
      );
      expect(screen.getByText('Transaction failed')).toBeInTheDocument();
    });
  });

  describe('Modal Interactions', () => {
    it('should call onClose when close button is clicked', async () => {
      const user = userEvent.setup();
      const onClose = vi.fn();
      render(
        <TransactionDetailsModal
          open={true}
          transaction={mockFeaturedProductTransaction}
          onClose={onClose}
        />
      );

      const closeButton = screen.getByLabelText('close');
      await user.click(closeButton);

      expect(onClose).toHaveBeenCalled();
    });

    it('should call onClose when Close button in actions is clicked', async () => {
      const user = userEvent.setup();
      const onClose = vi.fn();
      render(
        <TransactionDetailsModal
          open={true}
          transaction={mockFeaturedProductTransaction}
          onClose={onClose}
        />
      );

      const closeButton = screen.getByRole('button', { name: 'Close' });
      await user.click(closeButton);

      expect(onClose).toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA labels', () => {
      render(<TransactionDetailsModal {...defaultProps} />);
      expect(screen.getByRole('dialog')).toHaveAttribute(
        'aria-labelledby',
        'transaction-details-dialog-title'
      );
    });

    it('should have accessible close button', () => {
      render(<TransactionDetailsModal {...defaultProps} />);
      expect(screen.getByLabelText('close')).toBeInTheDocument();
    });
  });
});
