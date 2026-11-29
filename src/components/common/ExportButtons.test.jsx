import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ExportButtons from './ExportButtons';
import * as exportHelpers from '../../utils/exportHelpers';
import toast from 'react-hot-toast';

// Mock dependencies
vi.mock('../../utils/exportHelpers', () => ({
  exportToExcel: vi.fn(),
  exportToCSV: vi.fn(),
  exportToPDF: vi.fn(),
  getExportFilename: vi.fn((name) => `${name}_2024-01-01`)
}));

vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn()
  }
}));

describe('ExportButtons', () => {
  const mockData = [
    { id: 1, name: 'Product 1', price: 100 },
    { id: 2, name: 'Product 2', price: 200 }
  ];

  const mockColumns = [
    { id: 'id', label: 'ID' },
    { id: 'name', label: 'Product Name' },
    { id: 'price', label: 'Price' }
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render export button', () => {
    render(<ExportButtons data={mockData} filename="test-export" />);
    
    expect(screen.getByRole('button', { name: /export/i })).toBeInTheDocument();
  });

  it('should disable button when no data', () => {
    render(<ExportButtons data={[]} filename="test-export" />);
    
    const button = screen.getByRole('button', { name: /export/i });
    expect(button).toBeDisabled();
  });

  it('should disable button when disabled prop is true', () => {
    render(<ExportButtons data={mockData} filename="test-export" disabled />);
    
    const button = screen.getByRole('button', { name: /export/i });
    expect(button).toBeDisabled();
  });

  it('should show toast error when clicking with no data', () => {
    render(<ExportButtons data={[]} filename="test-export" />);
    
    const button = screen.getByRole('button', { name: /export/i });
    fireEvent.click(button);
    
    expect(toast.error).toHaveBeenCalledWith('No data available to export');
  });

  it('should open menu when button is clicked', () => {
    render(<ExportButtons data={mockData} filename="test-export" />);
    
    const button = screen.getByRole('button', { name: /export/i });
    fireEvent.click(button);
    
    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(screen.getByText('Export to Excel')).toBeInTheDocument();
    expect(screen.getByText('Export to PDF')).toBeInTheDocument();
    expect(screen.getByText('Export to CSV')).toBeInTheDocument();
  });

  it('should export to Excel when Excel option is clicked', async () => {
    exportHelpers.exportToExcel.mockReturnValue({ success: true });

    render(
      <ExportButtons
        data={mockData}
        filename="test-export"
        columns={mockColumns}
      />
    );
    
    const button = screen.getByRole('button', { name: /export/i });
    fireEvent.click(button);
    
    const excelOption = screen.getByText('Export to Excel');
    fireEvent.click(excelOption);
    
    await waitFor(() => {
      expect(exportHelpers.exportToExcel).toHaveBeenCalledWith(
        mockData,
        'test-export_2024-01-01',
        mockColumns
      );
      expect(toast.success).toHaveBeenCalledWith('Exported successfully as EXCEL');
    });
  });

  it('should export to PDF when PDF option is clicked', async () => {
    exportHelpers.exportToPDF.mockReturnValue({ success: true });

    render(
      <ExportButtons
        data={mockData}
        filename="test-export"
        columns={mockColumns}
      />
    );
    
    const button = screen.getByRole('button', { name: /export/i });
    fireEvent.click(button);
    
    const pdfOption = screen.getByText('Export to PDF');
    fireEvent.click(pdfOption);
    
    await waitFor(() => {
      expect(exportHelpers.exportToPDF).toHaveBeenCalledWith(
        mockData,
        'test-export_2024-01-01',
        mockColumns,
        expect.objectContaining({ title: 'test-export' })
      );
      expect(toast.success).toHaveBeenCalledWith('Exported successfully as PDF');
    });
  });

  it('should export to CSV when CSV option is clicked', async () => {
    exportHelpers.exportToCSV.mockReturnValue({ success: true });

    render(
      <ExportButtons
        data={mockData}
        filename="test-export"
        columns={mockColumns}
      />
    );
    
    const button = screen.getByRole('button', { name: /export/i });
    fireEvent.click(button);
    
    const csvOption = screen.getByText('Export to CSV');
    fireEvent.click(csvOption);
    
    await waitFor(() => {
      expect(exportHelpers.exportToCSV).toHaveBeenCalledWith(
        mockData,
        'test-export_2024-01-01',
        mockColumns
      );
      expect(toast.success).toHaveBeenCalledWith('Exported successfully as CSV');
    });
  });

  it('should handle export errors', async () => {
    exportHelpers.exportToExcel.mockReturnValue({
      success: false,
      error: 'Export failed'
    });

    render(<ExportButtons data={mockData} filename="test-export" />);
    
    const button = screen.getByRole('button', { name: /export/i });
    fireEvent.click(button);
    
    const excelOption = screen.getByText('Export to Excel');
    fireEvent.click(excelOption);
    
    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Export failed');
    });
  });

  it('should show loading state during export', async () => {
    exportHelpers.exportToExcel.mockImplementation(() => {
      return new Promise(resolve => {
        setTimeout(() => resolve({ success: true }), 100);
      });
    });

    render(<ExportButtons data={mockData} filename="test-export" />);
    
    const button = screen.getByRole('button', { name: /export/i });
    fireEvent.click(button);
    
    const excelOption = screen.getByText('Export to Excel');
    fireEvent.click(excelOption);
    
    // Check for loading state
    await waitFor(() => {
      expect(screen.getByText('Exporting...')).toBeInTheDocument();
    });
  });

  it('should only show specified formats', () => {
    render(
      <ExportButtons
        data={mockData}
        filename="test-export"
        formats={['excel', 'pdf']}
      />
    );
    
    const button = screen.getByRole('button', { name: /export/i });
    fireEvent.click(button);
    
    expect(screen.getByText('Export to Excel')).toBeInTheDocument();
    expect(screen.getByText('Export to PDF')).toBeInTheDocument();
    expect(screen.queryByText('Export to CSV')).not.toBeInTheDocument();
  });

  it('should pass PDF options correctly', async () => {
    exportHelpers.exportToPDF.mockReturnValue({ success: true });

    const pdfOptions = {
      title: 'Custom Report',
      orientation: 'portrait'
    };

    render(
      <ExportButtons
        data={mockData}
        filename="test-export"
        columns={mockColumns}
        pdfOptions={pdfOptions}
      />
    );
    
    const button = screen.getByRole('button', { name: /export/i });
    fireEvent.click(button);
    
    const pdfOption = screen.getByText('Export to PDF');
    fireEvent.click(pdfOption);
    
    await waitFor(() => {
      expect(exportHelpers.exportToPDF).toHaveBeenCalledWith(
        mockData,
        'test-export_2024-01-01',
        mockColumns,
        expect.objectContaining({
          title: 'Custom Report',
          orientation: 'portrait'
        })
      );
    });
  });

  it('should close menu after export', async () => {
    exportHelpers.exportToExcel.mockReturnValue({ success: true });

    render(<ExportButtons data={mockData} filename="test-export" />);
    
    const button = screen.getByRole('button', { name: /export/i });
    fireEvent.click(button);
    
    expect(screen.getByRole('menu')).toBeInTheDocument();
    
    const excelOption = screen.getByText('Export to Excel');
    fireEvent.click(excelOption);
    
    await waitFor(() => {
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });
  });

  it('should apply custom variant', () => {
    render(
      <ExportButtons
        data={mockData}
        filename="test-export"
        variant="contained"
      />
    );
    
    const button = screen.getByRole('button', { name: /export/i });
    expect(button).toHaveClass('MuiButton-contained');
  });
});
