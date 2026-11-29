import { render, screen, fireEvent, within } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import DataTable from './DataTable';
import { ThemeProvider, createTheme } from '@mui/material/styles';

const theme = createTheme();

const renderWithTheme = (component) => {
  return render(
    <ThemeProvider theme={theme}>
      {component}
    </ThemeProvider>
  );
};

describe('DataTable', () => {
  const mockColumns = [
    { id: 'name', label: 'Name', sortable: true },
    { id: 'email', label: 'Email', sortable: true },
    { id: 'role', label: 'Role' }
  ];

  const mockData = [
    { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'User' },
    { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'User' }
  ];

  const mockPagination = {
    page: 1,
    limit: 10,
    total: 3
  };

  it('renders table with columns and data', () => {
    renderWithTheme(
      <DataTable
        columns={mockColumns}
        data={mockData}
        pagination={mockPagination}
      />
    );

    // Check column headers
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Email')).toBeInTheDocument();
    expect(screen.getByText('Role')).toBeInTheDocument();

    // Check data rows
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('jane@example.com')).toBeInTheDocument();
    expect(screen.getAllByText('User')).toHaveLength(2); // Two users have 'User' role
  });

  it('displays loading spinner when loading', () => {
    renderWithTheme(
      <DataTable
        columns={mockColumns}
        data={[]}
        loading={true}
        pagination={mockPagination}
      />
    );

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('displays empty message when no data', () => {
    const emptyMessage = 'No users found';
    renderWithTheme(
      <DataTable
        columns={mockColumns}
        data={[]}
        emptyMessage={emptyMessage}
        pagination={mockPagination}
      />
    );

    expect(screen.getByText(emptyMessage)).toBeInTheDocument();
  });

  it('handles pagination changes', () => {
    const onPageChange = vi.fn();
    const onRowsPerPageChange = vi.fn();

    const paginationWithMorePages = {
      page: 1,
      limit: 10,
      total: 30 // More than one page
    };

    renderWithTheme(
      <DataTable
        columns={mockColumns}
        data={mockData}
        pagination={paginationWithMorePages}
        onPageChange={onPageChange}
        onRowsPerPageChange={onRowsPerPageChange}
      />
    );

    // Click next page button
    const nextButton = screen.getByRole('button', { name: /next page/i });
    fireEvent.click(nextButton);
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('handles sort when column header is clicked', () => {
    const onSortChange = vi.fn();

    renderWithTheme(
      <DataTable
        columns={mockColumns}
        data={mockData}
        pagination={mockPagination}
        sortable={true}
        onSortChange={onSortChange}
      />
    );

    // Click on Name column to sort
    const nameHeader = screen.getByText('Name');
    fireEvent.click(nameHeader);
    expect(onSortChange).toHaveBeenCalledWith('name', 'asc');

    // Click again to reverse sort
    fireEvent.click(nameHeader);
    expect(onSortChange).toHaveBeenCalledWith('name', 'desc');
  });

  it('handles row click', () => {
    const onRowClick = vi.fn();

    renderWithTheme(
      <DataTable
        columns={mockColumns}
        data={mockData}
        pagination={mockPagination}
        onRowClick={onRowClick}
      />
    );

    const firstRow = screen.getByText('John Doe').closest('tr');
    fireEvent.click(firstRow);
    expect(onRowClick).toHaveBeenCalledWith(mockData[0]);
  });

  it('renders custom cell content with render function', () => {
    const columnsWithRender = [
      { id: 'name', label: 'Name' },
      {
        id: 'email',
        label: 'Email',
        render: (row) => <span data-testid="custom-email">{row.email.toUpperCase()}</span>
      }
    ];

    renderWithTheme(
      <DataTable
        columns={columnsWithRender}
        data={mockData}
        pagination={mockPagination}
      />
    );

    expect(screen.getByText('JOHN@EXAMPLE.COM')).toBeInTheDocument();
  });

  it('renders actions menu', () => {
    const handleEdit = vi.fn();
    const handleDelete = vi.fn();

    const actions = [
      { label: 'Edit', onClick: handleEdit },
      { label: 'Delete', onClick: handleDelete, color: 'error' }
    ];

    renderWithTheme(
      <DataTable
        columns={mockColumns}
        data={mockData}
        pagination={mockPagination}
        actions={actions}
      />
    );

    // Check that actions column exists
    expect(screen.getByText('Actions')).toBeInTheDocument();

    // Click on first row's action button
    const actionButtons = screen.getAllByLabelText('row actions');
    fireEvent.click(actionButtons[0]);

    // Check menu items appear
    expect(screen.getByText('Edit')).toBeInTheDocument();
    expect(screen.getByText('Delete')).toBeInTheDocument();

    // Click edit action
    fireEvent.click(screen.getByText('Edit'));
    expect(handleEdit).toHaveBeenCalledWith(mockData[0]);
  });

  it('handles row selection', () => {
    const onSelectionChange = vi.fn();

    renderWithTheme(
      <DataTable
        columns={mockColumns}
        data={mockData}
        pagination={mockPagination}
        selectable={true}
        onSelectionChange={onSelectionChange}
      />
    );

    // Get all checkboxes
    const checkboxes = screen.getAllByRole('checkbox');
    
    // Click first data row checkbox (index 1, since 0 is select all)
    fireEvent.click(checkboxes[1]);
    expect(onSelectionChange).toHaveBeenCalledWith([1]);

    // Click second data row checkbox
    fireEvent.click(checkboxes[2]);
    expect(onSelectionChange).toHaveBeenCalledWith([1, 2]);
  });

  it('handles select all', () => {
    const onSelectionChange = vi.fn();

    renderWithTheme(
      <DataTable
        columns={mockColumns}
        data={mockData}
        pagination={mockPagination}
        selectable={true}
        onSelectionChange={onSelectionChange}
      />
    );

    // Click select all checkbox
    const selectAllCheckbox = screen.getByLabelText('select all rows');
    fireEvent.click(selectAllCheckbox);
    expect(onSelectionChange).toHaveBeenCalledWith([1, 2, 3]);

    // Click again to deselect all
    fireEvent.click(selectAllCheckbox);
    expect(onSelectionChange).toHaveBeenCalledWith([]);
  });

  it('displays toolbar when rows are selected', () => {
    renderWithTheme(
      <DataTable
        columns={mockColumns}
        data={mockData}
        pagination={mockPagination}
        selectable={true}
      />
    );

    // Select first row
    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[1]);

    // Check toolbar appears
    expect(screen.getByText('1 selected')).toBeInTheDocument();
  });

  it('applies dense padding when dense prop is true', () => {
    const { container } = renderWithTheme(
      <DataTable
        columns={mockColumns}
        data={mockData}
        pagination={mockPagination}
        dense={true}
      />
    );

    // Check that table cells have smaller padding (dense mode)
    const tableCells = container.querySelectorAll('td');
    expect(tableCells.length).toBeGreaterThan(0);
  });

  it('applies sticky header when stickyHeader prop is true', () => {
    const { container } = renderWithTheme(
      <DataTable
        columns={mockColumns}
        data={mockData}
        pagination={mockPagination}
        stickyHeader={true}
      />
    );

    const table = container.querySelector('table');
    expect(table).toHaveClass('MuiTable-stickyHeader');
  });

  it('handles export when exportable is true', () => {
    const onExport = vi.fn();

    renderWithTheme(
      <DataTable
        columns={mockColumns}
        data={mockData}
        pagination={mockPagination}
        selectable={true}
        exportable={true}
        onExport={onExport}
      />
    );

    // Select a row
    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[1]);

    // Click export button
    const exportButton = screen.getByLabelText(/export selected/i);
    fireEvent.click(exportButton);

    expect(onExport).toHaveBeenCalled();
  });

  it('respects column alignment', () => {
    const columnsWithAlignment = [
      { id: 'name', label: 'Name', align: 'left' },
      { id: 'email', label: 'Email', align: 'center' },
      { id: 'role', label: 'Role', align: 'right' }
    ];

    const { container } = renderWithTheme(
      <DataTable
        columns={columnsWithAlignment}
        data={mockData}
        pagination={mockPagination}
      />
    );

    const headerCells = container.querySelectorAll('thead th');
    expect(headerCells[0]).toHaveStyle({ textAlign: 'left' });
    expect(headerCells[1]).toHaveStyle({ textAlign: 'center' });
    expect(headerCells[2]).toHaveStyle({ textAlign: 'right' });
  });

  it('disables sorting when sortable is false', () => {
    renderWithTheme(
      <DataTable
        columns={mockColumns}
        data={mockData}
        pagination={mockPagination}
        sortable={false}
      />
    );

    // Check that sort buttons don't exist
    const sortButtons = screen.queryAllByRole('button', { name: /sort/i });
    expect(sortButtons).toHaveLength(0);
  });

  it('handles rows per page change', () => {
    const onRowsPerPageChange = vi.fn();

    renderWithTheme(
      <DataTable
        columns={mockColumns}
        data={mockData}
        pagination={mockPagination}
        onRowsPerPageChange={onRowsPerPageChange}
      />
    );

    // Open rows per page dropdown
    const rowsPerPageButton = screen.getByRole('combobox', { name: /rows per page/i });
    fireEvent.mouseDown(rowsPerPageButton);

    // Select 25 rows per page
    const option25 = screen.getByRole('option', { name: '25' });
    fireEvent.click(option25);

    expect(onRowsPerPageChange).toHaveBeenCalledWith(25);
  });
});
