import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  MenuItem,
  Avatar,
  IconButton,
  Typography,
  CircularProgress
} from '@mui/material';
import { PhotoCamera } from '@mui/icons-material';
import { settingsService } from '../../services/settings';
import toast from 'react-hot-toast';

// Timezone options (common timezones)
const TIMEZONES = [
  { value: 'Africa/Addis_Ababa', label: 'East Africa Time (EAT) - UTC+3' },
  { value: 'UTC', label: 'Coordinated Universal Time (UTC)' },
  { value: 'America/New_York', label: 'Eastern Time (ET) - UTC-5' },
  { value: 'America/Chicago', label: 'Central Time (CT) - UTC-6' },
  { value: 'America/Denver', label: 'Mountain Time (MT) - UTC-7' },
  { value: 'America/Los_Angeles', label: 'Pacific Time (PT) - UTC-8' },
  { value: 'Europe/London', label: 'Greenwich Mean Time (GMT) - UTC+0' },
  { value: 'Europe/Paris', label: 'Central European Time (CET) - UTC+1' },
  { value: 'Asia/Dubai', label: 'Gulf Standard Time (GST) - UTC+4' },
  { value: 'Asia/Kolkata', label: 'India Standard Time (IST) - UTC+5:30' },
  { value: 'Asia/Shanghai', label: 'China Standard Time (CST) - UTC+8' },
  { value: 'Asia/Tokyo', label: 'Japan Standard Time (JST) - UTC+9' },
  { value: 'Australia/Sydney', label: 'Australian Eastern Time (AET) - UTC+10' }
];

// Currency options
const CURRENCIES = [
  { value: 'ETB', label: 'Ethiopian Birr (ETB)', symbol: 'Br' },
  { value: 'USD', label: 'US Dollar (USD)', symbol: '$' },
  { value: 'EUR', label: 'Euro (EUR)', symbol: '€' },
  { value: 'GBP', label: 'British Pound (GBP)', symbol: '£' },
  { value: 'JPY', label: 'Japanese Yen (JPY)', symbol: '¥' },
  { value: 'CNY', label: 'Chinese Yuan (CNY)', symbol: '¥' },
  { value: 'INR', label: 'Indian Rupee (INR)', symbol: '₹' },
  { value: 'AED', label: 'UAE Dirham (AED)', symbol: 'د.إ' }
];

// Language options
const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'am', label: 'Amharic (አማርኛ)' },
  { value: 'es', label: 'Spanish (Español)' },
  { value: 'fr', label: 'French (Français)' },
  { value: 'de', label: 'German (Deutsch)' },
  { value: 'ar', label: 'Arabic (العربية)' },
  { value: 'zh', label: 'Chinese (中文)' },
  { value: 'ja', label: 'Japanese (日本語)' }
];

const GeneralSettings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [logoPreview, setLogoPreview] = useState(null);
  const [formData, setFormData] = useState({
    platformName: '',
    logo: null,
    contactEmail: '',
    contactPhone: '',
    contactAddress: '',
    timezone: 'Africa/Addis_Ababa',
    currency: 'ETB',
    language: 'en'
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
          platformName: response.data.platformName || '',
          logo: null,
          contactEmail: response.data.contactEmail || '',
          contactPhone: response.data.contactPhone || '',
          contactAddress: response.data.contactAddress || '',
          timezone: response.data.timezone || 'Africa/Addis_Ababa',
          currency: response.data.currency || 'ETB',
          language: response.data.language || 'en'
        });
        if (response.data.logoUrl) {
          setLogoPreview(response.data.logoUrl);
        }
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
      toast.error('Failed to load settings');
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

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file');
        return;
      }
      
      // Validate file size (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        toast.error('Image size should be less than 2MB');
        return;
      }

      setFormData(prev => ({
        ...prev,
        logo: file
      }));

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.platformName.trim()) {
      toast.error('Platform name is required');
      return;
    }
    
    if (!formData.contactEmail.trim()) {
      toast.error('Contact email is required');
      return;
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.contactEmail)) {
      toast.error('Please enter a valid email address');
      return;
    }

    try {
      setSaving(true);
      
      // Prepare form data for multipart/form-data if logo is present
      const submitData = new FormData();
      submitData.append('platformName', formData.platformName);
      submitData.append('contactEmail', formData.contactEmail);
      submitData.append('contactPhone', formData.contactPhone);
      submitData.append('contactAddress', formData.contactAddress);
      submitData.append('timezone', formData.timezone);
      submitData.append('currency', formData.currency);
      submitData.append('language', formData.language);
      
      if (formData.logo) {
        submitData.append('logo', formData.logo);
      }

      const response = await settingsService.updateSettings(submitData);
      
      if (response.success) {
        toast.success('Settings saved successfully');
        // Refresh settings to get updated logo URL
        await fetchSettings();
      } else {
        toast.error(response.message || 'Failed to save settings');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error(error.response?.data?.message || 'Failed to save settings');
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
            General Settings
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Configure general platform settings and preferences
          </Typography>

          <Grid container spacing={3}>
            {/* Platform Name */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Platform Name"
                name="platformName"
                value={formData.platformName}
                onChange={handleInputChange}
                required
                helperText="The name of your e-commerce platform"
              />
            </Grid>

            {/* Logo Upload */}
            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                Platform Logo
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar
                  src={logoPreview}
                  alt="Platform Logo"
                  sx={{ width: 80, height: 80 }}
                  variant="rounded"
                />
                <Box>
                  <input
                    accept="image/*"
                    style={{ display: 'none' }}
                    id="logo-upload"
                    type="file"
                    onChange={handleLogoChange}
                  />
                  <label htmlFor="logo-upload">
                    <Button
                      variant="outlined"
                      component="span"
                      startIcon={<PhotoCamera />}
                    >
                      Upload Logo
                    </Button>
                  </label>
                  <Typography variant="caption" display="block" sx={{ mt: 1, color: 'text.secondary' }}>
                    Recommended: 200x200px, Max size: 2MB
                  </Typography>
                </Box>
              </Box>
            </Grid>

            {/* Contact Information Section */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" sx={{ mt: 2, mb: 1, fontWeight: 600 }}>
                Contact Information
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Contact Email"
                name="contactEmail"
                type="email"
                value={formData.contactEmail}
                onChange={handleInputChange}
                required
                helperText="Primary contact email for the platform"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Contact Phone"
                name="contactPhone"
                value={formData.contactPhone}
                onChange={handleInputChange}
                helperText="Contact phone number"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Contact Address"
                name="contactAddress"
                value={formData.contactAddress}
                onChange={handleInputChange}
                multiline
                rows={2}
                helperText="Physical address of the business"
              />
            </Grid>

            {/* Regional Settings Section */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" sx={{ mt: 2, mb: 1, fontWeight: 600 }}>
                Regional Settings
              </Typography>
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                select
                label="Timezone"
                name="timezone"
                value={formData.timezone}
                onChange={handleInputChange}
                helperText="Default timezone for the platform"
              >
                {TIMEZONES.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                select
                label="Currency"
                name="currency"
                value={formData.currency}
                onChange={handleInputChange}
                helperText="Default currency for transactions"
              >
                {CURRENCIES.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                select
                label="Language"
                name="language"
                value={formData.language}
                onChange={handleInputChange}
                helperText="Default language for the platform"
              >
                {LANGUAGES.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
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

export default GeneralSettings;
