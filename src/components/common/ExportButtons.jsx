import { useState } from 'react';
import { memo } from 'react';
import {
  Box,
  Button,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  CircularProgress
} from '@mui/material';
import {
  FileDownload as FileDownloadIcon,
  TableChart as ExcelIcon,
  PictureAsPdf as PdfIcon,
  Description as CsvIcon
} from '@mui/icons-material';
import { exportToExcel, exportToCSV, exportToPDF, getExportFilename } from '../../utils/exportHelpers';
import toast from 'react-hot-toast';

/**
 * ExportButtons Component
 * Provides export functionality for Excel, PDF, and CSV formats
 * Requirements: US-2.9.4, AC-3.9.3
 * 
 * @param {Array} data - Data to export
 * @param {string} filename - Base filename for export
 * @param {Array} columns - Column configuration for formatting
 * @param {Array} formats - Export formats to show ['excel', 'pdf', 'csv']
 * @param {Object} pdfOptions - Additional options for PDF export
 * @param {boolean} disabled - Disable export buttons
 * @param {string} variant - Button variant ('contained' | 'outlined' | 'text')
 */
const ExportButtons = ({
  data = [],
  filename = 'export',
  columns = [],
  formats = ['excel', 'pdf', 'csv'],
  pdfOptions = {},
  disabled = false,
  variant = 'outlined'
}) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [exporting, setExporting] = useState(false);
  const open = Boolean(anchorEl);

  // Handle menu open
  const handleClick = (event) => {
    if (data.length === 0) {
      toast.error('No data available to export');
      return;
    }
    setAnchorEl(event.currentTarget);
  };

  // Handle menu close
  const handleClose = () => {
    setAnchorEl(null);
  };

  // Handle export
  const handleExport = async (format) => {
    handleClose();
    setExporting(true);

    try {
      const exportFilename = getExportFilename(filename);
      let result;

      switch (format) {
        case 'excel':
          result = exportToExcel(data, exportFilename, columns);
          break;
        case 'csv':
          result = exportToCSV(data, exportFilename, columns);
          break;
        case 'pdf':
          result = exportToPDF(data, exportFilename, columns, {
            title: pdfOptions.title || filename,
            ...pdfOptions
          });
          break;
        default:
          throw new Error('Invalid export format');
      }

      if (result.success) {
        toast.success(`Exported successfully as ${format.toUpperCase()}`);
      } else {
        throw new Error(result.error || 'Export failed');
      }
    } catch (error) {
      console.error('Export error:', error);
      toast.error(error.message || 'Failed to export data');
    } finally {
      setExporting(false);
    }
  };

  // Export format configurations
  const exportFormats = {
    excel: {
      label: 'Export to Excel',
      icon: ExcelIcon,
      color: '#1D6F42'
    },
    pdf: {
      label: 'Export to PDF',
      icon: PdfIcon,
      color: '#D32F2F'
    },
    csv: {
      label: 'Export to CSV',
      icon: CsvIcon,
      color: '#1976D2'
    }
  };

  return (
    <Box>
      <Button
        variant={variant}
        startIcon={exporting ? <CircularProgress size={16} /> : <FileDownloadIcon />}
        onClick={handleClick}
        disabled={disabled || exporting || data.length === 0}
        aria-controls={open ? 'export-menu' : undefined}
        aria-haspopup="true"
        aria-expanded={open ? 'true' : undefined}
        aria-label="Export data"
        id="export-button"
      >
        {exporting ? 'Exporting...' : 'Export'}
      </Button>

      <Menu
        id="export-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        MenuListProps={{
          'aria-labelledby': 'export-button',
        }}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        {formats.map((format) => {
          const config = exportFormats[format];
          if (!config) return null;

          const Icon = config.icon;

          return (
            <MenuItem
              key={format}
              onClick={() => handleExport(format)}
              disabled={exporting}
              aria-label={config.label}
            >
              <ListItemIcon>
                <Icon sx={{ color: config.color }} />
              </ListItemIcon>
              <ListItemText>{config.label}</ListItemText>
            </MenuItem>
          );
        })}
      </Menu>
    </Box>
  );
};

// Memoize ExportButtons to prevent re-renders when props haven't changed
export default memo(ExportButtons);
