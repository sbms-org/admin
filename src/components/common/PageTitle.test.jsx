import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import PageTitle from './PageTitle';
import { Button } from '@mui/material';

describe('PageTitle', () => {
  it('renders title correctly', () => {
    render(<PageTitle title="Dashboard" />);
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });

  it('renders title and subtitle', () => {
    render(
      <PageTitle 
        title="User Management" 
        subtitle="Manage all users and sellers"
      />
    );
    expect(screen.getByText('User Management')).toBeInTheDocument();
    expect(screen.getByText('Manage all users and sellers')).toBeInTheDocument();
  });

  it('renders with action buttons', () => {
    render(
      <PageTitle 
        title="Products" 
        actions={<Button>Add Product</Button>}
      />
    );
    expect(screen.getByText('Products')).toBeInTheDocument();
    expect(screen.getByText('Add Product')).toBeInTheDocument();
  });

  it('renders with multiple actions', () => {
    render(
      <PageTitle 
        title="Reports" 
        actions={
          <>
            <Button>Export</Button>
            <Button>Filter</Button>
          </>
        }
      />
    );
    expect(screen.getByText('Reports')).toBeInTheDocument();
    expect(screen.getByText('Export')).toBeInTheDocument();
    expect(screen.getByText('Filter')).toBeInTheDocument();
  });

  it('renders without subtitle when not provided', () => {
    const { container } = render(<PageTitle title="Settings" />);
    expect(screen.getByText('Settings')).toBeInTheDocument();
    expect(container.querySelector('[color="text.secondary"]')).not.toBeInTheDocument();
  });

  it('renders without actions when not provided', () => {
    const { container } = render(<PageTitle title="Orders" />);
    expect(screen.getByText('Orders')).toBeInTheDocument();
    const actionBoxes = container.querySelectorAll('div');
    const hasActionsBox = Array.from(actionBoxes).some(
      box => box.textContent === '' && box.children.length === 0
    );
    expect(hasActionsBox).toBe(false);
  });
});
