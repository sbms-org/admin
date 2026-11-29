import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import SellerPerformance from './SellerPerformance';
import { reportService } from '../../services/reports';

// Mock services
vi.mock('../../services/reports');

// Mock MUI icons to avoid rendering issues
vi.mock('@mui/icons-material', () => ({
  Store: () => <div>StoreIcon</div>,
  AttachMoney: () => <div>AttachMoneyIcon</div>,
  TrendingUp: () => <div>TrendingUpIcon</div>,
  AccountBalance: () => <div>AccountBalanceIcon</div>
}));

// Mock the child components
vi.mock('../common/DataTable', () => ({
  default: ({ columns, data, emptyMessage, loading }) => (
    <div data-testid="data-table">
      {loading ? (
        <div>Loading table...</div>
      ) : data.length === 0 ? (
        <div>{emptyMessage}</div>
      ) : (
        <table>
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.id}>{col.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, idx) => (
              <tr key={idx}>
                {columns.map((col) => (
                  <td key={col.id}>
                    {col.render ? col.render(row) : row[col.id]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}));

vi.mock('../common/ExportButtons', () => ({
  default: ({ disabled }) => (
    <button disabled={disabled}>Export</button>
  )
}));

// Mock formatters
vi.mock('../../utils/formatters', () => ({
  formatCurrency: (value) => `ETB ${value.toFixed(2)}`,
  formatNumber: (value) => value.toLocaleString(),
  formatDate: (date) => new Date(date).toLocaleDateString()
}));

describe('SellerPerformance', () => {
  const mockReportData = {
    totalSellers: 50,
    totalRevenue: 500000,
    totalCommission: 50000,
    pendingPayouts: 25000,
    topSellers: [
      {
        id: 1,
        businessName: 'Tech Store',
        ownerName: 'John Doe',
        logo: 'https://example.com/logo1.jpg',
        totalRevenue: 100000,
        totalOrders: 500,
        productsSold: 1200,
        averageRating: 4.5
      }
    ],
    topSellersTotal: 1,
    sellerRatings: [
      {
        id: 1,
        businessName: 'Tech Store',
        ownerName: 'John Doe',
        logo: 'https://example.com/logo1.jpg',
        averageRating: 4.5,
        totalReviews: 100,
        positiveReviews: 85,
        status: 'active'
      }
    ],
    ratingsTotal: 1,
    payoutHistory: [
      {
        id: 1,
        businessName: 'Tech Store',
        ownerName: 'John Doe',
        logo: 'https://example.com/logo1.jpg',
        payoutDate: '2024-01-15',
        amount: 10000,
        commission: 1000,
        commissionRate: 10,
        netAmount: 9000,
        status: 'completed'
      }
    ],
    payoutTotal: 1
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders loading state initially', () => {
    reportService.getSellerPerformance.mockImplementation(() => new Promise(() => {}));
    
    render(<SellerPerformance />);
    
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('fetches and displays seller performance data', async () => {
    reportService.getSellerPerformance.mockResolvedValue({
      data: mockReportData
    });
    
    render(<SellerPerformance />);
    
    await waitFor(() => {
      expect(reportService.getSellerPerformance).toHaveBeenCalled();
    });
    
    expect(screen.getByText('Total Sellers')).toBeInTheDocument();
    expect(screen.getByText('50')).toBeInTheDocument();
  });

  it('displays top sellers by revenue', async () => {
    reportService.getSellerPerformance.mockResolvedValue({
      data: mockReportData
    });
    
    render(<SellerPerformance />);
    
    await waitFor(() => {
      expect(screen.getByText('Top Sellers by Revenue')).toBeInTheDocument();
    });
    
    expect(screen.getByText('Tech Store')).toBeInTheDocument();
    expect(screen.getByText('John Doe')).toBeInTheDocument();
  });

  it('displays seller ratings section', async () => {
    reportService.getSellerPerformance.mockResolvedValue({
      data: mockReportData
    });
    
    render(<SellerPerformance />);
    
    await waitFor(() => {
      expect(screen.getByText('Seller Ratings')).toBeInTheDocument();
    });
  });

  it('displays payout history section', async () => {
    reportService.getSellerPerformance.mockResolvedValue({
      data: mockReportData
    });
    
    render(<SellerPerformance />);
    
    await waitFor(() => {
      expect(screen.getByText('Payout History')).toBeInTheDocument();
    });
  });

  it('displays error message when fetch fails', async () => {
    const errorMessage = 'Failed to load seller performance data';
    reportService.getSellerPerformance.mockRejectedValue({
      response: { data: { message: errorMessage } }
    });
    
    render(<SellerPerformance />);
    
    await waitFor(() => {
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });
  });

  it('displays empty message when no data available', async () => {
    reportService.getSellerPerformance.mockResolvedValue({
      data: {
        totalSellers: 0,
        totalRevenue: 0,
        totalCommission: 0,
        pendingPayouts: 0,
        topSellers: [],
        topSellersTotal: 0,
        sellerRatings: [],
        ratingsTotal: 0,
        payoutHistory: [],
        payoutTotal: 0
      }
    });
    
    render(<SellerPerformance />);
    
    await waitFor(() => {
      expect(screen.getByText('No top sellers data available')).toBeInTheDocument();
    });
  });

  it('renders export buttons', async () => {
    reportService.getSellerPerformance.mockResolvedValue({
      data: mockReportData
    });
    
    render(<SellerPerformance />);
    
    await waitFor(() => {
      const exportButtons = screen.getAllByRole('button', { name: /export/i });
      expect(exportButtons.length).toBeGreaterThan(0);
    });
  });

  it('displays all stats cards', async () => {
    reportService.getSellerPerformance.mockResolvedValue({
      data: mockReportData
    });
    
    render(<SellerPerformance />);
    
    await waitFor(() => {
      expect(screen.getByText('Total Sellers')).toBeInTheDocument();
      expect(screen.getByText('Total Revenue')).toBeInTheDocument();
      expect(screen.getByText('Total Commission')).toBeInTheDocument();
      expect(screen.getByText('Pending Payouts')).toBeInTheDocument();
    });
  });

  it('calls API with correct pagination parameters', async () => {
    reportService.getSellerPerformance.mockResolvedValue({
      data: mockReportData
    });
    
    render(<SellerPerformance />);
    
    await waitFor(() => {
      expect(reportService.getSellerPerformance).toHaveBeenCalledWith(
        expect.objectContaining({
          topSellersPage: 1,
          topSellersLimit: 10,
          ratingsPage: 1,
          ratingsLimit: 10,
          payoutPage: 1,
          payoutLimit: 10
        })
      );
    });
  });
});
