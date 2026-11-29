import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import SalesChart from './SalesChart';

describe('SalesChart', () => {
  const mockData = [
    { category: 'Electronics', sales: 1500 },
    { category: 'Clothing', sales: 2300 },
    { category: 'Books', sales: 800 },
    { category: 'Home & Garden', sales: 1200 }
  ];

  it('renders the chart title', () => {
    render(<SalesChart data={mockData} />);
    expect(screen.getByText('Sales by Category')).toBeInTheDocument();
  });

  it('displays loading state', () => {
    render(<SalesChart data={[]} loading={true} />);
    expect(screen.getByText('Loading chart data...')).toBeInTheDocument();
  });

  it('displays empty state when no data', () => {
    render(<SalesChart data={[]} />);
    expect(screen.getByText('No sales data available')).toBeInTheDocument();
  });

  it('renders with custom height', () => {
    const { container } = render(<SalesChart data={mockData} height={400} />);
    const responsiveContainer = container.querySelector('.recharts-responsive-container');
    expect(responsiveContainer).toBeInTheDocument();
  });

  it('renders with default height when not specified', () => {
    const { container } = render(<SalesChart data={mockData} />);
    const responsiveContainer = container.querySelector('.recharts-responsive-container');
    expect(responsiveContainer).toBeInTheDocument();
  });
});
