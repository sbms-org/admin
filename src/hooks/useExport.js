import { useState } from 'react';
import { exportToExcel, exportToPDF, exportToCSV } from '../utils/exportHelpers';
import toast from 'react-hot-toast';

/**
 * useExport Hook
 * Custom hook for managing export operations
 * Requirements: US-2.9.4, AC-3.9.3, AC-3.9.4
 */
export const useExport = () => {
  const [exporting, setExporting] = useState(false);
  
  /**
   * Export data to specified format
   * @param {Array} data - Data to export
   * @param {string} filename - Name of the file (without extension)
   * @param {string} format - Export format ('excel', 'csv', or 'pdf')
   * @param {Array} columns - Optional column configuration
   * @param {Object} options - Additional options for PDF export
   */
  const handleExport = async (data, filename, format, columns = null, options = {}) => {
    setExporting(true);
    try {
      let result;
      
      if (format === 'excel') {
        result = await exportToExcel(data, filename, columns);
      } else if (format === 'csv') {
        result = await exportToCSV(data, filename, columns);
      } else if (format === 'pdf') {
        result = await exportToPDF(data, filename, columns, options);
      } else {
        throw new Error(`Unsupported format: ${format}`);
      }
      
      if (result.success) {
        toast.success(`Exported successfully as ${format.toUpperCase()}`);
      } else {
        throw new Error(result.error || 'Export failed');
      }
      
      return result;
    } catch (error) {
      console.error('Export error:', error);
      toast.error(error.message || 'Export failed');
      return { success: false, error: error.message };
    } finally {
      setExporting(false);
    }
  };
  
  return { 
    exporting, 
    exportData: handleExport 
  };
};

export default useExport;
