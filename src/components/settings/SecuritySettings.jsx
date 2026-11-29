import React, { useState, useEffect } from 'react';
import {
  Box, TextField, Button, Grid, Card, CardContent, Typography,
  CircularProgress, Switch, FormControlLabel, Select, MenuItem, InputLabel, FormControl
} from '@mui/material';
import { settingsService } from '../../services/settings';
import toast from 'react-hot-toast';

const SecuritySettings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    session_inactivity_timeout: 30,
    session_token_refresh_interval: 15,
    upload_max_file_size_mb: 5,
    upload_max_image_size_mb: 2,
    pagination_default_limit: 10,
    pagination_limit_options: [10, 25, 50, 100],
  });

  useEffect(() => { fetchSettings(); }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await settingsService.getSettings();
      if (response.success && response.data) {
        const d = response.data;
        setFormData(prev => ({
          ...prev,
          session_inactivity_timeout: d.session_inactivity_timeout ?? prev.session_inactivity_timeout,
          session_token_refresh_interval: d.session_token_refresh_interval ?? prev.session_token_refresh_interval,
          upload_max_file_size_mb: d.upload_max_file_size_mb ?? prev.upload_max_file_size_mb,
          upload_max_image_size_mb: d.upload_max_image_size_mb ?? prev.upload_max_image_size_mb,
          pagination_default_limit: d.pagination_default_limit ?? prev.pagination_default_limit,
          pagination_limit_options: d.pagination_limit_options ?? prev.pagination_limit_options,
        }));
      }
    } catch (error) {
      console.error('Error fetching security settings:', error);
      toast.error('Failed to load security settings');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const groups = {};
      const types = {};

      Object.keys(formData).forEach(key => {
        if (key.startsWith('session')) {
          groups[key] = 'security';
          types[key] = 'number';
        } else if (key.startsWith('upload')) {
          groups[key] = 'upload';
          types[key] = 'number';
        } else if (key.startsWith('pagination')) {
          groups[key] = 'pagination';
          types[key] = key === 'pagination_limit_options' ? 'json' : 'number';
        }
      });

      const payload = {
        ...formData,
        pagination_limit_options: Array.isArray(formData.pagination_limit_options)
          ? formData.pagination_limit_options
          : JSON.parse(formData.pagination_limit_options || '[10,25,50,100]'),
      };

      const response = await settingsService.updateSettings(payload, groups, types);
      if (response.success) {
        toast.success('Security settings saved successfully');
        await fetchSettings();
      } else {
        toast.error(response.message || 'Failed to save settings');
      }
    } catch (error) {
      console.error('Error saving security settings:', error);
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
          <Typography variant="h6" gutterBottom>Session & Security</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Configure session timeouts and token refresh intervals
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Inactivity Timeout (minutes)" name="session_inactivity_timeout"
                type="number" value={formData.session_inactivity_timeout} onChange={handleChange} />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Token Refresh Interval (minutes)" name="session_token_refresh_interval"
                type="number" value={formData.session_token_refresh_interval} onChange={handleChange} />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>Upload Limits</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Configure maximum file sizes for uploads
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Max File Size (MB)" name="upload_max_file_size_mb"
                type="number" value={formData.upload_max_file_size_mb} onChange={handleChange} />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Max Image Size (MB)" name="upload_max_image_size_mb"
                type="number" value={formData.upload_max_image_size_mb} onChange={handleChange} />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>Pagination</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Configure default pagination settings for all list views
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Default Page Size" name="pagination_default_limit"
                type="number" value={formData.pagination_default_limit} onChange={handleChange} />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Page Size Options (JSON array)" name="pagination_limit_options"
                value={JSON.stringify(formData.pagination_limit_options)} onChange={(e) => {
                  try {
                    const parsed = JSON.parse(e.target.value);
                    setFormData(prev => ({ ...prev, pagination_limit_options: parsed }));
                  } catch {
                    setFormData(prev => ({ ...prev, pagination_limit_options: e.target.value }));
                  }
                }} helperText="Enter as JSON array, e.g. [10,25,50,100]" />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
        <Button type="submit" variant="contained" disabled={saving}
          startIcon={saving && <CircularProgress size={20} />}>
          {saving ? 'Saving...' : 'Save Security Settings'}
        </Button>
      </Box>
    </Box>
  );
};

export default SecuritySettings;