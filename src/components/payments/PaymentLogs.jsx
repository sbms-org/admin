import { useState, useEffect, useMemo } from 'react';
import {
  Box,
  TextField,
  MenuItem,
  Grid,
  InputAdornment,
  Typography,
  Chip,
  Alert,
  Tooltip,
  IconButton,
  Button
} from '@mui/material';
import {
  Search as SearchIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  Refresh as RefreshIcon,
  Replay as ReplayIcon
} from '@mui/icons-material';
import DataTable from '../common/DataTable';
import StatusBadge from '../common/StatusBadge';
import ConfirmationModal from '../common/ConfirmationModal';
import { formatDateTime } from '../../utils/formatters';
import { paymentService } from '../../services/payments';
import { useDebounce } from '../../hooks/useDebounce';
import toast from 'react-hot-toast';

/**
 * PaymentLogs component displays payment logs with error messages
 * Shows timestamp, transaction ID, status, error details
 * Implements filtering by status and date
 * Includes retry functionality for failed payments
 * 
 * Requirements: US-2.7.3, US-2.7.4, AC-3.7.3, AC-3.7.4
 */
const PaymentLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [confirmRetry, setConfirmRetry] = useState({
    open: false,
    paymentId: null,
    transactionId: null
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0
  });
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    startDate: '',
    endDate: ''
  });

  // Debounce search input
  const debouncedSearch = useDebounce(filters.search, 500);

  // Fetch payment logs
  const fetchPaymentLogs = async () => {
    setLoading(true);
    try {
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        search: debouncedSearch,
        status: filters.status || undefined,
        startDate: filters.startDate || undefined,
        endDate: filters.endDate || undefined
      };

      const response = await paymentService.getPaymentLogs(params);
      
      setLogs(response.data || response.logs || []);
      setPagination(prev => ({
        ...prev,
        total: response.total || response.pagination?.total || 0
      }));
    } catch (error) {
      console.error('Error fetching payment logs:', error);
      toast.error('Failed to load payment logs');
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch logs when filters or pagination change
  useEffect(() => {
    fetchPaymentLogs();
  }, [pagination.page, pagination.limit, debouncedSearch, filters.status, filters.startDate, filters.endDate]);

  // Handle retry payment
  const handleRetryClick = (paymentId, transactionId) => {
    setConfirmRetry({
      open: true,
      paymentId,
      transactionId
    });
  };

  // Confirm retry payment
  const handleConfirmRetry = async () => {
    const { paymentId, transactionId } = confirmRetry;
    
    // Close modal immediately
    setConfirmRetry({
      open: false,
      paymentId: null,
      transactionId: null
    });
    
    setRetrying(true);
    try {
      await paymentService.retryPayment(paymentId);
      
      toast.success(`Payment retry initiated for transaction ${transactionId}`);
      
      // Refresh logs to show updated status
      fetchPaymentLogs();
    } catch (error) {
      console.error('Error retrying payment:', error);
      toast.error(error.response?.data?.message || 'Failed to retry payment');
    } finally {
      setRetrying(false);
    }
  };

  // Cancel retry
  const handleCancelRetry = () => {
    setConfirmRetry({
      open: false,
      paymentId: null,
      transactionId: null
    });
  };

  // Define table columns
  const columns = useMemo(() => [
    {
      id: 'timestamp',
      label: 'Timestamp',
      sortable: true,
      minWidth: 180,
      render: (row) => (
        <Typography variant="body2" fontFamily="monospace">
          {formatDateTime(row.createdAt || row.timestamp)}
        </Typography>
      )
    },
    {
      id: 'transactionId',
      label: 'Transaction ID',
      sortable: true,
      minWidth: 150,
      render: (row) => (
        <Typography variant="body2" fontWeight={600} fontFamily="monospace">
          {row.transactionId || row.transaction?.transactionId || 'N/A'}
        </Typography>
      )
    },
    {
      id: 'status',
      label: 'Status',
      sortable: true,
      minWidth: 120,
      render: (row) => (
        <StatusBadge status={row.status || row.logStatus} size="small" />
      )
    },
    {
      id: 'level',
      label: 'Level',
      sortable: true,
      minWidth: 100,
      render: (row) => {
        const level = row.level || row.logLevel || 'info';
        const colors = {
          error: 'error',
          warning: 'warning',
          info: 'info',
          success: 'success'
        };
        return (
          <Chip
            label={level.toUpperCase()}
            size="small"
            color={colors[level] || 'default'}
            variant="outlined"
          />
        );
      }
    },
    {
      id: 'message',
      label: 'Message',
      sortable: false,
      minWidth: 250,
      render: (row) => (
        <Box>
          <Typography variant="body2" noWrap>
            {row.message || row.logMessage || 'No message'}
          </Typography>
          {row.errorCode && (
            <Typography variant="caption" color="text.secondary">
              Code: {row.errorCode}
            </Typography>
          )}
        </Box>
      )
    },
    {
      id: 'errorDetails',
      label: 'Error Details',
      sortable: false,
      minWidth: 200,
      render: (row) => {
        const errorDetails = row.errorDetails || row.error || row.details;
        
        if (!errorDetails) {
          return (
            <Typography variant="body2" color="text.secondary">
              -
            </Typography>
          );
        }

        const errorText = typeof errorDetails === 'string' 
          ? errorDetails 
          : JSON.stringify(errorDetails);

        return (
          <Tooltip title={errorText} arrow>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <ErrorIcon fontSize="small" color="error" />
              <Typography 
                variant="body2" 
                color="error"
                sx={{ 
                  maxWidth: 180,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}
              >
                {errorText}
              </Typography>
            </Box>
          </Tooltip>
        );
      }
    },
    {
      id: 'source',
      label: 'Source',
      sortable: true,
      minWidth: 120,
      render: (row) => (
        <Chip
          label={row.source || row.paymentGateway || 'System'}
          size="small"
          variant="outlined"
          sx={{ textTransform: 'capitalize' }}
        />
      )
    },
    {
      id: 'actions',
      label: 'Actions',
      sortable: false,
      minWidth: 100,
      align: 'center',
      render: (row) => {
        const isFailed = row.status === 'failed' || row.level === 'error' || row.logLevel === 'error';
        const paymentId = row.paymentId || row.id;
        const transactionId = row.transactionId || row.transaction?.transactionId;
        
        if (!isFailed || !paymentId) {
          return (
            <Typography variant="body2" color="text.secondary">
              -
            </Typography>
          );
        }

        return (
          <Tooltip title="Retry failed payment">
            <IconButton
              size="small"
              color="primary"
              onClick={() => handleRetryClick(paymentId, transactionId)}
              disabled={retrying}
            >
              <ReplayIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        );
      }
    }
  ], [retrying]);

  // Handle filter changes
  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
    // Reset to first page when filters change
    setPagination(prev => ({
      ...prev,
      page: 1
    }));
  };

  // Handle page change
  const handlePageChange = (page) => {
    setPagination(prev => ({
      ...prev,
      page
    }));
  };

  // Handle rows per page change
  const handleRowsPerPageChange = (limit) => {
    setPagination(prev => ({
      ...prev,
      page: 1,
      limit
    }));
  };

  // Handle refresh
  const handleRefresh = () => {
    fetchPaymentLogs();
    toast.success('Payment logs refreshed');
  };

  // Calculate error count
  const errorCount = useMemo(() => {
    return logs.filter(log => 
      log.status === 'failed' || 
      log.level === 'error' || 
      log.logLevel === 'error'
    ).length;
  }, [logs]);

  return (
    <Box>
      {/* Error Summary Alert */}
      {errorCount > 0 && (
        <Alert 
          severity="warning" 
          icon={<ErrorIcon />}
          sx={{ mb: 3 }}
        >
          <Typography variant="body2">
            {errorCount} error{errorCount !== 1 ? 's' : ''} found in current page. 
            Review the logs below for details.
          </Typography>
        </Alert>
      )}

      {/* Filters */}
      <Box sx={{ mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          {/* Search */}
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search by transaction ID..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                )
              }}
            />
          </Grid>

          {/* Status Filter */}
          <Grid item xs={12} sm={6} md={2}>
            <TextField
              fullWidth
              select
              size="small"
              label="Status"
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
            >
              <MenuItem value="">All Statuses</MenuItem>
              <MenuItem value="success">Success</MenuItem>
              <MenuItem value="failed">Failed</MenuItem>
              <MenuItem value="pending">Pending</MenuItem>
              <MenuItem value="error">Error</MenuItem>
            </TextField>
          </Grid>

          {/* Start Date Filter */}
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              type="date"
              size="small"
              label="Start Date"
              value={filters.startDate}
              onChange={(e) => handleFilterChange('startDate', e.target.value)}
              InputLabelProps={{
                shrink: true
              }}
            />
          </Grid>

          {/* End Date Filter */}
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              type="date"
              size="small"
              label="End Date"
              value={filters.endDate}
              onChange={(e) => handleFilterChange('endDate', e.target.value)}
              InputLabelProps={{
                shrink: true
              }}
              inputProps={{
                min: filters.startDate
              }}
            />
          </Grid>

          {/* Refresh Button */}
          <Grid item xs={12} sm={6} md={1}>
            <Tooltip title="Refresh logs">
              <IconButton 
                onClick={handleRefresh}
                disabled={loading}
                color="primary"
                sx={{ 
                  border: 1, 
                  borderColor: 'divider',
                  borderRadius: 1
                }}
              >
                <RefreshIcon />
              </IconButton>
            </Tooltip>
          </Grid>
        </Grid>
      </Box>

      {/* Info Alert */}
      <Alert 
        severity="info" 
        icon={<InfoIcon />}
        sx={{ mb: 3 }}
      >
        <Typography variant="body2">
          Payment logs show detailed information about payment processing, including errors and warnings. 
          Use filters to narrow down specific issues.
        </Typography>
      </Alert>

      {/* Data Table */}
      <DataTable
        columns={columns}
        data={logs}
        loading={loading}
        pagination={pagination}
        onPageChange={handlePageChange}
        onRowsPerPageChange={handleRowsPerPageChange}
        emptyMessage="No payment logs found"
        stickyHeader
      />

      {/* Retry Confirmation Modal */}
      <ConfirmationModal
        open={confirmRetry.open}
        title="Retry Failed Payment"
        message={`Are you sure you want to retry the payment for transaction ${confirmRetry.transactionId || 'this transaction'}? This will attempt to process the payment again.`}
        onConfirm={handleConfirmRetry}
        onCancel={handleCancelRetry}
        confirmText="Retry Payment"
        cancelText="Cancel"
        severity="info"
      />
    </Box>
  );
};

export default PaymentLogs;
