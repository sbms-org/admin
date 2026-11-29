import { useState } from 'react';
import PropTypes from 'prop-types';
import {
  Box,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Button,
  Alert,
  CircularProgress
} from '@mui/material';
import {
  Update as UpdateIcon,
  LocalShipping as ShippingIcon
} from '@mui/icons-material';
import { orderService } from '../../services/orders';
import { showSuccess, showError } from '../../utils/toast';

/**
 * OrderStatusUpdate component for updating order status
 * Provides status dropdown with available transitions and tracking number input
 * 
 * Requirements: US-2.6.3, US-2.6.4, AC-3.6.3
 */

// Define order status transitions
const STATUS_TRANSITIONS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: []
};

// Status labels for display
const STATUS_LABELS = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled'
};

const OrderStatusUpdate = ({ orderId, currentStatus, onStatusUpdated }) => {
  const [selectedStatus, setSelectedStatus] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [carrier, setCarrier] = useState('');
  const [estimatedDelivery, setEstimatedDelivery] = useState('');
  const [notes, setNotes] = useState('');
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);

  // Admin Override: allow any status except the current one
  const availableStatuses = Object.keys(STATUS_LABELS).filter(s => s !== currentStatus);

  const handleStatusChange = (event) => {
    setSelectedStatus(event.target.value);
    setError(null);
  };

  const handleTrackingNumberChange = (event) => {
    setTrackingNumber(event.target.value);
  };

  const handleUpdate = async () => {
    // Validation
    if (!selectedStatus) {
      setError('Please select a status');
      return;
    }

    // Require tracking number for shipped status
    if (selectedStatus === 'shipped' && !trackingNumber.trim()) {
      setError('Tracking number is required when marking order as shipped');
      return;
    }

    setUpdating(true);
    setError(null);

    try {
      await orderService.updateOrderStatus(
        orderId,
        selectedStatus,
        {
          trackingNumber: trackingNumber.trim() || undefined,
          carrier: carrier.trim() || undefined,
          estimatedDelivery: estimatedDelivery || undefined,
          notes: notes.trim() || undefined,
        }
      );

      showSuccess(`Order status updated to ${STATUS_LABELS[selectedStatus]}`);
      
      // Reset form
      setSelectedStatus('');
      setTrackingNumber('');
      setCarrier('');
      setEstimatedDelivery('');
      setNotes('');

      // Notify parent component
      if (onStatusUpdated) {
        onStatusUpdated(selectedStatus, trackingNumber);
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to update order status';
      setError(errorMessage);
      showError(errorMessage);
    } finally {
      setUpdating(false);
    }
  };

  // If no transitions available, show message
  if (availableStatuses.length === 0) {
    return (
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Order Status Update
        </Typography>
        <Alert severity="info">
          No status updates available for {STATUS_LABELS[currentStatus]} orders.
        </Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ mb: 3 }}>
      <Typography variant="h6" gutterBottom>
        Order Status Update
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {/* Current Status Display */}
        <Box>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Current Status
          </Typography>
          <Typography variant="body1" fontWeight={600} textTransform="capitalize">
            {STATUS_LABELS[currentStatus]}
          </Typography>
        </Box>

        {/* Status Dropdown */}
        <FormControl fullWidth>
          <InputLabel id="order-status-select-label">New Status</InputLabel>
          <Select
            labelId="order-status-select-label"
            id="order-status-select"
            value={selectedStatus}
            label="New Status"
            onChange={handleStatusChange}
            disabled={updating}
          >
            {availableStatuses.map((status) => (
              <MenuItem key={status} value={status}>
                {STATUS_LABELS[status]}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* Tracking Info Inputs - Show when shipped is selected */}
        {selectedStatus === 'shipped' && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              fullWidth
              label="Tracking Number"
              placeholder="Enter tracking number"
              value={trackingNumber}
              onChange={handleTrackingNumberChange}
              disabled={updating}
              required
              InputProps={{
                startAdornment: <ShippingIcon sx={{ mr: 1, color: 'text.secondary' }} />
              }}
              helperText="Required for shipped status"
            />
            
            <TextField
              fullWidth
              label="Carrier (e.g., DHL, FedEx)"
              value={carrier}
              onChange={(e) => setCarrier(e.target.value)}
              disabled={updating}
            />

            <TextField
              fullWidth
              label="Estimated Delivery Date"
              type="date"
              InputLabelProps={{ shrink: true }}
              value={estimatedDelivery}
              onChange={(e) => setEstimatedDelivery(e.target.value)}
              disabled={updating}
            />

            <TextField
              fullWidth
              label="Notes"
              multiline
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              disabled={updating}
            />
          </Box>
        )}

        {/* Update Button */}
        <Button
          variant="contained"
          color="primary"
          onClick={handleUpdate}
          disabled={!selectedStatus || updating}
          startIcon={updating ? <CircularProgress size={20} /> : <UpdateIcon />}
          fullWidth
        >
          {updating ? 'Updating...' : 'Update Status'}
        </Button>

        {/* Info Alert */}
        <Alert severity="info" sx={{ mt: 1 }}>
          Customer will be notified via email when the status is updated.
        </Alert>
      </Box>
    </Box>
  );
};

OrderStatusUpdate.propTypes = {
  orderId: PropTypes.number.isRequired,
  currentStatus: PropTypes.oneOf([
    'pending',
    'confirmed',
    'processing',
    'shipped',
    'delivered',
    'cancelled'
  ]).isRequired,
  onStatusUpdated: PropTypes.func
};

export default OrderStatusUpdate;
