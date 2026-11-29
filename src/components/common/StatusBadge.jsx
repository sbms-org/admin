import { Chip } from '@mui/material';
import { memo } from 'react';

const StatusBadge = ({ status, variant = 'default', size = 'medium' }) => {
  // Define status color mappings
  const statusConfig = {
    pending: {
      color: 'warning',
      label: 'Pending'
    },
    approved: {
      color: 'success',
      label: 'Approved'
    },
    rejected: {
      color: 'error',
      label: 'Rejected'
    },
    active: {
      color: 'success',
      label: 'Active'
    },
    inactive: {
      color: 'default',
      label: 'Inactive'
    },
    confirmed: {
      color: 'info',
      label: 'Confirmed'
    },
    processing: {
      color: 'info',
      label: 'Processing'
    },
    shipped: {
      color: 'primary',
      label: 'Shipped'
    },
    delivered: {
      color: 'success',
      label: 'Delivered'
    },
    cancelled: {
      color: 'error',
      label: 'Cancelled'
    },
    completed: {
      color: 'success',
      label: 'Completed'
    },
    failed: {
      color: 'error',
      label: 'Failed'
    },
    refunded: {
      color: 'warning',
      label: 'Refunded'
    },
    suspended: {
      color: 'error',
      label: 'Suspended'
    }
  };

  // Get configuration for the status, fallback to default
  const config = statusConfig[status?.toLowerCase()] || {
    color: 'default',
    label: status || 'Unknown'
  };

  return (
    <Chip
      label={config.label}
      color={config.color}
      variant={variant === 'outlined' ? 'outlined' : 'filled'}
      size={size}
      role="status"
      aria-label={`Status: ${config.label}`}
      sx={{
        fontWeight: 500,
        textTransform: 'capitalize'
      }}
    />
  );
};

// Memoize StatusBadge to prevent re-renders when status hasn't changed
export default memo(StatusBadge);
