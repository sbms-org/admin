import React, { useState, useEffect } from 'react';
import {
  Box, TextField, Button, Grid, Card, CardContent, Typography,
  CircularProgress, Switch, FormControlLabel
} from '@mui/material';
import { settingsService } from '../../services/settings';
import toast from 'react-hot-toast';

const FEE_GROUPS = ['fees', 'inventory'];

const PlatformFeesSettings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    commission_rate: '12.0',
    seller_commission_rate: '10.0',
    tax_rate: 0,
    tax_enabled: false,
    minimum_order_amount: 0,
    shipping_fee: 0,
    low_stock_threshold: 10,
    expiry_warning_days: 7,
  });

  useEffect(() => { fetchSettings(); }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const allData = {};
      for (const group of FEE_GROUPS) {
        const response = await settingsService.getSettingsByGroup(group);
        if (response.success && response.data) {
          Object.assign(allData, response.data);
        }
      }
      if (Object.keys(allData).length > 0) {
        setFormData(prev => ({
          ...prev,
          commission_rate: allData.commission_rate ?? prev.commission_rate,
          seller_commission_rate: allData.seller_commission_rate ?? prev.seller_commission_rate,
          tax_rate: allData.tax_rate ?? prev.tax_rate,
          tax_enabled: allData.tax_enabled === true || allData.tax_enabled === 'true',
          minimum_order_amount: allData.minimum_order_amount ?? prev.minimum_order_amount,
          shipping_fee: allData.shipping_fee ?? prev.shipping_fee,
          low_stock_threshold: allData.low_stock_threshold ?? prev.low_stock_threshold,
          expiry_warning_days: allData.expiry_warning_days ?? prev.expiry_warning_days,
        }));
      }
    } catch (error) {
      console.error('Error fetching fee settings:', error);
      toast.error('Failed to load fee settings');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const groups = {};
      const types = {};
      const payload = {};

      Object.entries(formData).forEach(([key, value]) => {
        payload[key] = value;
        if (['commission_rate', 'seller_commission_rate'].includes(key)) {
          groups[key] = 'fees';
          types[key] = 'string';
        } else if (key === 'tax_enabled') {
          groups[key] = 'fees';
          types[key] = 'boolean';
        } else if (['low_stock_threshold', 'expiry_warning_days'].includes(key)) {
          groups[key] = 'inventory';
          types[key] = 'number';
        } else {
          groups[key] = 'fees';
          types[key] = 'number';
        }
      });

      const response = await settingsService.updateSettings(payload, groups, types);
      if (response.success) {
        toast.success('Fee and limit settings saved successfully');
        await fetchSettings();
      } else {
        toast.error(response.message || 'Failed to save settings');
      }
    } catch (error) {
      console.error('Error saving fee settings:', error);
      toast.error('Failed to save settings');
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
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>Platform Fees</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Configure commission rates, taxes, and fees
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Platform Commission Rate (%)" name="commission_rate"
                value={formData.commission_rate} onChange={handleChange}
                helperText="Percentage taken from each sale" />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Default Seller Commission Rate (%)" name="seller_commission_rate"
                value={formData.seller_commission_rate} onChange={handleChange}
                helperText="Default commission for new sellers" />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Tax Rate (%)" name="tax_rate" type="number"
                value={formData.tax_rate} onChange={handleChange} />
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControlLabel
                control={<Switch name="tax_enabled" checked={formData.tax_enabled} onChange={handleChange} />}
                label="Enable Tax Calculation" />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Minimum Order Amount (ETB)" name="minimum_order_amount" type="number"
                value={formData.minimum_order_amount} onChange={handleChange} />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Shipping Fee (ETB)" name="shipping_fee" type="number"
                value={formData.shipping_fee} onChange={handleChange}
                helperText="Set to 0 for free shipping" />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>Inventory & Alerts</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Configure inventory thresholds and warning periods
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Low Stock Threshold" name="low_stock_threshold" type="number"
                value={formData.low_stock_threshold} onChange={handleChange}
                helperText="Alert when stock falls below this" />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Expiry Warning (days)" name="expiry_warning_days" type="number"
                value={formData.expiry_warning_days} onChange={handleChange}
                helperText="Warn X days before subscription/featured expiry" />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
        <Button type="submit" variant="contained" disabled={saving}
          startIcon={saving && <CircularProgress size={20} />}>
          {saving ? 'Saving...' : 'Save Fees & Limits'}
        </Button>
      </Box>
    </Box>
  );
};

export default PlatformFeesSettings;