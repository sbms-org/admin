import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import StatsCards from './StatsCards';

describe('StatsCards', () => {
  const mockStats = {
    totalUsers: 1250,
    totalSellers: 85,
    totalProducts: 450,
    totalOrders: 320,
    totalRevenue: 125000,
    usersTrend: { value: 12.5, direction: 'up' },
    sellersTrend: { value: 8.3, direction: 'up' },
    productsTrend: { value: 5.2, direction: 'down' },
    ordersTrend: { value: 15.7, direction: 'up' },
    revenueTrend: { value: 22.4, direction: 'up' }
  };

  it('renders all five stat cards', () => {
    render(<StatsCards stats={mockStats} />);
    
    expect(screen.getByText('Total Users')).toBeInTheDocument();
    expect(screen.getByText('Total Sellers')).toBeInTheDocument();
    expect(screen.getByText('Total Products')).toBeInTheDocument();
    expect(screen.getByText('Total Orders')).toBeInTheDocument();
    expect(screen.getByText('Total Revenue')).toBeInTheDocument();
  });

  it('displays formatted numbers correctly', () => {
    render(<StatsCards stats={mockStats} />);
    
    expect(screen.getByText('1,250')).toBeInTheDocument();
    expect(screen.getByText('85')).toBeInTheDocument();
    expect(screen.getByText('450')).toBeInTheDocument();
    expect(screen.getByText('320')).toBeInTheDocument();
  });

  it('displays formatted currency for revenue', () => {
    render(<StatsCards stats={mockStats} />);
    
    // Check for ETB currency format
    expect(screen.getByText(/ETB/)).toBeInTheDocument();
  });

  it('shows loading state when loading prop is true', () => {
    render(<StatsCards stats={mockStats} loading={true} />);
    
    const loadingIndicators = screen.getAllByText('...');
    expect(loadingIndicators).toHaveLength(5);
  });

  it('displays trend information for each stat', () => {
    render(<StatsCards stats={mockStats} />);
    
    // Check for trend percentages
    expect(screen.getByText('12.5%')).toBeInTheDocument();
    expect(screen.getByText('8.3%')).toBeInTheDocument();
    expect(screen.getByText('5.2%')).toBeInTheDocument();
    expect(screen.getByText('15.7%')).toBeInTheDocument();
    expect(screen.getByText('22.4%')).toBeInTheDocument();
  });

  it('renders with default stats when values are zero', () => {
    const zeroStats = {
      totalUsers: 0,
      totalSellers: 0,
      totalProducts: 0,
      totalOrders: 0,
      totalRevenue: 0,
      usersTrend: { value: 0, direction: 'up' },
      sellersTrend: { value: 0, direction: 'up' },
      productsTrend: { value: 0, direction: 'up' },
      ordersTrend: { value: 0, direction: 'up' },
      revenueTrend: { value: 0, direction: 'up' }
    };

    render(<StatsCards stats={zeroStats} />);
    
    expect(screen.getByText('Total Users')).toBeInTheDocument();
    expect(screen.getByText('Total Sellers')).toBeInTheDocument();
  });
});
