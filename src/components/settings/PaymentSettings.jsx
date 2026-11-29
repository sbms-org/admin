import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  MenuItem,
  Typography,
  CircularProgress,
  InputAdornment,
  FormHelperText
} from '@mui/material';
import { settingsService } from '../../services/settings';
import toast from 'react-hot-toast';

// Payment gateway options
const PAYMENT_GATEWAYS = [
  { value: 'chapa', label: 'Chapa' },
  { value: 'stripe', label: 'Stripe' },
  { value: 'paypal', label: 'PayPal' },
  { value: 'flutterwave', label: 'Flutterwave' }
];

const PaymentSettings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    paymentGateway: 'chapa',
    platformCommissionRate: '',
    sellerCommissionRate: '',
    minimumOrderAmount: '',
    taxRate: '',
    taxEnabled: true
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await settingsService.getSettings();
      if (response.success && response.data) {
        setFormData({
          paymentGateway: response.data.paymentGateway || 'chapa',
          platformCommissionRate: response.data.platformCommissionRate || '',
          sellerCommissionRate: response.data.sellerCommissionRate || '',
          minimumOrderAmount: response.data.minimumOrderAmount || '',
          taxRate: response.data.taxRate || '',
          taxEnabled: response.data.taxEnabled !== false
        });
      }
    } catch (error) {
      console.error('Error fetching payment settings:', error);
      toast.error('Failed to load payment settings');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    // Validate commission rates
    if (formData.platformCommissionRate) {
      const rate = parseFloat(formData.platformCommissionRate);
      if (isNaN(rate) || rate < 0 || rate > 100) {
        toast.error('Platform commission rate must be between 0 and 100');
        return false;
      }
    }

    if (formData.sellerCommissionRate) {
      const rate = parseFloat(formData.sellerCommissionRate);
      if (isNaN(rate) || rate < 0 || rate > 100) {
        toast.error('Seller commission rate must be between 0 and 100');
        return false;
      }
    }

    // Validate minimum order amount
    if (formData.minimumOrderAmount) {
      const amount = parseFloat(formData.minimumOrderAmount);
      if (isNaN(amount) || amount < 0) {
        toast.error('Minimum order amount must be a positive number');
        return false;
      }
    }

    // Validate tax rate
    if (formData.taxRate) {
      const rate = parseFloat(formData.taxRate);
      if (isNaN(rate) || rate < 0 || rate > 100) {
        toast.error('Tax rate must be between 0 and 100');
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setSaving(true);
      
      const submitData = {
        paymentGateway: formData.paymentGateway,
        platformCommissionRate: formData.platformCommissionRate ? parseFloat(formData.platformCommissionRate) : null,
        sellerCommissionRate: formData.sellerCommissionRate ? parseFloat(formData.sellerCommissionRate) : null,
        minimumOrderAmount: formData.minimumOrderAmount ? parseFloat(formData.minimumOrderAmount) : null,
        taxRate: formData.taxRate ? parseFloat(formData.taxRate) : null,
        taxEnabled: formData.taxEnabled
      };

      const response = await settingsService.updateSettings(submitData);
      
      if (response.success) {
        toast.success('Payment settings saved successfully');
        await fetchSettings();
      } else {
        toast.error(response.message || 'Failed to save payment settings');
      }
    } catch (error) {
      console.error('Error saving payment settings:', error);
      toast.error(error.response?.data?.message || 'Failed to save payment settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box component="form" onSubmit={handleSubmit}>
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Payment Settings
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Configure payment gateway and commission settings
          </Typography>

          <Grid container spacing={3}>
            {/* Payment Gateway Selection */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
                Payment Gateway
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                select
                label="Payment Gateway"
                name="paymentGateway"
                value={formData.paymentGateway}
                onChange={handleInputChange}
                required
                helperText="Select the primary payment gateway for transactions"
              >
                {PAYMENT_GATEWAYS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Commission Rates Section */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" sx={{ mt: 2, mb: 1, fontWeight: 600 }}>
                Commission Rates
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Configure commission rates for platform and sellers
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Platform Commission Rate"
                name="platformCommissionRate"
                type="number"
                value={formData.platformCommissionRate}
                onChange={handleInputChange}
                InputProps={{
                  endAdornment: <InputAdornment position="end">%</InputAdornment>,
                  inputProps: { min: 0, max: 100, step: 0.01 }
                }}
                helperText="Percentage commission charged by the platform on each sale"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Seller Commission Rate"
                name="sellerCommissionRate"
                type="number"
                value={formData.sellerCommissionRate}
                onChange={handleInputChange}
                InputProps={{
                  endAdornment: <InputAdornment position="end">%</InputAdornment>,
                  inputProps: { min: 0, max: 100, step: 0.01 }
                }}
                helperText="Percentage commission retained by sellers on each sale"
              />
            </Grid>

            {/* Order Settings Section */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" sx={{ mt: 2, mb: 1, fontWeight: 600 }}>
                Order Settings
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Minimum Order Amount"
                name="minimumOrderAmount"
                type="number"
                value={formData.minimumOrderAmount}
                onChange={handleInputChange}
                InputProps={{
                  startAdornment: <InputAdornment position="start">ETB</InputAdornment>,
                  inputProps: { min: 0, step: 0.01 }
                }}
                helperText="Minimum order amount required for checkout"
              />
            </Grid>

            {/* Tax Configuration Section */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" sx={{ mt: 2, mb: 1, fontWeight: 600 }}>
                Tax Configuration
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Tax Rate"
                name="taxRate"
                type="number"
                value={formData.taxRate}
                onChange={handleInputChange}
                InputProps={{
                  endAdornment: <InputAdornment position="end">%</InputAdornment>,
                  inputProps: { min: 0, max: 100, step: 0.01 }
                }}
                helperText="Default tax rate applied to orders"
              />
              <FormHelperText>
                Leave empty if tax is not applicable or varies by region
              </FormHelperText>
            </Grid>

            {/* Information Box */}
            <Grid item xs={12}>
              <Box 
                sx={{ 
                  p: 2, 
                  bgcolor: 'info.lighter', 
                  borderRadius: 1,
                  border: '1px solid',
                  borderColor: 'info.light'
                }}
              >
                <Typography variant="body2" color="info.dark">
                  <strong>Note:</strong> Commission rates and tax settings will be applied to all new orders. 
                  Existing orders will retain their original rates. Make sure to configure these settings 
                  carefully as they directly impact revenue calculations.
                </Typography>
              </Box>
            </Grid>

            {/* Save Button */}
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 2 }}>
                <Button
                  variant="outlined"
                  onClick={fetchSettings}
                  disabled={saving}
                >
                  Reset
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={saving}
                  startIcon={saving && <CircularProgress size={20} />}
                >
                  {saving ? 'Saving...' : 'Save Settings'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
};

export default PaymentSettings;
