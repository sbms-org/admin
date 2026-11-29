import { renderHook, act, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useExport } from './useExport';
import * as exportHelpers from '../utils/exportHelpers';
import toast from 'react-hot-toast';

// Mock dependencies
vi.mock('../utils/exportHelpers');
vi.mock('react-hot-toast');

describe('useExport', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Initial State', () => {
    it('should initialize with exporting as false', () => {
      const { result } = renderHook(() => useExport());
      
      expect(result.current.exporting).toBe(false);
      expect(typeof result.current.exportData).toBe('function');
    });
  });

  describe('Excel Export', () => {
    it('should export data to Excel successfully', async () => {
      const mockData = [
        { id: 1, name: 'Product 1', price: 100 },
        { id: 2, name: 'Product 2', price: 200 }
      ];
      
      exportHelpers.exportToExcel.mockResolvedValue({ success: true });
      
      const { result } = renderHook(() => useExport());
      
      let exportPromise;
      act(() => {
        exportPromise = result.current.exportData(mockData, 'test-file', 'excel');
      });
      
      // Should set exporting to true
      expect(result.current.exporting).toBe(true);
      
      await waitFor(() => {
        expect(result.current.exporting).toBe(false);
      });
      
      const exportResult = await exportPromise;
      
      expect(exportHelpers.exportToExcel).toHaveBeenCalledWith(
        mockData,
        'test-file',
        null
      );
      expect(toast.success).toHaveBeenCalledWith('Exported successfully as EXCEL');
      expect(exportResult.success).toBe(true);
    });

    it('should export data to Excel with columns', async () => {
      const mockData = [{ id: 1, name: 'Product 1' }];
      const mockColumns = [
        { id: 'id', label: 'ID' },
        { id: 'name', label: 'Name' }
      ];
      
      exportHelpers.exportToExcel.mockResolvedValue({ success: true });
      
      const { result } = renderHook(() => useExport());
      
      await act(async () => {
        await result.current.exportData(mockData, 'test-file', 'excel', mockColumns);
      });
      
      expect(exportHelpers.exportToExcel).toHaveBeenCalledWith(
        mockData,
        'test-file',
        mockColumns
      );
    });

    it('should handle Excel export failure', async () => {
      const mockData = [{ id: 1, name: 'Product 1' }];
      const errorMessage = 'Excel export failed';
      
      exportHelpers.exportToExcel.mockResolvedValue({ 
        success: false, 
        error: errorMessage 
      });
      
      const { result } = renderHook(() => useExport());
      
      let exportResult;
      await act(async () => {
        exportResult = await result.current.exportData(mockData, 'test-file', 'excel');
      });
      
      expect(toast.error).toHaveBeenCalledWith(errorMessage);
      expect(exportResult.success).toBe(false);
      expect(result.current.exporting).toBe(false);
    });
  });

  describe('CSV Export', () => {
    it('should export data to CSV successfully', async () => {
      const mockData = [
        { id: 1, name: 'Product 1', price: 100 },
        { id: 2, name: 'Product 2', price: 200 }
      ];
      
      exportHelpers.exportToCSV.mockResolvedValue({ success: true });
      
      const { result } = renderHook(() => useExport());
      
      await act(async () => {
        await result.current.exportData(mockData, 'test-file', 'csv');
      });
      
      expect(exportHelpers.exportToCSV).toHaveBeenCalledWith(
        mockData,
        'test-file',
        null
      );
      expect(toast.success).toHaveBeenCalledWith('Exported successfully as CSV');
    });

    it('should export data to CSV with columns', async () => {
      const mockData = [{ id: 1, name: 'Product 1' }];
      const mockColumns = [
        { id: 'id', label: 'ID' },
        { id: 'name', label: 'Name' }
      ];
      
      exportHelpers.exportToCSV.mockResolvedValue({ success: true });
      
      const { result } = renderHook(() => useExport());
      
      await act(async () => {
        await result.current.exportData(mockData, 'test-file', 'csv', mockColumns);
      });
      
      expect(exportHelpers.exportToCSV).toHaveBeenCalledWith(
        mockData,
        'test-file',
        mockColumns
      );
    });
  });

  describe('PDF Export', () => {
    it('should export data to PDF successfully', async () => {
      const mockData = [
        { id: 1, name: 'Product 1', price: 100 },
        { id: 2, name: 'Product 2', price: 200 }
      ];
      const mockColumns = [
        { id: 'id', label: 'ID' },
        { id: 'name', label: 'Name' }
      ];
      
      exportHelpers.exportToPDF.mockResolvedValue({ success: true });
      
      const { result } = renderHook(() => useExport());
      
      await act(async () => {
        await result.current.exportData(mockData, 'test-file', 'pdf', mockColumns);
      });
      
      expect(exportHelpers.exportToPDF).toHaveBeenCalledWith(
        mockData,
        'test-file',
        mockColumns,
        {}
      );
      expect(toast.success).toHaveBeenCalledWith('Exported successfully as PDF');
    });

    it('should export data to PDF with options', async () => {
      const mockData = [{ id: 1, name: 'Product 1' }];
      const mockColumns = [{ id: 'id', label: 'ID' }];
      const mockOptions = {
        title: 'Sales Report',
        orientation: 'portrait'
      };
      
      exportHelpers.exportToPDF.mockResolvedValue({ success: true });
      
      const { result } = renderHook(() => useExport());
      
      await act(async () => {
        await result.current.exportData(
          mockData, 
          'test-file', 
          'pdf', 
          mockColumns, 
          mockOptions
        );
      });
      
      expect(exportHelpers.exportToPDF).toHaveBeenCalledWith(
        mockData,
        'test-file',
        mockColumns,
        mockOptions
      );
    });
  });

  describe('Error Handling', () => {
    it('should handle unsupported format', async () => {
      const mockData = [{ id: 1, name: 'Product 1' }];
      
      const { result } = renderHook(() => useExport());
      
      let exportResult;
      await act(async () => {
        exportResult = await result.current.exportData(
          mockData, 
          'test-file', 
          'unsupported'
        );
      });
      
      expect(toast.error).toHaveBeenCalledWith('Unsupported format: unsupported');
      expect(exportResult.success).toBe(false);
      expect(result.current.exporting).toBe(false);
    });

    it('should handle export exception', async () => {
      const mockData = [{ id: 1, name: 'Product 1' }];
      
      exportHelpers.exportToExcel.mockRejectedValue(
        new Error('Network error')
      );
      
      const { result } = renderHook(() => useExport());
      
      let exportResult;
      await act(async () => {
        exportResult = await result.current.exportData(
          mockData, 
          'test-file', 
          'excel'
        );
      });
      
      expect(toast.error).toHaveBeenCalledWith('Network error');
      expect(exportResult.success).toBe(false);
      expect(result.current.exporting).toBe(false);
    });

    it('should handle export with generic error message', async () => {
      const mockData = [{ id: 1, name: 'Product 1' }];
      
      exportHelpers.exportToExcel.mockRejectedValue(new Error());
      
      const { result } = renderHook(() => useExport());
      
      await act(async () => {
        await result.current.exportData(mockData, 'test-file', 'excel');
      });
      
      expect(toast.error).toHaveBeenCalled();
    });
  });

  describe('Loading State', () => {
    it('should manage exporting state correctly', async () => {
      const mockData = [{ id: 1, name: 'Product 1' }];
      
      let resolveExport;
      const exportPromise = new Promise((resolve) => {
        resolveExport = resolve;
      });
      
      exportHelpers.exportToExcel.mockReturnValue(exportPromise);
      
      const { result } = renderHook(() => useExport());
      
      expect(result.current.exporting).toBe(false);
      
      act(() => {
        result.current.exportData(mockData, 'test-file', 'excel');
      });
      
      expect(result.current.exporting).toBe(true);
      
      await act(async () => {
        resolveExport({ success: true });
        await exportPromise;
      });
      
      await waitFor(() => {
        expect(result.current.exporting).toBe(false);
      });
    });

    it('should reset exporting state even on error', async () => {
      const mockData = [{ id: 1, name: 'Product 1' }];
      
      exportHelpers.exportToExcel.mockRejectedValue(new Error('Test error'));
      
      const { result } = renderHook(() => useExport());
      
      await act(async () => {
        await result.current.exportData(mockData, 'test-file', 'excel');
      });
      
      expect(result.current.exporting).toBe(false);
    });
  });

  describe('Multiple Exports', () => {
    it('should handle multiple sequential exports', async () => {
      const mockData = [{ id: 1, name: 'Product 1' }];
      
      exportHelpers.exportToExcel.mockResolvedValue({ success: true });
      exportHelpers.exportToCSV.mockResolvedValue({ success: true });
      
      const { result } = renderHook(() => useExport());
      
      await act(async () => {
        await result.current.exportData(mockData, 'test-file-1', 'excel');
      });
      
      expect(exportHelpers.exportToExcel).toHaveBeenCalledTimes(1);
      expect(result.current.exporting).toBe(false);
      
      await act(async () => {
        await result.current.exportData(mockData, 'test-file-2', 'csv');
      });
      
      expect(exportHelpers.exportToCSV).toHaveBeenCalledTimes(1);
      expect(result.current.exporting).toBe(false);
    });
  });
});
