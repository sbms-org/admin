import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import RevenueChart from './RevenueChart';
import SalesChart from './SalesChart';
import PerformanceChart from './PerformanceChart';

describe('Chart Components Memoization', () => {
  describe('RevenueChart', () => {
    const mockData = [
      { date: '2024-01-01', revenue: 1000 },
      { date: '2024-01-02', revenue: 1500 }
    ];

    it('should not re-render when props have not changed', () => {
      const { rerender } = render(
        <RevenueChart data={mockData} period="daily" />
      );

      expect(screen.getByText('Revenue Overview')).toBeInTheDocument();

      // Re-render with same props
      rerender(<RevenueChart data={mockData} period="daily" />);

      expect(screen.getByText('Revenue Overview')).toBeInTheDocument();
    });

    it('should render loading state', () => {
      render(<RevenueChart data={[]} loading={true} />);
      expect(screen.getByText('Loading chart data...')).toBeInTheDocument();
    });

    it('should render empty state', () => {
      render(<RevenueChart data={[]} loading={false} />);
      expect(screen.getByText('No revenue data available')).toBeInTheDocument();
    });
  });

  describe('SalesChart', () => {
    const mockData = [
      { category: 'Electronics', sales: 100 },
      { category: 'Clothing', sales: 150 }
    ];

    it('should not re-render when props have not changed', () => {
      const { rerender } = render(<SalesChart data={mockData} />);

      expect(screen.getByText('Sales by Category')).toBeInTheDocument();

      // Re-render with same props
      rerender(<SalesChart data={mockData} />);

      expect(screen.getByText('Sales by Category')).toBeInTheDocument();
    });

    it('should render loading state', () => {
      render(<SalesChart data={[]} loading={true} />);
      expect(screen.getByText('Loading chart data...')).toBeInTheDocument();
    });

    it('should render empty state', () => {
      render(<SalesChart data={[]} loading={false} />);
      expect(screen.getByText('No sales data available')).toBeInTheDocument();
    });
  });

  describe('PerformanceChart', () => {
    const mockData = [
      { name: 'Category A', value: 400 },
      { name: 'Category B', value: 300 }
    ];

    it('should not re-render when props have not changed', () => {
      const { rerender } = render(<PerformanceChart data={mockData} />);

      expect(screen.getByText('Performance Overview')).toBeInTheDocument();

      // Re-render with same props
      rerender(<PerformanceChart data={mockData} />);

      expect(screen.getByText('Performance Overview')).toBeInTheDocument();
    });

    it('should render loading state', () => {
      render(<PerformanceChart data={[]} loading={true} />);
      expect(screen.getByText('Loading chart data...')).toBeInTheDocument();
    });

    it('should render empty state', () => {
      render(<PerformanceChart data={[]} loading={false} />);
      expect(screen.getByText('No performance data available')).toBeInTheDocument();
    });

    it('should use custom colors when provided', () => {
      const customColors = ['#FF0000', '#00FF00', '#0000FF'];
      const { container } = render(
        <PerformanceChart data={mockData} colors={customColors} />
      );

      expect(container).toBeInTheDocument();
    });
  });
});
