import React, { useState, useEffect } from 'react';
import {
  Box, TextField, Button, Grid, Card, CardContent, Typography,
  CircularProgress, IconButton, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper
} from '@mui/material';
import { Add, Delete } from '@mui/icons-material';
import { settingsService } from '../../services/settings';
import toast from 'react-hot-toast';

const FeaturedProductSettings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pricePerMonth, setPricePerMonth] = useState(100);
  const [durationOptions, setDurationOptions] = useState([
    { days: 30, label: '1 Month', months: 1 },
    { days: 90, label: '3 Months', months: 3 },
    { days: 180, label: '6 Months', months: 6 },
    { days: 365, label: '1 Year', months: 12 },
  ]);

  useEffect(() => { fetchSettings(); }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await settingsService.getSettingsByGroup('featured');
      if (response.success && response.data) {
        const d = response.data;
        if (d.featured_price_per_month) setPricePerMonth(Number(d.featured_price_per_month));
        if (d.featured_duration_options && Array.isArray(d.featured_duration_options)) {
          setDurationOptions(d.featured_duration_options);
        }
      }
    } catch (error) {
      console.error('Error fetching featured product settings:', error);
      toast.error('Failed to load featured product settings');
    } finally {
      setLoading(false);
    }
  };

  const handleAddOption = () => {
    setDurationOptions(prev => [...prev, { days: 30, label: '', months: 1 }]);
  };

  const handleRemoveOption = (index) => {
    setDurationOptions(prev => prev.filter((_, i) => i !== index));
  };

  const handleOptionChange = (index, field, value) => {
    setDurationOptions(prev => prev.map((opt, i) =>
      i === index ? { ...opt, [field]: field === 'label' ? value : Number(value) } : opt
    ));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const groups = { featured_price_per_month: 'featured', featured_duration_options: 'featured' };
      const types = { featured_price_per_month: 'number', featured_duration_options: 'json' };
      const payload = {
        featured_price_per_month: pricePerMonth,
        featured_duration_options: durationOptions,
      };

      const response = await settingsService.updateSettings(payload, groups, types);
      if (response.success) {
        toast.success('Featured product settings saved successfully');
        await fetchSettings();
      } else {
        toast.error(response.message || 'Failed to save settings');
      }
    } catch (error) {
      console.error('Error saving featured product settings:', error);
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
          <Typography variant="h6" gutterBottom>Featured Products Pricing</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Configure pricing for product featuring/boosting
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Price Per Month (ETB)" type="number"
                value={pricePerMonth}
                onChange={(e) => setPricePerMonth(Number(e.target.value))} />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">Duration Options</Typography>
            <Button startIcon={<Add />} onClick={handleAddOption} size="small" variant="outlined">
              Add Option
            </Button>
          </Box>

          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Label</TableCell>
                  <TableCell>Days</TableCell>
                  <TableCell>Months</TableCell>
                  <TableCell>Price (ETB)</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {durationOptions.map((opt, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <TextField size="small" value={opt.label}
                        onChange={(e) => handleOptionChange(i, 'label', e.target.value)} />
                    </TableCell>
                    <TableCell>
                      <TextField size="small" type="number" value={opt.days}
                        onChange={(e) => handleOptionChange(i, 'days', e.target.value)} />
                    </TableCell>
                    <TableCell>
                      <TextField size="small" type="number" value={opt.months}
                        onChange={(e) => handleOptionChange(i, 'months', e.target.value)} />
                    </TableCell>
                    <TableCell>
                      {Math.ceil((opt.days / 30) * pricePerMonth)} ETB
                    </TableCell>
                    <TableCell align="center">
                      <IconButton size="small" color="error" onClick={() => handleRemoveOption(i)}>
                        <Delete fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
        <Button type="submit" variant="contained" disabled={saving}
          startIcon={saving && <CircularProgress size={20} />}>
          {saving ? 'Saving...' : 'Save Featured Product Settings'}
        </Button>
      </Box>
    </Box>
  );
};

export default FeaturedProductSettings;