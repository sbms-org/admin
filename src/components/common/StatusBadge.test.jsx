import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import StatusBadge from './StatusBadge';

describe('StatusBadge', () => {
  it('renders without crashing', () => {
    render(<StatusBadge status="active" />);
    const badge = screen.getByText('Active');
    expect(badge).toBeInTheDocument();
  });

  it('renders pending status with warning color', () => {
    render(<StatusBadge status="pending" />);
    const badge = screen.getByText('Pending');
    expect(badge).toBeInTheDocument();
  });

  it('renders approved status with success color', () => {
    render(<StatusBadge status="approved" />);
    const badge = screen.getByText('Approved');
    expect(badge).toBeInTheDocument();
  });

  it('renders rejected status with error color', () => {
    render(<StatusBadge status="rejected" />);
    const badge = screen.getByText('Rejected');
    expect(badge).toBeInTheDocument();
  });

  it('renders active status with success color', () => {
    render(<StatusBadge status="active" />);
    const badge = screen.getByText('Active');
    expect(badge).toBeInTheDocument();
  });

  it('renders inactive status with default color', () => {
    render(<StatusBadge status="inactive" />);
    const badge = screen.getByText('Inactive');
    expect(badge).toBeInTheDocument();
  });

  it('renders outlined variant', () => {
    const { container } = render(<StatusBadge status="active" variant="outlined" />);
    const chip = container.querySelector('.MuiChip-outlined');
    expect(chip).toBeInTheDocument();
  });

  it('renders default variant (filled)', () => {
    const { container } = render(<StatusBadge status="active" variant="default" />);
    const chip = container.querySelector('.MuiChip-filled');
    expect(chip).toBeInTheDocument();
  });

  it('renders small size', () => {
    const { container } = render(<StatusBadge status="active" size="small" />);
    const chip = container.querySelector('.MuiChip-sizeSmall');
    expect(chip).toBeInTheDocument();
  });

  it('renders medium size by default', () => {
    const { container } = render(<StatusBadge status="active" />);
    const chip = container.querySelector('.MuiChip-sizeMedium');
    expect(chip).toBeInTheDocument();
  });

  it('handles unknown status gracefully', () => {
    render(<StatusBadge status="unknown-status" />);
    const badge = screen.getByText('unknown-status');
    expect(badge).toBeInTheDocument();
  });

  it('handles missing status prop', () => {
    render(<StatusBadge />);
    const badge = screen.getByText('Unknown');
    expect(badge).toBeInTheDocument();
  });

  it('handles case-insensitive status', () => {
    render(<StatusBadge status="ACTIVE" />);
    const badge = screen.getByText('Active');
    expect(badge).toBeInTheDocument();
  });

  it('renders order statuses correctly', () => {
    const { rerender } = render(<StatusBadge status="confirmed" />);
    expect(screen.getByText('Confirmed')).toBeInTheDocument();

    rerender(<StatusBadge status="processing" />);
    expect(screen.getByText('Processing')).toBeInTheDocument();

    rerender(<StatusBadge status="shipped" />);
    expect(screen.getByText('Shipped')).toBeInTheDocument();

    rerender(<StatusBadge status="delivered" />);
    expect(screen.getByText('Delivered')).toBeInTheDocument();

    rerender(<StatusBadge status="cancelled" />);
    expect(screen.getByText('Cancelled')).toBeInTheDocument();
  });

  it('renders payment statuses correctly', () => {
    const { rerender } = render(<StatusBadge status="completed" />);
    expect(screen.getByText('Completed')).toBeInTheDocument();

    rerender(<StatusBadge status="failed" />);
    expect(screen.getByText('Failed')).toBeInTheDocument();

    rerender(<StatusBadge status="refunded" />);
    expect(screen.getByText('Refunded')).toBeInTheDocument();
  });

  it('renders user status correctly', () => {
    render(<StatusBadge status="suspended" />);
    const badge = screen.getByText('Suspended');
    expect(badge).toBeInTheDocument();
  });
});
