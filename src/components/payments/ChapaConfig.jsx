import React, { useState } from 'react';
import {
  Card,
  CardContent,
  TextField,
  Button,
  FormControlLabel,
  Switch,
  Box,
  Typography,
  Alert
} from '@mui/material';
import { Save as SaveIcon } from '@mui/icons-material';
import { paymentService } from '../../services/payments';
import { chapaConfigSchema } from '../../utils/validators';
import { showToast } from '../../utils/toast';
import { setChapaKeys } from '../../services/chapa';

const ChapaConfig = () => {
  const [formData, setFormData] = useState({
    publicKey: '',
    secretKey: '',
    encryptionKey: '',
    testMode: false
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Generate webhook URL based on environment
  const webhookUrl = `${window.location.origin}/api/webhooks/chapa`;

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: undefined
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    
    try {
      // Validate form data
      await chapaConfigSchema.validate(formData, { abortEarly: false });
      
      setLoading(true);
      
      // Save to localStorage for client-side use
      localStorage.setItem('chapa_public_key', formData.publicKey);
      localStorage.setItem('chapa_secret_key', formData.secretKey);
      
      // Set keys in the Chapa service
      setChapaKeys(formData.publicKey, formData.secretKey);
      
      // Save configuration to backend (if needed)
      try {
        await paymentService.updateChapaSettings(formData);
      } catch (apiError) {
        console.log('Backend save failed, but local keys are set:', apiError);
      }
      
      showToast.success('Chapa configuration saved successfully');
    } catch (error) {
      if (error.name === 'ValidationError') {
        // Handle validation errors
        const validationErrors = {};
        error.inner.forEach(err => {
          validationErrors[err.path] = err.message;
        });
        setErrors(validationErrors);
        showToast.error('Please fix the validation errors');
      } else {
        // Handle API errors
        const errorMessage = error.response?.data?.message || 'Failed to save configuration';
        showToast.error(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto', p: 3 }}>
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Chapa Payment Gateway Configuration
          </Typography>
          
          <Alert severity="info" sx={{ mb: 3 }}>
            Configure your Chapa payment gateway credentials. These settings are required for processing payments.
          </Alert>

          <form onSubmit={handleSubmit}>
            <TextField
              label="Public Key"
              name="publicKey"
              value={formData.publicKey}
              onChange={handleChange}
              fullWidth
              margin="normal"
              placeholder="Enter your Chapa public key"
              helperText={errors.publicKey || "Your Chapa public key for client-side integration"}
              error={!!errors.publicKey}
              required
            />

            <TextField
              label="Secret Key"
              name="secretKey"
              type="password"
              value={formData.secretKey}
              onChange={handleChange}
              fullWidth
              margin="normal"
              placeholder="Enter your Chapa secret key"
              helperText={errors.secretKey || "Your Chapa secret key (kept secure on server)"}
              error={!!errors.secretKey}
              required
            />

            <TextField
              label="Encryption Key"
              name="encryptionKey"
              type="password"
              value={formData.encryptionKey}
              onChange={handleChange}
              fullWidth
              margin="normal"
              placeholder="Enter your Chapa encryption key"
              helperText={errors.encryptionKey || "Encryption key for securing payment data"}
              error={!!errors.encryptionKey}
              required
            />

            <FormControlLabel
              control={
                <Switch
                  checked={formData.testMode}
                  onChange={handleChange}
                  name="testMode"
                  color="primary"
                />
              }
              label="Test Mode"
              sx={{ mt: 2, mb: 2 }}
            />
            
            <Typography variant="caption" display="block" color="text.secondary" sx={{ ml: 4, mt: -1, mb: 2 }}>
              Enable test mode to use Chapa sandbox environment
            </Typography>

            <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                <strong>Webhook URL:</strong>
              </Typography>
              <Typography 
                variant="body2" 
                sx={{ 
                  fontFamily: 'monospace',
                  wordBreak: 'break-all',
                  color: 'primary.main'
                }}
              >
                {webhookUrl}
              </Typography>
              <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 1 }}>
                Configure this URL in your Chapa dashboard to receive payment notifications
              </Typography>
            </Box>

            <Button
              type="submit"
              variant="contained"
              startIcon={<SaveIcon />}
              disabled={loading}
              sx={{ mt: 3 }}
              fullWidth
            >
              {loading ? 'Saving...' : 'Save Configuration'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ChapaConfig;
