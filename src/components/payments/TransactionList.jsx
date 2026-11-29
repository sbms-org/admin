import { useState, useEffect, useMemo } from 'react';
import {
  Box,
  TextField,
  MenuItem,
  Grid,
  InputAdornment,
  Typography,
  Chip,
  Button,
} from '@mui/material';
import {
  Search as SearchIcon,
  Visibility as VisibilityIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import DataTable from '../common/DataTable';
import StatusBadge from '../common/StatusBadge';
import TransactionDetailsModal from './TransactionDetailsModal';
import RecordPaymentModal from './RecordPaymentModal';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { paymentService } from '../../services/payments';
import { useDebounce } from '../../hooks/useDebounce';
import toast from 'react-hot-toast';

const typeColors = {
  featured_product: 'primary',
  subscription: 'secondary',
};

const typeLabels = {
  featured_product: 'Featured Product',
  subscription: 'Subscription',
};

const TransactionList = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
  });
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    type: '',
  });
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [recordModalOpen, setRecordModalOpen] = useState(false);

  const debouncedSearch = useDebounce(filters.search, 500);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        search: debouncedSearch,
        status: filters.status || undefined,
        type: filters.type || undefined,
      };

      const response = await paymentService.getTransactions(params);

      setTransactions(response.data || response.transactions || []);
      setPagination(prev => ({
        ...prev,
        total: response.total || response.pagination?.total || 0,
      }));
    } catch (error) {
      console.error('Error fetching transactions:', error);
      toast.error('Failed to load transactions');
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [pagination.page, pagination.limit, debouncedSearch, filters.status, filters.type]);

  const columns = useMemo(() => [
    {
      id: 'transaction_id',
      label: 'Transaction ID',
      sortable: true,
      render: (row) => (
        <Typography variant="body2" fontWeight={600} fontFamily="monospace">
          {row.chapa_tx_ref || row.transaction_id || row.id || 'N/A'}
        </Typography>
      ),
    },
    {
      id: 'type',
      label: 'Type',
      sortable: true,
      render: (row) => (
        <Chip
          label={typeLabels[row.payment_type] || row.payment_type}
          size="small"
          color={typeColors[row.payment_type] || 'default'}
          variant="outlined"
        />
      ),
    },
    {
      id: 'reference',
      label: 'Reference',
      sortable: true,
      render: (row) => (
        <Box>
          {row.payment_type === 'featured_product' && row.featured_product && (
            <>
              <Typography variant="body2" fontWeight={500}>
                {row.featured_product.product_name || 'N/A'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {row.featured_product.pharmacy_name || ''}
              </Typography>
            </>
          )}
          {row.payment_type === 'subscription' && row.subscription && (
            <>
              <Typography variant="body2" fontWeight={500}>
                {row.subscription.subscription_type === 'monthly' ? 'Monthly Plan' : 'Yearly Plan'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {row.subscription.pharmacy_name || ''}
              </Typography>
            </>
          )}
        </Box>
      ),
    },
    {
      id: 'amount',
      label: 'Amount',
      sortable: true,
      align: 'right',
      render: (row) => (
        <Typography variant="body2" fontWeight={600}>
          {formatCurrency(row.amount)}
        </Typography>
      ),
    },
    {
      id: 'status',
      label: 'Status',
      sortable: true,
      render: (row) => (
        <StatusBadge status={row.status} size="small" />
      ),
    },
    {
      id: 'createdAt',
      label: 'Date',
      sortable: true,
      render: (row) => (
        <Typography variant="body2">
          {formatDateTime(row.created_at)}
        </Typography>
      ),
    },
  ], []);

  const actions = useMemo(() => [
    {
      label: 'View Details',
      icon: <VisibilityIcon fontSize="small" />,
      onClick: (row) => {
        setSelectedTransaction(row);
        setModalOpen(true);
      },
    },
  ], []);

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, page }));
  };

  const handleRowsPerPageChange = (limit) => {
    setPagination(prev => ({ ...prev, page: 1, limit }));
  };

  const handleRowClick = (row) => {
    setSelectedTransaction(row);
    setModalOpen(true);
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setSelectedTransaction(null);
  };

  const handleRecordPaymentSuccess = () => {
    setRecordModalOpen(false);
    fetchTransactions();
    toast.success('Payment recorded successfully');
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setRecordModalOpen(true)}
        >
          Record Payment
        </Button>
      </Box>

      <Box sx={{ mb: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search by transaction, product, or pharmacy..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>

          <Grid item xs={12} sm={4} md={3}>
            <TextField
              fullWidth
              select
              size="small"
              label="Type"
              value={filters.type}
              onChange={(e) => handleFilterChange('type', e.target.value)}
            >
              <MenuItem value="">All Types</MenuItem>
              <MenuItem value="featured_product">Featured Product</MenuItem>
              <MenuItem value="subscription">Subscription</MenuItem>
            </TextField>
          </Grid>

          <Grid item xs={12} sm={4} md={3}>
            <TextField
              fullWidth
              select
              size="small"
              label="Status"
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
            >
              <MenuItem value="">All Statuses</MenuItem>
              <MenuItem value="completed">Completed</MenuItem>
              <MenuItem value="pending">Pending</MenuItem>
              <MenuItem value="failed">Failed</MenuItem>
              <MenuItem value="expired">Expired</MenuItem>
              <MenuItem value="cancelled">Cancelled</MenuItem>
            </TextField>
          </Grid>
        </Grid>
      </Box>

      <DataTable
        columns={columns}
        data={transactions}
        loading={loading}
        pagination={pagination}
        onPageChange={handlePageChange}
        onRowsPerPageChange={handleRowsPerPageChange}
        onRowClick={handleRowClick}
        actions={actions}
        emptyMessage="No payments found"
        stickyHeader
      />

      <TransactionDetailsModal
        open={modalOpen}
        transaction={selectedTransaction}
        onClose={handleModalClose}
      />

      <RecordPaymentModal
        open={recordModalOpen}
        onClose={() => setRecordModalOpen(false)}
        onSuccess={handleRecordPaymentSuccess}
      />
    </Box>
  );
};

export default TransactionList;
