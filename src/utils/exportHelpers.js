import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { formatCurrency, formatDate, formatNumber } from './formatters';

/**
 * Export Helpers
 * Utility functions for exporting data to Excel and PDF formats
 * Requirements: US-2.9.4, AC-3.9.3, AC-3.9.4
 */

/**
 * Export data to Excel format
 * @param {Array} data - Array of objects to export
 * @param {string} filename - Name of the file (without extension)
 * @param {Array} columns - Optional column configuration for custom headers
 */
export const exportToExcel = (data, filename = 'export', columns = null) => {
  try {
    // Transform data if columns are provided
    let exportData = data;
    
    if (columns && columns.length > 0) {
      exportData = data.map(row => {
        const transformedRow = {};
        columns.forEach(col => {
          const value = col.render ? col.render(row) : row[col.id];
          transformedRow[col.label] = value;
        });
        return transformedRow;
      });
    }

    // Create worksheet
    const worksheet = XLSX.utils.json_to_sheet(exportData);
    
    // Create workbook
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Data');
    
    // Auto-size columns
    const maxWidth = 50;
    const colWidths = [];
    
    if (exportData.length > 0) {
      Object.keys(exportData[0]).forEach((key, index) => {
        const maxLength = Math.max(
          key.length,
          ...exportData.map(row => String(row[key] || '').length)
        );
        colWidths[index] = { wch: Math.min(maxLength + 2, maxWidth) };
      });
      worksheet['!cols'] = colWidths;
    }
    
    // Generate file
    XLSX.writeFile(workbook, `${filename}.xlsx`);
    
    return { success: true };
  } catch (error) {
    console.error('Error exporting to Excel:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Export data to CSV format
 * @param {Array} data - Array of objects to export
 * @param {string} filename - Name of the file (without extension)
 * @param {Array} columns - Optional column configuration for custom headers
 */
export const exportToCSV = (data, filename = 'export', columns = null) => {
  try {
    // Transform data if columns are provided
    let exportData = data;
    
    if (columns && columns.length > 0) {
      exportData = data.map(row => {
        const transformedRow = {};
        columns.forEach(col => {
          const value = col.render ? col.render(row) : row[col.id];
          transformedRow[col.label] = value;
        });
        return transformedRow;
      });
    }

    // Create worksheet
    const worksheet = XLSX.utils.json_to_sheet(exportData);
    
    // Create workbook
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Data');
    
    // Generate CSV file
    XLSX.writeFile(workbook, `${filename}.csv`, { bookType: 'csv' });
    
    return { success: true };
  } catch (error) {
    console.error('Error exporting to CSV:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Export data to PDF format
 * @param {Array} data - Array of objects to export
 * @param {string} filename - Name of the file (without extension)
 * @param {Array} columns - Column configuration for table headers
 * @param {Object} options - Additional options (title, orientation, etc.)
 */
export const exportToPDF = (
  data,
  filename = 'export',
  columns = [],
  options = {}
) => {
  try {
    const {
      title = 'Report',
      orientation = 'landscape',
      pageSize = 'a4',
      showFooter = true,
      headerColor = [41, 128, 185],
      textColor = [0, 0, 0]
    } = options;

    // Create PDF document
    const doc = new jsPDF({
      orientation,
      unit: 'mm',
      format: pageSize
    });

    // Add title
    doc.setFontSize(16);
    doc.setTextColor(...textColor);
    doc.text(title, 14, 15);

    // Add date
    doc.setFontSize(10);
    doc.text(`Generated: ${formatDate(new Date())}`, 14, 22);

    // Prepare table headers
    const headers = columns.map(col => col.label);

    // Prepare table body
    const body = data.map(row => {
      return columns.map(col => {
        const value = col.render ? col.render(row) : row[col.id];
        return String(value || '');
      });
    });

    // Add table
    doc.autoTable({
      head: [headers],
      body: body,
      startY: 28,
      theme: 'grid',
      headStyles: {
        fillColor: headerColor,
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        halign: 'left'
      },
      styles: {
        fontSize: 9,
        cellPadding: 3,
        textColor: textColor
      },
      columnStyles: columns.reduce((acc, col, index) => {
        if (col.align === 'right') {
          acc[index] = { halign: 'right' };
        } else if (col.align === 'center') {
          acc[index] = { halign: 'center' };
        }
        return acc;
      }, {}),
      margin: { top: 28, left: 14, right: 14 },
      didDrawPage: (data) => {
        // Add footer with page numbers
        if (showFooter) {
          const pageCount = doc.internal.getNumberOfPages();
          doc.setFontSize(8);
          doc.setTextColor(128);
          const pageText = `Page ${data.pageNumber} of ${pageCount}`;
          const pageWidth = doc.internal.pageSize.getWidth();
          const pageHeight = doc.internal.pageSize.getHeight();
          doc.text(pageText, pageWidth - 30, pageHeight - 10);
        }
      }
    });

    // Save PDF
    doc.save(`${filename}.pdf`);

    return { success: true };
  } catch (error) {
    console.error('Error exporting to PDF:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Format data for export based on column configuration
 * @param {Array} data - Raw data array
 * @param {Array} columns - Column configuration
 * @returns {Array} Formatted data
 */
export const formatDataForExport = (data, columns) => {
  return data.map(row => {
    const formattedRow = {};
    columns.forEach(col => {
      const value = col.render ? col.render(row) : row[col.id];
      formattedRow[col.label] = value;
    });
    return formattedRow;
  });
};

/**
 * Get export filename with timestamp
 * @param {string} baseName - Base name for the file
 * @returns {string} Filename with timestamp
 */
export const getExportFilename = (baseName) => {
  const timestamp = new Date().toISOString().split('T')[0];
  return `${baseName}_${timestamp}`;
};
