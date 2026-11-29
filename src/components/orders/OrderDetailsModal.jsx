import { useEffect, useState, memo } from 'react';
import PropTypes from 'prop-types';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Grid,
  Divider,
  IconButton,
  CircularProgress,
  Alert,
  Paper
} from '@mui/material';
import {
  Close as CloseIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  CalendarToday as CalendarIcon,
  Payment as PaymentIcon,
  LocalShipping as ShippingIcon
} from '@mui/icons-material';
import { orderService } from '../../services/orders';
import StatusBadge from '../common/StatusBadge';
import OrderTimeline from './OrderTimeline';
import OrderStatusUpdate from './OrderStatusUpdate';
import { formatDate, formatCurrency } from '../../utils/formatters';
import { showError } from '../../utils/toast';

/**
 * OrderDetailsModal component displays complete order information
 * Shows order details, customer info, items, and timeline
 * 
 * Requirements: US-2.6.2, AC-3.6.2
 */
const OrderDetailsModal = ({ open, orderId, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (open && orderId) {
      fetchOrderDetails();
    }
  }, [open, orderId]);

  const fetchOrderDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await orderService.getOrderById(orderId);
      setOrder(response.order || response);
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch order details';
      setError(errorMessage);
      showError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setOrder(null);
    setError(null);
    onClose();
  };

  const handleStatusUpdated = (newStatus, trackingNumber) => {
    // Refresh order details after status update
    fetchOrderDetails();
  };

  const handlePrescriptionAction = async (status) => {
    try {
      setLoading(true);
      await orderService.updatePrescriptionStatus(orderId, status);
      fetchOrderDetails();
    } catch (err) {
      showError(err.message || 'Failed to update prescription status');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      aria-labelledby="order-details-dialog-title"
    >
      <DialogTitle id="order-details-dialog-title">
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">
            Order Details {order && `#${order.orderNumber || order.id}`}
          </Typography>
          <IconButton
            onClick={handleClose}
            size="small"
            aria-label="close"
          >
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent dividers>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        ) : order ? (
          <>
            {/* Order Information Section */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Order Information
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Typography variant="subtitle2" color="text.secondary" sx={{ minWidth: 120 }}>
                      Order Number:
                    </Typography>
                    <Typography variant="body1" fontWeight={600}>
                      #{order.orderNumber || order.id}
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <CalendarIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                    <Typography variant="subtitle2" color="text.secondary" sx={{ minWidth: 100 }}>
                      Order Date:
                    </Typography>
                    <Typography variant="body1">
                      {formatDate(order.createdAt || order.orderDate)}
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Typography variant="subtitle2" color="text.secondary" sx={{ minWidth: 120 }}>
                      Status:
                    </Typography>
                    <StatusBadge status={order.status} />
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <PaymentIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                    <Typography variant="subtitle2" color="text.secondary" sx={{ minWidth: 100 }}>
                      Payment:
                    </Typography>
                    <Box>
                      <Typography variant="body2" textTransform="capitalize">
                        {order.paymentMethod || 'N/A'}
                      </Typography>
                      {order.paymentStatus && (
                        <StatusBadge 
                          status={order.paymentStatus} 
                          size="small" 
                          variant="outlined"
                        />
                      )}
                    </Box>
                  </Box>
                </Grid>

                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Typography variant="subtitle2" color="text.secondary" sx={{ minWidth: 120 }}>
                      Total Amount:
                    </Typography>
                    <Typography variant="h6" color="primary">
                      {formatCurrency(order.totalAmount || order.total)}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </Box>

            <Divider sx={{ my: 3 }} />

            {/* Customer Details Section */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Customer Details
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Typography variant="subtitle2" color="text.secondary" sx={{ minWidth: 100 }}>
                      Name:
                    </Typography>
                    <Typography variant="body1">
                      {order.customer?.fullName || order.customerName || 'N/A'}
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <EmailIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                    <Typography variant="subtitle2" color="text.secondary" sx={{ minWidth: 80 }}>
                      Email:
                    </Typography>
                    <Typography variant="body1">
                      {order.customer?.email || order.customerEmail || 'N/A'}
                    </Typography>
                  </Box>
                </Grid>

                {(order.customer?.phone || order.customerPhone) && (
                  <Grid item xs={12} sm={6}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <PhoneIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                      <Typography variant="subtitle2" color="text.secondary" sx={{ minWidth: 80 }}>
                        Phone:
                      </Typography>
                      <Typography variant="body1">
                        {order.customer?.phone || order.customerPhone}
                      </Typography>
                    </Box>
                  </Grid>
                )}

                {order.customer?.orderCount !== undefined && (
                  <Grid item xs={12} sm={6}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Typography variant="subtitle2" color="text.secondary" sx={{ minWidth: 100 }}>
                        Order History:
                      </Typography>
                      <Typography variant="body1">
                        {order.customer.orderCount} orders
                      </Typography>
                    </Box>
                  </Grid>
                )}
              </Grid>
            </Box>

            <Divider sx={{ my: 3 }} />

            {/* Shipping Address Section */}
            {order.shippingAddress && (
              <>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="h6" gutterBottom>
                    <ShippingIcon fontSize="small" sx={{ mr: 1, verticalAlign: 'middle' }} />
                    Shipping Address
                  </Typography>
                  <Paper variant="outlined" sx={{ p: 2 }}>
                    <Typography variant="body1">
                      {order.shippingAddress.fullName || order.shippingAddress.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {order.shippingAddress.addressLine1}
                    </Typography>
                    {order.shippingAddress.addressLine2 && (
                      <Typography variant="body2" color="text.secondary">
                        {order.shippingAddress.addressLine2}
                      </Typography>
                    )}
                    <Typography variant="body2" color="text.secondary">
                      {order.shippingAddress.city}, {order.shippingAddress.state || order.shippingAddress.region} {order.shippingAddress.postalCode || order.shippingAddress.zipCode}
                    </Typography>
                    {order.shippingAddress.country && (
                      <Typography variant="body2" color="text.secondary">
                        {order.shippingAddress.country}
                      </Typography>
                    )}
                    {order.shippingAddress.phone && (
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        Phone: {order.shippingAddress.phone}
                      </Typography>
                    )}
                  </Paper>
                </Box>

                <Divider sx={{ my: 3 }} />
              </>
            )}

            {/* Order Items Section */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Order Items
              </Typography>
              <Paper variant="outlined">
                {order.items && order.items.length > 0 ? (
                  <>
                    {order.items.map((item, index) => (
                      <Box
                        key={item.id || index}
                        sx={{
                          p: 2,
                          display: 'flex',
                          alignItems: 'center',
                          borderBottom: index < order.items.length - 1 ? 1 : 0,
                          borderColor: 'divider'
                        }}
                      >
                        {/* Product Image */}
                        {item.product?.image && (
                          <Box
                            component="img"
                            src={item.product.image}
                            alt={item.product.name || item.productName}
                            sx={{
                              width: 60,
                              height: 60,
                              objectFit: 'cover',
                              borderRadius: 1,
                              mr: 2
                            }}
                          />
                        )}

                        {/* Product Details */}
                        <Box sx={{ flexGrow: 1 }}>
                          <Typography variant="body1" fontWeight={600}>
                            {item.product?.name || item.productName}
                          </Typography>
                          {item.product?.sku && (
                            <Typography variant="caption" color="text.secondary">
                              SKU: {item.product.sku}
                            </Typography>
                          )}
                          <Typography variant="body2" color="text.secondary">
                            {formatCurrency(item.price)} × {item.quantity}
                          </Typography>
                        </Box>

                        {/* Subtotal */}
                        <Typography variant="body1" fontWeight={600}>
                          {formatCurrency(item.price * item.quantity)}
                        </Typography>
                      </Box>
                    ))}

                    {/* Order Summary */}
                    <Box sx={{ p: 2, bgcolor: 'background.default' }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2">Subtotal:</Typography>
                        <Typography variant="body2">
                          {formatCurrency(order.subtotal || order.totalAmount)}
                        </Typography>
                      </Box>
                      
                      {order.shippingCost !== undefined && order.shippingCost > 0 && (
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="body2">Shipping:</Typography>
                          <Typography variant="body2">
                            {formatCurrency(order.shippingCost)}
                          </Typography>
                        </Box>
                      )}

                      {order.tax !== undefined && order.tax > 0 && (
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="body2">Tax:</Typography>
                          <Typography variant="body2">
                            {formatCurrency(order.tax)}
                          </Typography>
                        </Box>
                      )}

                      {order.discount !== undefined && order.discount > 0 && (
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="body2" color="success.main">Discount:</Typography>
                          <Typography variant="body2" color="success.main">
                            -{formatCurrency(order.discount)}
                          </Typography>
                        </Box>
                      )}

                      <Divider sx={{ my: 1 }} />
                      
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="h6">Total:</Typography>
                        <Typography variant="h6" color="primary">
                          {formatCurrency(order.totalAmount || order.total)}
                        </Typography>
                      </Box>
                    </Box>
                  </>
                ) : (
                  <Box sx={{ p: 4, textAlign: 'center' }}>
                    <Typography variant="body1" color="text.secondary">
                      No items found
                    </Typography>
                  </Box>
                )}
              </Paper>
            </Box>

            {/* Tracking Number */}
            {order.trackingNumber && (
              <Box sx={{ mb: 3 }}>
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'info.lighter' }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Tracking Number
                  </Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {order.trackingNumber}
                  </Typography>
                </Paper>
              </Box>
            )}

            {/* Notes */}
            {order.notes && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Notes
                </Typography>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    {order.notes}
                  </Typography>
                </Paper>
              </Box>
            )}

            {/* Order Timeline */}
            <Box sx={{ mb: 3 }}>
              <OrderTimeline 
                timeline={order.timeline || []}
                currentStatus={order.status}
              />
            </Box>

            {/* Order Status Update */}
            <Box sx={{ mb: 3 }}>
              <OrderStatusUpdate
                orderId={order.id}
                currentStatus={order.status}
                onStatusUpdated={handleStatusUpdated}
              />
            </Box>

            {/* Prescription Verification Section */}
            {order.prescription_url && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Prescription Verification
                </Typography>
                <Paper variant="outlined" sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="subtitle2" color="text.secondary">Status:</Typography>
                      <StatusBadge status={order.prescription_status} />
                    </Box>
                  </Box>
                  
                  <Box 
                    component="img"
                    src={order.prescription_url}
                    alt="Uploaded Prescription"
                    sx={{ 
                      width: '100%', 
                      maxHeight: 400, 
                      objectFit: 'contain',
                      borderRadius: 1,
                      cursor: 'zoom-in',
                      bgcolor: 'grey.100'
                    }}
                    onClick={() => window.open(order.prescription_url, '_blank')}
                  />

                  {order.prescription_status === 'pending' && (
                    <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
                      <Button 
                        variant="contained" 
                        color="success" 
                        fullWidth
                        onClick={() => handlePrescriptionAction('approved')}
                      >
                        Approve Prescription
                      </Button>
                      <Button 
                        variant="contained" 
                        color="error" 
                        fullWidth
                        onClick={() => handlePrescriptionAction('rejected')}
                      >
                        Reject Prescription
                      </Button>
                    </Box>
                  )}
                </Paper>
              </Box>
            )}
          </>
        ) : (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="body1" color="text.secondary">
              No order data available
            </Typography>
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} variant="outlined">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

OrderDetailsModal.propTypes = {
  open: PropTypes.bool.isRequired,
  orderId: PropTypes.number,
  onClose: PropTypes.func.isRequired
};

// Memoize OrderDetailsModal to prevent re-renders when props haven't changed
export default memo(OrderDetailsModal);
