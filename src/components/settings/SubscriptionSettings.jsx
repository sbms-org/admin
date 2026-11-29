import React, { useState, useEffect } from 'react';
import {
  Box, TextField, Button, Grid, Card, CardContent, Typography,
  CircularProgress, Divider, IconButton, Chip
} from '@mui/material';
import { Add, Delete } from '@mui/icons-material';
import { settingsService } from '../../services/settings';
import toast from 'react-hot-toast';

const SETTING_GROUP = 'subscription';

const SubscriptionSettings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    subscription_monthly_price: 500,
    subscription_yearly_price: 5000,
    subscription_monthly_label: 'Monthly Plan',
    subscription_yearly_label: 'Yearly Plan',
    subscription_monthly_duration_days: 30,
    subscription_yearly_duration_days: 365,
    subscription_monthly_featured_slots: 5,
    subscription_yearly_featured_slots: 10,
    subscription_monthly_features: ['Full platform access', 'Unlimited products', 'Featured products: 5/month', 'Priority support'],
    subscription_yearly_features: ['Everything in Monthly', '2 months FREE', 'Featured products: 10/month', 'Dedicated account manager', 'Advanced analytics'],
  });
  const [monthlyFeatures, setMonthlyFeatures] = useState([]);
  const [yearlyFeatures, setYearlyFeatures] = useState([]);
  const [newMonthlyFeature, setNewMonthlyFeature] = useState('');
  const [newYearlyFeature, setNewYearlyFeature] = useState('');

  useEffect(() => { fetchSettings(); }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await settingsService.getSettingsByGroup(SETTING_GROUP);
      if (response.success && response.data) {
        const d = response.data;
        setFormData(prev => ({
          ...prev,
          subscription_monthly_price: d.subscription_monthly_price ?? prev.subscription_monthly_price,
          subscription_yearly_price: d.subscription_yearly_price ?? prev.subscription_yearly_price,
          subscription_monthly_label: d.subscription_monthly_label ?? prev.subscription_monthly_label,
          subscription_yearly_label: d.subscription_yearly_label ?? prev.subscription_yearly_label,
          subscription_monthly_duration_days: d.subscription_monthly_duration_days ?? prev.subscription_monthly_duration_days,
          subscription_yearly_duration_days: d.subscription_yearly_duration_days ?? prev.subscription_yearly_duration_days,
          subscription_monthly_featured_slots: d.subscription_monthly_featured_slots ?? prev.subscription_monthly_featured_slots,
          subscription_yearly_featured_slots: d.subscription_yearly_featured_slots ?? prev.subscription_yearly_featured_slots,
        }));
        if (d.subscription_monthly_features) {
          setMonthlyFeatures(Array.isArray(d.subscription_monthly_features) ? d.subscription_monthly_features : []);
        } else {
          setMonthlyFeatures(formData.subscription_monthly_features);
        }
        if (d.subscription_yearly_features) {
          setYearlyFeatures(Array.isArray(d.subscription_yearly_features) ? d.subscription_yearly_features : []);
        } else {
          setYearlyFeatures(formData.subscription_yearly_features);
        }
      }
    } catch (error) {
      console.error('Error fetching subscription settings:', error);
      toast.error('Failed to load subscription settings');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const addMonthlyFeature = () => {
    if (newMonthlyFeature.trim()) {
      setMonthlyFeatures(prev => [...prev, newMonthlyFeature.trim()]);
      setNewMonthlyFeature('');
    }
  };

  const removeMonthlyFeature = (index) => {
    setMonthlyFeatures(prev => prev.filter((_, i) => i !== index));
  };

  const addYearlyFeature = () => {
    if (newYearlyFeature.trim()) {
      setYearlyFeatures(prev => [...prev, newYearlyFeature.trim()]);
      setNewYearlyFeature('');
    }
  };

  const removeYearlyFeature = (index) => {
    setYearlyFeatures(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const groups = {};
      const types = {};
      const payload = { ...formData };

      Object.keys(payload).forEach(key => {
        groups[key] = SETTING_GROUP;
        types[key] = key.includes('price') || key.includes('duration') || key.includes('slot') || key.includes('days') ? 'number' : 'string';
      });

      payload.subscription_monthly_features = monthlyFeatures;
      payload.subscription_yearly_features = yearlyFeatures;
      types.subscription_monthly_features = 'json';
      types.subscription_yearly_features = 'json';
      groups.subscription_monthly_features = SETTING_GROUP;
      groups.subscription_yearly_features = SETTING_GROUP;

      const response = await settingsService.updateSettings(payload, groups, types);
      if (response.success) {
        toast.success('Subscription settings saved successfully');
        await fetchSettings();
      } else {
        toast.error(response.message || 'Failed to save settings');
      }
    } catch (error) {
      console.error('Error saving subscription settings:', error);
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
          <Typography variant="h6" gutterBottom>Subscription Plans</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Configure pharmacy subscription plans, pricing, and features
          </Typography>

          <Grid container spacing={3}>
            {/* Monthly Plan */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>Monthly Plan</Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Monthly Price (ETB)" name="subscription_monthly_price"
                type="number" value={formData.subscription_monthly_price} onChange={handleChange} />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Plan Label" name="subscription_monthly_label"
                value={formData.subscription_monthly_label} onChange={handleChange} />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Duration (days)" name="subscription_monthly_duration_days"
                type="number" value={formData.subscription_monthly_duration_days} onChange={handleChange} />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Featured Product Slots" name="subscription_monthly_featured_slots"
                type="number" value={formData.subscription_monthly_featured_slots} onChange={handleChange} />
            </Grid>
            <Grid item xs={12}>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Monthly Plan Features</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                {monthlyFeatures.map((f, i) => (
                  <Chip key={i} label={f} onDelete={() => removeMonthlyFeature(i)} size="small" />
                ))}
              </Box>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <TextField size="small" placeholder="Add a feature" value={newMonthlyFeature}
                  onChange={(e) => setNewMonthlyFeature(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addMonthlyFeature(); } }} />
                <IconButton size="small" color="primary" onClick={addMonthlyFeature}><Add /></IconButton>
              </Box>
            </Grid>

            <Grid item xs={12}><Divider sx={{ my: 1 }} /></Grid>

            {/* Yearly Plan */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>Yearly Plan</Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Yearly Price (ETB)" name="subscription_yearly_price"
                type="number" value={formData.subscription_yearly_price} onChange={handleChange} />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Plan Label" name="subscription_yearly_label"
                value={formData.subscription_yearly_label} onChange={handleChange} />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Duration (days)" name="subscription_yearly_duration_days"
                type="number" value={formData.subscription_yearly_duration_days} onChange={handleChange} />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Featured Product Slots" name="subscription_yearly_featured_slots"
                type="number" value={formData.subscription_yearly_featured_slots} onChange={handleChange} />
            </Grid>
            <Grid item xs={12}>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Yearly Plan Features</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                {yearlyFeatures.map((f, i) => (
                  <Chip key={i} label={f} onDelete={() => removeYearlyFeature(i)} size="small" />
                ))}
              </Box>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <TextField size="small" placeholder="Add a feature" value={newYearlyFeature}
                  onChange={(e) => setNewYearlyFeature(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addYearlyFeature(); } }} />
                <IconButton size="small" color="primary" onClick={addYearlyFeature}><Add /></IconButton>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button type="submit" variant="contained" disabled={saving} startIcon={saving && <CircularProgress size={20} />}>
          {saving ? 'Saving...' : 'Save Subscription Settings'}
        </Button>
      </Box>
    </Box>
  );
};

export default SubscriptionSettings;