import { useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Typography, Chip } from '@mui/material';
import {
  Visibility as VisibilityIcon,
  Edit as EditIcon
} from '@mui/icons-material';
import DataTable from '../common/DataTable';
import StatusBadge from '../common/StatusBadge';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { setPagination, setSelectedOrder } from '../../store/orderSlice';

/**
 * OrderList component displays orders in a DataTable
 * Shows columns: Order Number, Customer, Date, Items, Total, Status, Payment, Actions
 * Implements pagination
 * 
 * Requirements: US-2.6.1, AC-3.6.1
 */
const OrderList = () => {
  const dispatch = useDispatch();
  const { orders, pagination, loading } = useSelector((state) => state.orders);

  // Define table columns
  const columns = useMemo(() => [
    {
      id: 'orderNumber',
      label: 'Order Number',
      sortable: true,
      render: (row) => (
        <Typography variant="body2" fontWeight={600}>
          #{row.orderNumber}
        </Typography>
      )
    },
    {
      id: 'customer',
      label: 'Customer',
      sortable: true,
      render: (row) => (
        <Box>
          <Typography variant="body2">
            {row.customer?.fullName || row.customerName || 'N/A'}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {row.customer?.email || row.customerEmail || ''}
          </Typography>
        </Box>
      )
    },
    {
      id: 'createdAt',
      label: 'Date',
      sortable: true,
      render: (row) => (
        <Typography variant="body2">
          {formatDate(row.createdAt || row.orderDate)}
        </Typography>
      )
    },
    {
      id: 'items',
      label: 'Items',
      align: 'center',
      render: (row) => (
        <Chip
          label={row.itemCount || row.items?.length || 0}
          size="small"
          variant="outlined"
        />
      )
    },
    {
      id: 'totalAmount',
      label: 'Total',
      sortable: true,
      align: 'right',
      render: (row) => (
        <Typography variant="body2" fontWeight={600}>
          {formatCurrency(row.totalAmount || row.total)}
        </Typography>
      )
    },
    {
      id: 'status',
      label: 'Status',
      sortable: true,
      render: (row) => (
        <StatusBadge status={row.status} size="small" />
      )
    },
    {
      id: 'paymentMethod',
      label: 'Payment',
      render: (row) => (
        <Box>
          <Typography variant="body2" textTransform="capitalize">
            {row.paymentMethod || 'N/A'}
          </Typography>
          {row.paymentStatus && (
            <StatusBadge 
              status={row.paymentStatus} 
              size="small" 
              variant="outlined"
            />
          )}
        </Box>
      )
    }
  ], []);

  // Define row actions
  const actions = useMemo(() => [
    {
      label: 'View Details',
      icon: <VisibilityIcon fontSize="small" />,
      onClick: (row) => {
        dispatch(setSelectedOrder(row));
        // Modal will be opened in parent component (Orders page)
      }
    },
    {
      label: 'Update Status',
      icon: <EditIcon fontSize="small" />,
      onClick: (row) => {
        dispatch(setSelectedOrder(row));
        // Status update modal will be opened in parent component
      }
    }
  ], [dispatch]);

  // Handle page change
  const handlePageChange = (page) => {
    dispatch(setPagination({ page }));
  };

  // Handle rows per page change
  const handleRowsPerPageChange = (limit) => {
    dispatch(setPagination({ page: 1, limit }));
  };

  // Handle row click
  const handleRowClick = (row) => {
    dispatch(setSelectedOrder(row));
    // Modal will be opened in parent component
  };

  return (
    <Box sx={{ mt: 3 }}>
      <DataTable
        columns={columns}
        data={orders}
        loading={loading}
        pagination={pagination}
        onPageChange={handlePageChange}
        onRowsPerPageChange={handleRowsPerPageChange}
        onRowClick={handleRowClick}
        actions={actions}
        emptyMessage="No orders found"
        stickyHeader
      />
    </Box>
  );
};

export default OrderList;
