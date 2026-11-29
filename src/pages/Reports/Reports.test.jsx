import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Reports from './Reports';

// Mock the child components
vi.mock('../../components/common/PageTitle', () => ({
  default: ({ title }) => <div data-testid="page-title">{title}</div>
}));

vi.mock('../../components/reports/SalesReport', () => ({
  default: () => <div data-testid="sales-report">Sales Report Component</div>
}));

vi.mock('../../components/reports/ProductPerformance', () => ({
  default: () => <div data-testid="product-performance">Product Performance Component</div>
}));

vi.mock('../../components/reports/SellerPerformance', () => ({
  default: () => <div data-testid="seller-performance">Seller Performance Component</div>
}));

describe('Reports Page', () => {
  it('renders page title', () => {
    render(<Reports />);
    expect(screen.getByTestId('page-title')).toHaveTextContent('Reports & Analytics');
  });

  it('renders all three tabs', () => {
    render(<Reports />);
    expect(screen.getByRole('tab', { name: /sales report/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /product performance/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /seller performance/i })).toBeInTheDocument();
  });

  it('displays Sales Report tab by default', () => {
    render(<Reports />);
    expect(screen.getByTestId('sales-report')).toBeInTheDocument();
    expect(screen.queryByTestId('product-performance')).not.toBeInTheDocument();
    expect(screen.queryByTestId('seller-performance')).not.toBeInTheDocument();
  });

  it('switches to Product Performance tab when clicked', () => {
    render(<Reports />);
    
    const productTab = screen.getByRole('tab', { name: /product performance/i });
    fireEvent.click(productTab);
    
    expect(screen.getByTestId('product-performance')).toBeInTheDocument();
    expect(screen.queryByTestId('sales-report')).not.toBeInTheDocument();
    expect(screen.queryByTestId('seller-performance')).not.toBeInTheDocument();
  });

  it('switches to Seller Performance tab when clicked', () => {
    render(<Reports />);
    
    const sellerTab = screen.getByRole('tab', { name: /seller performance/i });
    fireEvent.click(sellerTab);
    
    expect(screen.getByTestId('seller-performance')).toBeInTheDocument();
    expect(screen.queryByTestId('sales-report')).not.toBeInTheDocument();
    expect(screen.queryByTestId('product-performance')).not.toBeInTheDocument();
  });

  it('maintains correct tab selection state', () => {
    render(<Reports />);
    
    // Click Product Performance tab
    const productTab = screen.getByRole('tab', { name: /product performance/i });
    fireEvent.click(productTab);
    expect(productTab).toHaveAttribute('aria-selected', 'true');
    
    // Click Seller Performance tab
    const sellerTab = screen.getByRole('tab', { name: /seller performance/i });
    fireEvent.click(sellerTab);
    expect(sellerTab).toHaveAttribute('aria-selected', 'true');
    expect(productTab).toHaveAttribute('aria-selected', 'false');
    
    // Click Sales Report tab
    const salesTab = screen.getByRole('tab', { name: /sales report/i });
    fireEvent.click(salesTab);
    expect(salesTab).toHaveAttribute('aria-selected', 'true');
    expect(sellerTab).toHaveAttribute('aria-selected', 'false');
  });
});
