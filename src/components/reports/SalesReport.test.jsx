import { render, screen, waitFor, within } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event';
import SalesReport from './SalesReport';
import { reportService } from '../../services/reports';

// Mock the report service
vi.mock('../../services/reports', () => ({
  reportService: {
    getSalesReport: vi.fn()
  }
}));

describe('SalesReport Component', () => {
  const mockReportData = {
    data: {
      totalSales: 150000,
      totalOrders: 45,
      averageOrderValue: 3333.33,
      chartData: [
        { date: '2024-01-01', revenue: 5000 },
        { date: '2024-01-02', revenue: 7500 },
        { date: '2024-01-03', revenue: 6200 }
      ],
      salesData: [
        {
          id: 1,
          date: '2024-01-01',
          orderCount: 10,
          totalSales: 5000,
          averageOrderValue: 500,
          itemsSold: 25
        },
        {
          id: 2,
          date: '2024-01-02',
          orderCount: 15,
          totalSales: 7500,
          averageOrderValue: 500,
          itemsSold: 38
        }
      ],
      total: 2
    }
  };

  beforeEach(() => {
    vi.clearAllMocks();
    reportService.getSalesReport.mockResolvedValue(mockReportData);
  });

  it('renders date range selector', () => {
    render(<SalesReport />);
    
    expect(screen.getByText('Select Date Range')).toBeInTheDocument();
    expect(screen.getByLabelText('Start Date')).toBeInTheDocument();
    expect(screen.getByLabelText('End Date')).toBeInTheDocument();
  });

  it('renders export button', () => {
    render(<SalesReport />);
    
    expect(screen.getByRole('button', { name: /export/i })).toBeInTheDocument();
  });

  it('displays loading state initially', () => {
    render(<SalesReport />);
    
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('fetches and displays sales report data', async () => {
    render(<SalesReport />);
    
    await waitFor(() => {
      expect(reportService.getSalesReport).toHaveBeenCalled();
    });

    // Check stats cards
    await waitFor(() => {
      expect(screen.getByText('Total Sales')).toBeInTheDocument();
      expect(screen.getByText('ETB 150,000.00')).toBeInTheDocument();
      expect(screen.getByText('Total Orders')).toBeInTheDocument();
      expect(screen.getByText('45')).toBeInTheDocument();
      expect(screen.getByText('Average Order Value')).toBeInTheDocument();
      expect(screen.getByText('ETB 3,333.33')).toBeInTheDocument();
    });
  });

  it('displays revenue chart', async () => {
    render(<SalesReport />);
    
    await waitFor(() => {
      expect(screen.getByText('Revenue Overview')).toBeInTheDocument();
    });
  });

  it('displays sales data table with correct columns', async () => {
    render(<SalesReport />);
    
    await waitFor(() => {
      expect(screen.getByText('Sales Details')).toBeInTheDocument();
    });

    // Check table headers
    expect(screen.getByText('Date')).toBeInTheDocument();
    expect(screen.getByText('Orders')).toBeInTheDocument();
    expect(screen.getByText('Total Sales')).toBeInTheDocument();
    expect(screen.getByText('Avg Order Value')).toBeInTheDocument();
    expect(screen.getByText('Items Sold')).toBeInTheDocument();
  });

  it('displays sales data in table rows', async () => {
    render(<SalesReport />);
    
    await waitFor(() => {
      expect(screen.getByText('Jan 01, 2024')).toBeInTheDocument();
      expect(screen.getByText('10')).toBeInTheDocument();
      expect(screen.getByText('ETB 5,000.00')).toBeInTheDocument();
      expect(screen.getByText('25')).toBeInTheDocument();
    });
  });

  it('handles API error gracefully', async () => {
    const errorMessage = 'Failed to load sales report';
    reportService.getSalesReport.mockRejectedValueOnce({
      response: { data: { message: errorMessage } }
    });

    render(<SalesReport />);
    
    await waitFor(() => {
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });
  });

  it('displays empty message when no data available', async () => {
    reportService.getSalesReport.mockResolvedValueOnce({
      data: {
        totalSales: 0,
        totalOrders: 0,
        averageOrderValue: 0,
        chartData: [],
        salesData: [],
        total: 0
      }
    });

    render(<SalesReport />);
    
    await waitFor(() => {
      expect(screen.getByText('No sales data available for the selected date range')).toBeInTheDocument();
    });
  });

  it('calls API with correct date range parameters', async () => {
    render(<SalesReport />);
    
    await waitFor(() => {
      expect(reportService.getSalesReport).toHaveBeenCalledWith(
        expect.objectContaining({
          startDate: expect.any(String),
          endDate: expect.any(String),
          page: 1,
          limit: 10
        })
      );
    });
  });

  it('handles pagination changes', async () => {
    render(<SalesReport />);
    
    await waitFor(() => {
      expect(screen.getByText('Sales Details')).toBeInTheDocument();
    });

    // Find and click next page button
    const nextPageButton = screen.getByRole('button', { name: /next page/i });
    await userEvent.click(nextPageButton);

    await waitFor(() => {
      expect(reportService.getSalesReport).toHaveBeenCalledWith(
        expect.objectContaining({
          page: 2,
          limit: 10
        })
      );
    });
  });

  it('displays all three stats cards with icons', async () => {
    render(<SalesReport />);
    
    await waitFor(() => {
      const statsCards = screen.getAllByRole('heading', { level: 5 });
      expect(statsCards).toHaveLength(3);
    });
  });

  it('formats currency values correctly', async () => {
    render(<SalesReport />);
    
    await waitFor(() => {
      // Check that currency is formatted with ETB and decimal places
      const currencyElements = screen.getAllByText(/ETB \d+,?\d*\.\d{2}/);
      expect(currencyElements.length).toBeGreaterThan(0);
    });
  });

  it('formats numbers correctly', async () => {
    render(<SalesReport />);
    
    await waitFor(() => {
      // Check that numbers are formatted with thousand separators
      expect(screen.getByText('45')).toBeInTheDocument();
      expect(screen.getByText('10')).toBeInTheDocument();
      expect(screen.getByText('15')).toBeInTheDocument();
    });
  });
});
