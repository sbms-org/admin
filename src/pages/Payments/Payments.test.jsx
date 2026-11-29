import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Payments from './Payments';
import { paymentService } from '../../services/payments';

// Mock dependencies
vi.mock('../../services/payments');
vi.mock('react-hot-toast');

// Mock useDebounce hook
vi.mock('../../hooks/useDebounce', () => ({
  useDebounce: (value) => value
}));

// Mock RecordPaymentModal
vi.mock('../../components/payments/RecordPaymentModal', () => ({
  default: ({ open }) => (open ? <div data-testid="record-payment-modal" /> : null),
}));

describe('Payments Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    // Mock transactions API
    paymentService.getTransactions = vi.fn().mockResolvedValue({
      data: [],
      total: 0,
      pagination: { page: 1, limit: 10, total: 0 }
    });
    
    // Mock payment logs API
    paymentService.getPaymentLogs = vi.fn().mockResolvedValue({
      data: [],
      total: 0,
      pagination: { page: 1, limit: 10, total: 0 }
    });
  });

  it('renders payment management title', () => {
    render(<Payments />);
    expect(screen.getByText('Payment Management')).toBeInTheDocument();
  });

  it('renders all three tabs', () => {
    render(<Payments />);
    expect(screen.getByRole('tab', { name: /transactions/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /payment logs/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /chapa configuration/i })).toBeInTheDocument();
  });

  it('displays Transactions tab content by default', async () => {
    render(<Payments />);
    
    await waitFor(() => {
      expect(paymentService.getTransactions).toHaveBeenCalled();
    });
  });

  it('switches to Payment Logs tab when clicked', async () => {
    render(<Payments />);
    
    const paymentLogsTab = screen.getByRole('tab', { name: /payment logs/i });
    fireEvent.click(paymentLogsTab);
    
    await waitFor(() => {
      expect(paymentService.getPaymentLogs).toHaveBeenCalled();
    });
    
    // Check that PaymentLogs component is rendered
    expect(screen.getByPlaceholderText(/search by transaction id/i)).toBeInTheDocument();
  });

  it('switches to Chapa Configuration tab when clicked', () => {
    render(<Payments />);
    
    const chapaConfigTab = screen.getByRole('tab', { name: /chapa configuration/i });
    fireEvent.click(chapaConfigTab);
    
    expect(screen.getByText('Chapa Payment Gateway Configuration')).toBeInTheDocument();
  });

  it('maintains active tab state correctly', () => {
    render(<Payments />);
    
    // Click Payment Logs tab
    const paymentLogsTab = screen.getByRole('tab', { name: /payment logs/i });
    fireEvent.click(paymentLogsTab);
    expect(paymentLogsTab).toHaveAttribute('aria-selected', 'true');
    
    // Click Chapa Configuration tab
    const chapaConfigTab = screen.getByRole('tab', { name: /chapa configuration/i });
    fireEvent.click(chapaConfigTab);
    expect(chapaConfigTab).toHaveAttribute('aria-selected', 'true');
    expect(paymentLogsTab).toHaveAttribute('aria-selected', 'false');
    
    // Click back to Transactions tab
    const transactionsTab = screen.getByRole('tab', { name: /transactions/i });
    fireEvent.click(transactionsTab);
    expect(transactionsTab).toHaveAttribute('aria-selected', 'true');
    expect(chapaConfigTab).toHaveAttribute('aria-selected', 'false');
  });
});
