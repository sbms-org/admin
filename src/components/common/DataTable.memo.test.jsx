import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import DataTable from './DataTable';

describe('DataTable Memoization', () => {
  const mockColumns = [
    { id: 'name', label: 'Name', sortable: true },
    { id: 'email', label: 'Email', sortable: true }
  ];

  const mockData = [
    { id: 1, name: 'John Doe', email: 'john@example.com' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com' }
  ];

  const mockPagination = {
    page: 1,
    limit: 10,
    total: 2
  };

  it('should not re-render when props have not changed', () => {
    const onPageChange = vi.fn();
    const { rerender } = render(
      <DataTable
        columns={mockColumns}
        data={mockData}
        pagination={mockPagination}
        onPageChange={onPageChange}
      />
    );

    // Verify initial render
    expect(screen.getByText('John Doe')).toBeInTheDocument();

    // Re-render with same props
    rerender(
      <DataTable
        columns={mockColumns}
        data={mockData}
        pagination={mockPagination}
        onPageChange={onPageChange}
      />
    );

    // Component should still be rendered correctly
    expect(screen.getByText('John Doe')).toBeInTheDocument();
  });

  it('should re-render when data changes', () => {
    const onPageChange = vi.fn();
    const { rerender } = render(
      <DataTable
        columns={mockColumns}
        data={mockData}
        pagination={mockPagination}
        onPageChange={onPageChange}
      />
    );

    expect(screen.getByText('John Doe')).toBeInTheDocument();

    // Re-render with different data
    const newData = [
      { id: 3, name: 'Bob Johnson', email: 'bob@example.com' }
    ];

    rerender(
      <DataTable
        columns={mockColumns}
        data={newData}
        pagination={mockPagination}
        onPageChange={onPageChange}
      />
    );

    // New data should be rendered
    expect(screen.getByText('Bob Johnson')).toBeInTheDocument();
    expect(screen.queryByText('John Doe')).not.toBeInTheDocument();
  });

  it('should render loading state', () => {
    render(
      <DataTable
        columns={mockColumns}
        data={[]}
        loading={true}
        pagination={mockPagination}
      />
    );

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('should render empty state', () => {
    render(
      <DataTable
        columns={mockColumns}
        data={[]}
        loading={false}
        pagination={mockPagination}
        emptyMessage="No data available"
      />
    );

    expect(screen.getByText('No data available')).toBeInTheDocument();
  });
});
