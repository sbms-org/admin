import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  TextField,
  MenuItem,
  Grid,
  CircularProgress,
  Alert,
  Divider,
} from '@mui/material';
import { paymentService } from '../../services/payments';
import toast from 'react-hot-toast';

const RecordPaymentModal = ({ open, onClose, onSuccess }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [formData, setFormData] = useState({
    type: 'featured_product',
    linked_id: '',
    chapa_tx_ref: '',
    amount: '',
    status: 'completed',
    notes: '',
  });
  const [pendingItems, setPendingItems] = useState([]);
  const [verificationResult, setVerificationResult] = useState(null);

  useEffect(() => {
    if (open) {
      setStep(1);
      setFormData({
        type: 'featured_product',
        linked_id: '',
        chapa_tx_ref: '',
        amount: '',
        status: 'completed',
        notes: '',
      });
      setVerificationResult(null);
      setPendingItems([]);
    }
  }, [open]);

  useEffect(() => {
    if (formData.type && open) {
      loadPendingItems();
    }
  }, [formData.type, open]);

  const loadPendingItems = async () => {
    try {
      const items = await paymentService.getPendingPayments(formData.type);
      setPendingItems(items);
    } catch (error) {
      console.error('Error loading pending items:', error);
      setPendingItems([]);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleVerify = async () => {
    if (!formData.chapa_tx_ref) {
      toast.error('Please enter a transaction reference');
      return;
    }

    setVerifying(true);
    try {
      const result = await paymentService.verifyChapaTransaction(formData.chapa_tx_ref);
      setVerificationResult(result);
      if (result.status === 'success' || result.data?.status === 'success') {
        setFormData(prev => ({
          ...prev,
          amount: prev.amount || result.data?.amount || result.amount,
          status: 'completed',
        }));
        toast.success('Transaction verified successfully');
      } else {
        toast.warning('Transaction status: ' + (result.status || 'unknown'));
      }
    } catch (error) {
      toast.error('Could not verify transaction with Chapa. You can still record it manually.');
      setVerificationResult({ status: 'unknown', message: error.message });
    } finally {
      setVerifying(false);
    }
  };

  const handleSubmit = async () => {
    if (!formData.chapa_tx_ref) {
      toast.error('Please enter a transaction reference');
      return;
    }
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    setLoading(true);
    try {
      await paymentService.createPayment({
        type: formData.type,
        linked_id: formData.linked_id || undefined,
        chapa_tx_ref: formData.chapa_tx_ref,
        amount: parseFloat(formData.amount),
        status: formData.status,
        notes: formData.notes,
      });

      toast.success('Payment recorded successfully');
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error('Error recording payment:', error);
      toast.error(error.message || 'Failed to record payment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Record Chapa Payment</DialogTitle>
      <DialogContent dividers>
        {step === 1 && (
          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Enter the payment details from a successful Chapa transaction.
            </Typography>

            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  select
                  label="Payment Type"
                  value={formData.type}
                  onChange={(e) => handleChange('type', e.target.value)}
                >
                  <MenuItem value="featured_product">Featured Product</MenuItem>
                  <MenuItem value="subscription">Subscription</MenuItem>
                </TextField>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  select
                  label="Link to Pending Record (optional)"
                  value={formData.linked_id}
                  onChange={(e) => handleChange('linked_id', e.target.value)}
                >
                  <MenuItem value="">-- Standalone (no link) --</MenuItem>
                  {pendingItems.map(item => (
                    <MenuItem key={item.id} value={item.id}>
                      {item.label}
                    </MenuItem>
                  ))}
                </TextField>
                {pendingItems.length === 0 && (
                  <Typography variant="caption" color="text.secondary">
                    No pending {formData.type === 'featured_product' ? 'featured products' : 'subscriptions'} found
                  </Typography>
                )}
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Chapa Transaction Reference (tx_ref)"
                  value={formData.chapa_tx_ref}
                  onChange={(e) => handleChange('chapa_tx_ref', e.target.value)}
                  placeholder="e.g. TX-1234567890-ABC123"
                  helperText="The unique transaction reference from Chapa"
                />
              </Grid>

              <Grid item xs={12}>
                <Button
                  variant="outlined"
                  onClick={handleVerify}
                  disabled={verifying || !formData.chapa_tx_ref}
                  fullWidth
                >
                  {verifying ? <CircularProgress size={20} sx={{ mr: 1 }} /> : null}
                  Verify with Chapa
                </Button>
              </Grid>

              {verificationResult && (
                <Grid item xs={12}>
                  <Alert
                    severity={verificationResult.status === 'success' ? 'success' : 'warning'}
                  >
                    {verificationResult.status === 'success'
                      ? 'Transaction verified successfully'
                      : `Verification: ${verificationResult.status || 'unknown'}${verificationResult.message ? ` - ${verificationResult.message}` : ''}`}
                  </Alert>
                </Grid>
              )}

              <Grid item xs={12}>
                <Divider />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Amount (ETB)"
                  type="number"
                  value={formData.amount}
                  onChange={(e) => handleChange('amount', e.target.value)}
                  required
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  select
                  label="Status"
                  value={formData.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                >
                  <MenuItem value="completed">Completed</MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="failed">Failed</MenuItem>
                </TextField>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  label="Notes (optional)"
                  value={formData.notes}
                  onChange={(e) => handleChange('notes', e.target.value)}
                />
              </Grid>
            </Grid>
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={loading || !formData.chapa_tx_ref}
        >
          {loading ? <CircularProgress size={20} sx={{ mr: 1 }} /> : null}
          Record Payment
        </Button>
      </DialogActions>
    </Dialog>
  );
};

RecordPaymentModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func,
};

export default RecordPaymentModal;
