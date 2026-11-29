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
  Chip,
} from '@mui/material';
import {
  Close as CloseIcon,
  Receipt as ReceiptIcon,
  Payment as PaymentIcon,
  CalendarToday as CalendarIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
} from '@mui/icons-material';
import StatusBadge from '../common/StatusBadge';
import { formatDateTime, formatCurrency } from '../../utils/formatters';

const TransactionDetailsModal = ({ open, transaction, onClose }) => {
  if (!transaction) return null;

  const renderFeaturedProductDetails = () => {
    const fp = transaction.featured_product;
    if (!fp) return null;

    return (
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Featured Product Details
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" color="text.secondary">Product</Typography>
              <Typography variant="body1" fontWeight={600}>
                {fp.product_name || 'N/A'}
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" color="text.secondary">Pharmacy</Typography>
              <Typography variant="body1" fontWeight={600}>
                {fp.pharmacy_name || 'N/A'}
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" color="text.secondary">Duration</Typography>
              <Typography variant="body1">
                {fp.duration_days ? `${fp.duration_days} days` : 'N/A'}
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" color="text.secondary">Featured Period</Typography>
              <Typography variant="body1">
                {fp.start_date ? formatDateTime(fp.start_date) : 'N/A'}
                {fp.end_date ? ` - ${formatDateTime(fp.end_date)}` : ''}
              </Typography>
            </Box>
          </Grid>
          {fp.auto_renew && (
            <Grid item xs={12}>
              <Chip label="Auto-Renew Enabled" size="small" color="info" variant="outlined" />
            </Grid>
          )}
        </Grid>
      </Box>
    );
  };

  const renderSubscriptionDetails = () => {
    const sub = transaction.subscription;
    if (!sub) return null;

    return (
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Subscription Details
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" color="text.secondary">Pharmacy</Typography>
              <Typography variant="body1" fontWeight={600}>
                {sub.pharmacy_name || 'N/A'}
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" color="text.secondary">Plan Type</Typography>
              <Chip
                label={sub.subscription_type === 'monthly' ? 'Monthly' : 'Yearly'}
                size="small"
                color={sub.subscription_type === 'yearly' ? 'primary' : 'default'}
                variant="outlined"
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" color="text.secondary">Start Date</Typography>
              <Typography variant="body1">
                {sub.start_date ? formatDateTime(sub.start_date) : 'N/A'}
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" color="text.secondary">End Date</Typography>
              <Typography variant="body1">
                {sub.end_date ? formatDateTime(sub.end_date) : 'N/A'}
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" color="text.secondary">Auto-Renew</Typography>
              <Chip
                label={sub.auto_renew ? 'Enabled' : 'Disabled'}
                size="small"
                color={sub.auto_renew ? 'success' : 'default'}
                variant="outlined"
              />
            </Box>
          </Grid>
          {sub.renewal_count > 0 && (
            <Grid item xs={12} sm={6}>
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary">Renewals</Typography>
                <Typography variant="body1">{sub.renewal_count} time(s)</Typography>
              </Box>
            </Grid>
          )}
        </Grid>
      </Box>
    );
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      aria-labelledby="transaction-details-dialog-title"
    >
      <DialogTitle id="transaction-details-dialog-title">
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">Transaction Details</Typography>
          <IconButton onClick={onClose} size="small" aria-label="close">
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent dividers>
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            <ReceiptIcon fontSize="small" sx={{ mr: 1, verticalAlign: 'middle' }} />
            Transaction Information
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary">Transaction ID</Typography>
                <Typography variant="body1" fontWeight={600} fontFamily="monospace">
                  {transaction.chapa_tx_ref || transaction.transaction_id || transaction.id}
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Box sx={{ mb: 2 }}>
                <CalendarIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                <Typography variant="subtitle2" color="text.secondary">Date</Typography>
                <Typography variant="body1">
                  {formatDateTime(transaction.created_at)}
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary">Status</Typography>
                <StatusBadge status={transaction.status} />
              </Box>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary">Amount</Typography>
                <Typography variant="h6" color="primary">
                  {formatCurrency(transaction.amount)}
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Box sx={{ mb: 2 }}>
                <PaymentIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                <Typography variant="subtitle2" color="text.secondary">Method</Typography>
                <Chip
                  label={transaction.payment_method || 'Chapa'}
                  size="small"
                  variant="outlined"
                  sx={{ textTransform: 'capitalize' }}
                />
              </Box>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary">Type</Typography>
                <Chip
                  label={transaction.payment_type === 'featured_product' ? 'Featured Product' : 'Subscription'}
                  size="small"
                  color={transaction.payment_type === 'featured_product' ? 'primary' : 'secondary'}
                  variant="outlined"
                />
              </Box>
            </Grid>
          </Grid>
        </Box>

        <Divider sx={{ my: 3 }} />

        {transaction.payment_type === 'featured_product' && renderFeaturedProductDetails()}
        {transaction.payment_type === 'subscription' && renderSubscriptionDetails()}

        <Divider sx={{ my: 3 }} />

        {transaction.status === 'completed' && (
          <Box sx={{ mt: 3 }}>
            <CheckCircleIcon color="success" sx={{ mr: 1, verticalAlign: 'middle' }} />
            <Typography variant="body1" color="success.main" display="inline">
              Transaction completed successfully
            </Typography>
          </Box>
        )}

        {transaction.status === 'failed' && (
          <Box sx={{ mt: 3 }}>
            <ErrorIcon color="error" sx={{ mr: 1, verticalAlign: 'middle' }} />
            <Typography variant="body1" color="error.main" display="inline">
              Transaction failed
            </Typography>
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} variant="outlined">Close</Button>
      </DialogActions>
    </Dialog>
  );
};

TransactionDetailsModal.propTypes = {
  open: PropTypes.bool.isRequired,
  transaction: PropTypes.object,
  onClose: PropTypes.func.isRequired,
};

export default TransactionDetailsModal;
