import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import {
  exportToExcel,
  exportToCSV,
  exportToPDF,
  formatDataForExport,
  getExportFilename
} from './exportHelpers';

// Mock XLSX
vi.mock('xlsx', () => ({
  utils: {
    json_to_sheet: vi.fn(() => ({})),
    book_new: vi.fn(() => ({})),
    book_append_sheet: vi.fn()
  },
  writeFile: vi.fn()
}));

// Mock jsPDF
vi.mock('jspdf', () => {
  const mockAutoTable = vi.fn();
  const jsPDFMock = vi.fn(function() {
    this.setFontSize = vi.fn();
    this.setTextColor = vi.fn();
    this.text = vi.fn();
    this.autoTable = mockAutoTable;
    this.save = vi.fn();
    this.internal = {
      getNumberOfPages: vi.fn(() => 1),
      pageSize: {
        getWidth: vi.fn(() => 210),
        getHeight: vi.fn(() => 297)
      }
    };
    return this;
  });
  
  return {
    default: jsPDFMock
  };
});

// Mock jspdf-autotable
vi.mock('jspdf-autotable', () => ({}));

describe('exportHelpers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('exportToExcel', () => {
    it('should export data to Excel format', () => {
      const data = [
        { id: 1, name: 'Product 1', price: 100 },
        { id: 2, name: 'Product 2', price: 200 }
      ];

      const result = exportToExcel(data, 'test-export');

      expect(result.success).toBe(true);
      expect(XLSX.utils.json_to_sheet).toHaveBeenCalledWith(data);
      expect(XLSX.writeFile).toHaveBeenCalled();
    });

    it('should transform data with column configuration', () => {
      const data = [
        { id: 1, name: 'Product 1', price: 100 }
      ];

      const columns = [
        { id: 'id', label: 'ID' },
        { id: 'name', label: 'Product Name' },
        { id: 'price', label: 'Price', render: (row) => `$${row.price}` }
      ];

      const result = exportToExcel(data, 'test-export', columns);

      expect(result.success).toBe(true);
      expect(XLSX.utils.json_to_sheet).toHaveBeenCalled();
    });

    it('should handle errors gracefully', () => {
      XLSX.writeFile.mockImplementationOnce(() => {
        throw new Error('Write error');
      });

      const data = [{ id: 1 }];
      const result = exportToExcel(data, 'test-export');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Write error');
    });
  });

  describe('exportToCSV', () => {
    it('should export data to CSV format', () => {
      const data = [
        { id: 1, name: 'Product 1' },
        { id: 2, name: 'Product 2' }
      ];

      const result = exportToCSV(data, 'test-export');

      expect(result.success).toBe(true);
      expect(XLSX.utils.json_to_sheet).toHaveBeenCalledWith(data);
      expect(XLSX.writeFile).toHaveBeenCalledWith(
        expect.anything(),
        'test-export.csv',
        { bookType: 'csv' }
      );
    });

    it('should handle errors gracefully', () => {
      XLSX.writeFile.mockImplementationOnce(() => {
        throw new Error('CSV error');
      });

      const data = [{ id: 1 }];
      const result = exportToCSV(data, 'test-export');

      expect(result.success).toBe(false);
      expect(result.error).toBe('CSV error');
    });
  });

  describe('exportToPDF', () => {
    it('should export data to PDF format', () => {
      const data = [
        { id: 1, name: 'Product 1', price: 100 }
      ];

      const columns = [
        { id: 'id', label: 'ID' },
        { id: 'name', label: 'Product Name' },
        { id: 'price', label: 'Price' }
      ];

      const result = exportToPDF(data, 'test-export', columns);

      expect(result.success).toBe(true);
    });

    it('should use custom options', () => {
      const data = [{ id: 1, name: 'Test' }];
      const columns = [
        { id: 'id', label: 'ID' },
        { id: 'name', label: 'Name' }
      ];

      const options = {
        title: 'Custom Report',
        orientation: 'portrait',
        pageSize: 'letter'
      };

      const result = exportToPDF(data, 'test-export', columns, options);

      expect(result.success).toBe(true);
    });

    it('should handle errors gracefully', () => {
      // Mock jsPDF to throw error
      const originalJsPDF = jsPDF;
      vi.mocked(jsPDF).mockImplementationOnce(function() {
        throw new Error('PDF error');
      });

      const data = [{ id: 1 }];
      const columns = [{ id: 'id', label: 'ID' }];
      const result = exportToPDF(data, 'test-export', columns);

      expect(result.success).toBe(false);
      expect(result.error).toContain('PDF error');
      
      // Restore original mock
      vi.mocked(jsPDF).mockImplementation(originalJsPDF);
    });
  });

  describe('formatDataForExport', () => {
    it('should format data based on column configuration', () => {
      const data = [
        { id: 1, name: 'Product 1', price: 100 },
        { id: 2, name: 'Product 2', price: 200 }
      ];

      const columns = [
        { id: 'id', label: 'ID' },
        { id: 'name', label: 'Product Name' },
        { id: 'price', label: 'Price', render: (row) => `$${row.price}` }
      ];

      const result = formatDataForExport(data, columns);

      expect(result).toEqual([
        { 'ID': 1, 'Product Name': 'Product 1', 'Price': '$100' },
        { 'ID': 2, 'Product Name': 'Product 2', 'Price': '$200' }
      ]);
    });

    it('should handle missing render function', () => {
      const data = [{ id: 1, name: 'Test' }];
      const columns = [
        { id: 'id', label: 'ID' },
        { id: 'name', label: 'Name' }
      ];

      const result = formatDataForExport(data, columns);

      expect(result).toEqual([
        { 'ID': 1, 'Name': 'Test' }
      ]);
    });
  });

  describe('getExportFilename', () => {
    it('should generate filename with timestamp', () => {
      const baseName = 'sales-report';
      const result = getExportFilename(baseName);

      expect(result).toMatch(/^sales-report_\d{4}-\d{2}-\d{2}$/);
    });

    it('should handle different base names', () => {
      const baseName = 'product-list';
      const result = getExportFilename(baseName);

      expect(result).toContain('product-list_');
      expect(result).toMatch(/_\d{4}-\d{2}-\d{2}$/);
    });
  });
});
