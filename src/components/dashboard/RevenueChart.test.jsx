import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import RevenueChart from './RevenueChart';

describe('RevenueChart', () => {
  const mockData = [
    { date: 'Jan 1', revenue: 1000 },
    { date: 'Jan 2', revenue: 1500 },
    { date: 'Jan 3', revenue: 1200 },
    { date: 'Jan 4', revenue: 1800 },
    { date: 'Jan 5', revenue: 2000 }
  ];

  it('renders without crashing', () => {
    render(<RevenueChart data={mockData} />);
    expect(screen.getByText('Revenue Overview')).toBeInTheDocument();
  });

  it('displays period toggle buttons', () => {
    render(<RevenueChart data={mockData} />);
    expect(screen.getByRole('button', { name: /daily/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /monthly/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /yearly/i })).toBeInTheDocument();
  });

  it('calls onPeriodChange when period button is clicked', () => {
    const handlePeriodChange = vi.fn();
    render(<RevenueChart data={mockData} period="daily" onPeriodChange={handlePeriodChange} />);
    
    const monthlyButton = screen.getByRole('button', { name: /monthly/i });
    fireEvent.click(monthlyButton);
    
    expect(handlePeriodChange).toHaveBeenCalledWith('monthly');
  });

  it('displays the correct period as selected', () => {
    render(<RevenueChart data={mockData} period="monthly" />);
    const monthlyButton = screen.getByRole('button', { name: /monthly/i });
    expect(monthlyButton).toHaveClass('Mui-selected');
  });

  it('shows loading state when loading prop is true', () => {
    render(<RevenueChart data={[]} loading={true} />);
    expect(screen.getByText('Loading chart data...')).toBeInTheDocument();
  });

  it('shows no data message when data array is empty', () => {
    render(<RevenueChart data={[]} loading={false} />);
    expect(screen.getByText('No revenue data available')).toBeInTheDocument();
  });

  it('renders chart with data', () => {
    const { container } = render(<RevenueChart data={mockData} />);
    // Check if ResponsiveContainer is rendered (Recharts component)
    const responsiveContainer = container.querySelector('.recharts-responsive-container');
    expect(responsiveContainer).toBeInTheDocument();
  });

  it('does not call onPeriodChange when same period is clicked', () => {
    const handlePeriodChange = vi.fn();
    render(<RevenueChart data={mockData} period="daily" onPeriodChange={handlePeriodChange} />);
    
    const dailyButton = screen.getByRole('button', { name: /daily/i });
    fireEvent.click(dailyButton);
    
    // Should not be called when clicking the already selected period
    expect(handlePeriodChange).not.toHaveBeenCalled();
  });

  it('handles missing onPeriodChange prop gracefully', () => {
    render(<RevenueChart data={mockData} period="daily" />);
    const monthlyButton = screen.getByRole('button', { name: /monthly/i });
    
    // Should not throw error when onPeriodChange is not provided
    expect(() => fireEvent.click(monthlyButton)).not.toThrow();
  });

  it('uses default props when not provided', () => {
    render(<RevenueChart />);
    expect(screen.getByText('Revenue Overview')).toBeInTheDocument();
    expect(screen.getByText('No revenue data available')).toBeInTheDocument();
  });
});
