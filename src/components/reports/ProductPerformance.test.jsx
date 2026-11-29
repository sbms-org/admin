import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import ProductPerformance from './ProductPerformance';
import { reportService } from '../../services/reports';

// Mock the services
vi.mock('../../services/reports');

// Mock MUI icons to avoid rendering issues
vi.mock('@mui/icons-material', () => ({
  TrendingUp: () => <div>TrendingUpIcon</div>,
  Inventory: () => <div>InventoryIcon</div>,
  Visibility: () => <div>VisibilityIcon</div>,
  Warning: () => <div>WarningIcon</div>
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
  default: ({ filename, disabled }) => (
    <button data-testid={`export-${filename}`} disabled={disabled}>
      Export
    </button>
  )
}));

describe('ProductPerformance Component', () => {
  const mockReportData = {
    totalProducts: 150,
    lowStockCount: 12,
    totalViews: 45000,
    topSelling: [
      {
        id: 1,
        name: 'Product A',
        sku: 'SKU-001',
        image: '/images/product-a.jpg',
        category: 'Electronics',
        unitsSold: 250,
        revenue: 125000,
        stock: 50
      },
      {
        id: 2,
        name: 'Product B',
        sku: 'SKU-002',
        image: '/images/product-b.jpg',
        category: 'Clothing',
        unitsSold: 180,
        revenue: 90000,
        stock: 30
      }
    ],
    topSellingTotal: 2,
    lowStock: [
      {
        id: 3,
        name: 'Product C',
        sku: 'SKU-003',
        image: '/images/product-c.jpg',
        stock: 5,
        minStock: 20,
        price: 500
      },
      {
        id: 4,
        name: 'Product D',
        sku: 'SKU-004',
        image: '/images/product-d.jpg',
        stock: 0,
        minStock: 10,
        price: 750
      }
    ],
    lowStockTotal: 2,
    mostViewed: [
      {
        id: 5,
        name: 'Product E',
        sku: 'SKU-005',
        image: '/images/product-e.jpg',
        views: 5000,
        unitsSold: 100,
        revenue: 50000
      },
      {
        id: 6,
        name: 'Product F',
        sku: 'SKU-006',
        image: '/images/product-f.jpg',
        views: 3500,
        unitsSold: 70,
        revenue: 35000
      }
    ],
    mostViewedTotal: 2
  };

  beforeEach(() => {
    vi.clearAllMocks();
    reportService.getProductPerformance = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders loading state initially', () => {
    reportService.getProductPerformance.mockImplementation(
      () => new Promise(() => {}) // Never resolves
    );

    render(<ProductPerformance />);

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('fetches and displays product performance data', async () => {
    reportService.getProductPerformance.mockResolvedValue({
      data: mockReportData
    });

    render(<ProductPerformance />);

    await waitFor(() => {
      expect(reportService.getProductPerformance).toHaveBeenCalled();
    });

    // Check stats cards
    expect(screen.getByText('Total Products')).toBeInTheDocument();
    expect(screen.getByText('150')).toBeInTheDocument();
    expect(screen.getByText('Low Stock Alerts')).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('Total Views')).toBeInTheDocument();
    expect(screen.getByText('45,000')).toBeInTheDocument();
  });

  it('displays top selling products table', async () => {
    reportService.getProductPerformance.mockResolvedValue({
      data: mockReportData
    });

    render(<ProductPerformance />);

    await waitFor(() => {
      expect(screen.getByText('Top Selling Products')).toBeInTheDocument();
    });

    expect(screen.getByText('Product A')).toBeInTheDocument();
    expect(screen.getByText('SKU: SKU-001')).toBeInTheDocument();
    expect(screen.getByText('Product B')).toBeInTheDocument();
    expect(screen.getByText('SKU: SKU-002')).toBeInTheDocument();
  });

  it('displays low stock alerts table', async () => {
    reportService.getProductPerformance.mockResolvedValue({
      data: mockReportData
    });

    render(<ProductPerformance />);

    await waitFor(() => {
      expect(screen.getByText('Low Stock Alerts')).toBeInTheDocument();
    });

    expect(screen.getByText('Product C')).toBeInTheDocument();
    expect(screen.getByText('SKU: SKU-003')).toBeInTheDocument();
    expect(screen.getByText('Product D')).toBeInTheDocument();
    expect(screen.getByText('SKU: SKU-004')).toBeInTheDocument();
  });

  it('displays most viewed products table', async () => {
    reportService.getProductPerformance.mockResolvedValue({
      data: mockReportData
    });

    render(<ProductPerformance />);

    await waitFor(() => {
      expect(screen.getByText('Most Viewed Products')).toBeInTheDocument();
    });

    expect(screen.getByText('Product E')).toBeInTheDocument();
    expect(screen.getByText('SKU: SKU-005')).toBeInTheDocument();
    expect(screen.getByText('Product F')).toBeInTheDocument();
    expect(screen.getByText('SKU: SKU-006')).toBeInTheDocument();
  });

  it('displays export buttons for each table', async () => {
    reportService.getProductPerformance.mockResolvedValue({
      data: mockReportData
    });

    render(<ProductPerformance />);

    await waitFor(() => {
      expect(screen.getByTestId('export-top-selling-products')).toBeInTheDocument();
    });

    expect(screen.getByTestId('export-low-stock-products')).toBeInTheDocument();
    expect(screen.getByTestId('export-most-viewed-products')).toBeInTheDocument();
  });

  it('calculates conversion rate correctly for most viewed products', async () => {
    reportService.getProductPerformance.mockResolvedValue({
      data: mockReportData
    });

    render(<ProductPerformance />);

    await waitFor(() => {
      expect(screen.getByText('Most Viewed Products')).toBeInTheDocument();
    });

    // Product E: 100 sold / 5000 views = 2%
    expect(screen.getByText('2.00%')).toBeInTheDocument();
    // Product F: 70 sold / 3500 views = 2%
    expect(screen.getByText('2.00%')).toBeInTheDocument();
  });

  it('displays low stock status chips correctly', async () => {
    reportService.getProductPerformance.mockResolvedValue({
      data: mockReportData
    });

    render(<ProductPerformance />);

    await waitFor(() => {
      expect(screen.getByText('Low Stock Alerts')).toBeInTheDocument();
    });

    // Product D has 0 stock
    expect(screen.getByText('Out of Stock')).toBeInTheDocument();
    // Product C has low stock
    expect(screen.getByText('Low Stock')).toBeInTheDocument();
  });

  it('handles API error gracefully', async () => {
    const errorMessage = 'Failed to load product performance data';
    reportService.getProductPerformance.mockRejectedValue({
      response: { data: { message: errorMessage } }
    });

    render(<ProductPerformance />);

    await waitFor(() => {
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });
  });

  it('displays empty state when no data is available', async () => {
    reportService.getProductPerformance.mockResolvedValue({
      data: {
        totalProducts: 0,
        lowStockCount: 0,
        totalViews: 0,
        topSelling: [],
        topSellingTotal: 0,
        lowStock: [],
        lowStockTotal: 0,
        mostViewed: [],
        mostViewedTotal: 0
      }
    });

    render(<ProductPerformance />);

    await waitFor(() => {
      expect(screen.getByText('No top selling products data available')).toBeInTheDocument();
    });

    expect(screen.getByText('No low stock products')).toBeInTheDocument();
    expect(screen.getByText('No most viewed products data available')).toBeInTheDocument();
  });

  it('formats currency values correctly', async () => {
    reportService.getProductPerformance.mockResolvedValue({
      data: mockReportData
    });

    render(<ProductPerformance />);

    await waitFor(() => {
      expect(screen.getByText('Top Selling Products')).toBeInTheDocument();
    });

    // Check if revenue is formatted as currency
    expect(screen.getByText(/ETB 125,000/)).toBeInTheDocument();
    expect(screen.getByText(/ETB 90,000/)).toBeInTheDocument();
  });

  it('formats number values correctly', async () => {
    reportService.getProductPerformance.mockResolvedValue({
      data: mockReportData
    });

    render(<ProductPerformance />);

    await waitFor(() => {
      expect(screen.getByText('150')).toBeInTheDocument();
    });

    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('45,000')).toBeInTheDocument();
  });

  it('disables export buttons when loading', () => {
    reportService.getProductPerformance.mockImplementation(
      () => new Promise(() => {}) // Never resolves
    );

    render(<ProductPerformance />);

    // Export buttons should not be visible during initial load
    expect(screen.queryByTestId('export-top-selling-products')).not.toBeInTheDocument();
  });

  it('disables export buttons when no data', async () => {
    reportService.getProductPerformance.mockResolvedValue({
      data: {
        totalProducts: 0,
        lowStockCount: 0,
        totalViews: 0,
        topSelling: [],
        topSellingTotal: 0,
        lowStock: [],
        lowStockTotal: 0,
        mostViewed: [],
        mostViewedTotal: 0
      }
    });

    render(<ProductPerformance />);

    await waitFor(() => {
      const exportButtons = screen.getAllByRole('button', { name: /export/i });
      exportButtons.forEach(button => {
        expect(button).toBeDisabled();
      });
    });
  });

  it('displays product images with fallback icons', async () => {
    reportService.getProductPerformance.mockResolvedValue({
      data: mockReportData
    });

    render(<ProductPerformance />);

    await waitFor(() => {
      expect(screen.getByText('Product A')).toBeInTheDocument();
    });

    // Check that images are rendered (via Avatar components)
    const images = screen.getAllByRole('img');
    expect(images.length).toBeGreaterThan(0);
  });

  it('includes all required columns in top selling products table', async () => {
    reportService.getProductPerformance.mockResolvedValue({
      data: mockReportData
    });

    render(<ProductPerformance />);

    await waitFor(() => {
      expect(screen.getByText('Product')).toBeInTheDocument();
    });

    expect(screen.getByText('Category')).toBeInTheDocument();
    expect(screen.getByText('Units Sold')).toBeInTheDocument();
    expect(screen.getByText('Revenue')).toBeInTheDocument();
    expect(screen.getByText('Current Stock')).toBeInTheDocument();
  });

  it('includes all required columns in low stock table', async () => {
    reportService.getProductPerformance.mockResolvedValue({
      data: mockReportData
    });

    render(<ProductPerformance />);

    await waitFor(() => {
      expect(screen.getByText('Low Stock Alerts')).toBeInTheDocument();
    });

    expect(screen.getByText('Current Stock')).toBeInTheDocument();
    expect(screen.getByText('Min Stock')).toBeInTheDocument();
    expect(screen.getByText('Price')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
  });

  it('includes all required columns in most viewed table', async () => {
    reportService.getProductPerformance.mockResolvedValue({
      data: mockReportData
    });

    render(<ProductPerformance />);

    await waitFor(() => {
      expect(screen.getByText('Most Viewed Products')).toBeInTheDocument();
    });

    expect(screen.getByText('Views')).toBeInTheDocument();
    expect(screen.getByText('Conversion Rate')).toBeInTheDocument();
  });
});
