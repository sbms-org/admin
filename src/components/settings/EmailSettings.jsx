import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  FormControlLabel,
  Checkbox,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
  Alert
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  Email as EmailIcon,
  Notifications as NotificationsIcon
} from '@mui/icons-material';
import { settingsService } from '../../services/settings';
import toast from 'react-hot-toast';

// Email template types
const EMAIL_TEMPLATES = [
  {
    id: 'welcome',
    name: 'Welcome Email',
    description: 'Sent to new users upon registration',
    variables: ['{{userName}}', '{{platformName}}', '{{loginUrl}}']
  },
  {
    id: 'orderConfirmation',
    name: 'Order Confirmation',
    description: 'Sent when an order is placed',
    variables: ['{{orderNumber}}', '{{customerName}}', '{{orderTotal}}', '{{orderItems}}']
  },
  {
    id: 'orderShipped',
    name: 'Order Shipped',
    description: 'Sent when an order is shipped',
    variables: ['{{orderNumber}}', '{{trackingNumber}}', '{{trackingUrl}}']
  },
  {
    id: 'orderDelivered',
    name: 'Order Delivered',
    description: 'Sent when an order is delivered',
    variables: ['{{orderNumber}}', '{{deliveryDate}}']
  },
  {
    id: 'passwordReset',
    name: 'Password Reset',
    description: 'Sent when user requests password reset',
    variables: ['{{userName}}', '{{resetLink}}', '{{expiryTime}}']
  },
  {
    id: 'sellerApproval',
    name: 'Seller Approval',
    description: 'Sent when seller application is approved',
    variables: ['{{sellerName}}', '{{businessName}}', '{{dashboardUrl}}']
  },
  {
    id: 'sellerRejection',
    name: 'Seller Rejection',
    description: 'Sent when seller application is rejected',
    variables: ['{{sellerName}}', '{{rejectionReason}}']
  },
  {
    id: 'productApproval',
    name: 'Product Approval',
    description: 'Sent when product is approved',
    variables: ['{{productName}}', '{{productUrl}}']
  },
  {
    id: 'productRejection',
    name: 'Product Rejection',
    description: 'Sent when product is rejected',
    variables: ['{{productName}}', '{{rejectionReason}}']
  }
];

// Notification preferences
const NOTIFICATION_PREFERENCES = [
  {
    id: 'newUserRegistration',
    label: 'New User Registration',
    description: 'Notify when a new user registers'
  },
  {
    id: 'newSellerApplication',
    label: 'New Seller Application',
    description: 'Notify when a seller submits an application'
  },
  {
    id: 'newOrder',
    label: 'New Order',
    description: 'Notify when a new order is placed'
  },
  {
    id: 'lowStock',
    label: 'Low Stock Alert',
    description: 'Notify when product stock is low'
  },
  {
    id: 'paymentFailed',
    label: 'Payment Failed',
    description: 'Notify when a payment fails'
  },
  {
    id: 'productReview',
    label: 'New Product Review',
    description: 'Notify when a product receives a review'
  },
  {
    id: 'systemErrors',
    label: 'System Errors',
    description: 'Notify when system errors occur'
  }
];

const EmailSettings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testingConnection, setTestingConnection] = useState(false);
  const [expandedTemplate, setExpandedTemplate] = useState(null);
  
  const [smtpConfig, setSmtpConfig] = useState({
    host: '',
    port: '',
    secure: true,
    username: '',
    password: '',
    fromEmail: '',
    fromName: ''
  });

  const [emailTemplates, setEmailTemplates] = useState({});
  const [notificationPreferences, setNotificationPreferences] = useState({});

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await settingsService.getSettings();
      if (response.success && response.data) {
        // SMTP Configuration
        if (response.data.smtpConfig) {
          setSmtpConfig({
            host: response.data.smtpConfig.host || '',
            port: response.data.smtpConfig.port || '',
            secure: response.data.smtpConfig.secure !== false,
            username: response.data.smtpConfig.username || '',
            password: '', // Don't populate password for security
            fromEmail: response.data.smtpConfig.fromEmail || '',
            fromName: response.data.smtpConfig.fromName || ''
          });
        }

        // Email Templates
        if (response.data.emailTemplates) {
          setEmailTemplates(response.data.emailTemplates);
        } else {
          // Initialize with empty templates
          const initialTemplates = {};
          EMAIL_TEMPLATES.forEach(template => {
            initialTemplates[template.id] = {
              subject: '',
              body: ''
            };
          });
          setEmailTemplates(initialTemplates);
        }

        // Notification Preferences
        if (response.data.notificationPreferences) {
          setNotificationPreferences(response.data.notificationPreferences);
        } else {
          // Initialize with all enabled by default
          const initialPreferences = {};
          NOTIFICATION_PREFERENCES.forEach(pref => {
            initialPreferences[pref.id] = true;
          });
          setNotificationPreferences(initialPreferences);
        }
      }
    } catch (error) {
      console.error('Error fetching email settings:', error);
      toast.error('Failed to load email settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSmtpChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSmtpConfig(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleTemplateChange = (templateId, field, value) => {
    setEmailTemplates(prev => ({
      ...prev,
      [templateId]: {
        ...prev[templateId],
        [field]: value
      }
    }));
  };

  const handleNotificationChange = (prefId) => {
    setNotificationPreferences(prev => ({
      ...prev,
      [prefId]: !prev[prefId]
    }));
  };

  const handleTemplateAccordionChange = (templateId) => (event, isExpanded) => {
    setExpandedTemplate(isExpanded ? templateId : null);
  };

  const validateSmtpConfig = () => {
    if (!smtpConfig.host.trim()) {
      toast.error('SMTP host is required');
      return false;
    }

    if (!smtpConfig.port) {
      toast.error('SMTP port is required');
      return false;
    }

    const port = parseInt(smtpConfig.port);
    if (isNaN(port) || port < 1 || port > 65535) {
      toast.error('SMTP port must be between 1 and 65535');
      return false;
    }

    if (!smtpConfig.username.trim()) {
      toast.error('SMTP username is required');
      return false;
    }

    if (!smtpConfig.fromEmail.trim()) {
      toast.error('From email is required');
      return false;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(smtpConfig.fromEmail)) {
      toast.error('Please enter a valid from email address');
      return false;
    }

    if (!smtpConfig.fromName.trim()) {
      toast.error('From name is required');
      return false;
    }

    return true;
  };

  const handleTestConnection = async () => {
    if (!validateSmtpConfig()) {
      return;
    }

    try {
      setTestingConnection(true);
      const response = await settingsService.testEmailConnection(smtpConfig);
      
      if (response.success) {
        toast.success('SMTP connection successful!');
      } else {
        toast.error(response.message || 'SMTP connection failed');
      }
    } catch (error) {
      console.error('Error testing SMTP connection:', error);
      toast.error(error.response?.data?.message || 'Failed to test SMTP connection');
    } finally {
      setTestingConnection(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateSmtpConfig()) {
      return;
    }

    try {
      setSaving(true);
      
      const submitData = {
        smtpConfig: {
          ...smtpConfig,
          port: parseInt(smtpConfig.port)
        },
        emailTemplates,
        notificationPreferences
      };

      const response = await settingsService.updateSettings(submitData);
      
      if (response.success) {
        toast.success('Email settings saved successfully');
        await fetchSettings();
      } else {
        toast.error(response.message || 'Failed to save email settings');
      }
    } catch (error) {
      console.error('Error saving email settings:', error);
      toast.error(error.response?.data?.message || 'Failed to save email settings');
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
      {/* SMTP Configuration */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <EmailIcon sx={{ mr: 1, color: 'primary.main' }} />
            <Typography variant="h6">
              SMTP Configuration
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Configure SMTP server settings for sending emails
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="SMTP Host"
                name="host"
                value={smtpConfig.host}
                onChange={handleSmtpChange}
                required
                placeholder="smtp.gmail.com"
                helperText="SMTP server hostname"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="SMTP Port"
                name="port"
                type="number"
                value={smtpConfig.port}
                onChange={handleSmtpChange}
                required
                placeholder="587"
                helperText="Common ports: 587 (TLS), 465 (SSL), 25 (non-secure)"
                InputProps={{
                  inputProps: { min: 1, max: 65535 }
                }}
              />
            </Grid>

            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={smtpConfig.secure}
                    onChange={handleSmtpChange}
                    name="secure"
                  />
                }
                label="Use Secure Connection (TLS/SSL)"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="SMTP Username"
                name="username"
                value={smtpConfig.username}
                onChange={handleSmtpChange}
                required
                helperText="SMTP authentication username"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="SMTP Password"
                name="password"
                type="password"
                value={smtpConfig.password}
                onChange={handleSmtpChange}
                helperText="Leave empty to keep existing password"
                placeholder="••••••••"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="From Email"
                name="fromEmail"
                type="email"
                value={smtpConfig.fromEmail}
                onChange={handleSmtpChange}
                required
                placeholder="noreply@ServiceBook.com"
                helperText="Email address that appears as sender"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="From Name"
                name="fromName"
                value={smtpConfig.fromName}
                onChange={handleSmtpChange}
                required
                placeholder="ServiceBook"
                helperText="Name that appears as sender"
              />
            </Grid>

            <Grid item xs={12}>
              <Button
                variant="outlined"
                onClick={handleTestConnection}
                disabled={testingConnection}
                startIcon={testingConnection && <CircularProgress size={20} />}
              >
                {testingConnection ? 'Testing Connection...' : 'Test SMTP Connection'}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Email Templates */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Email Templates
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Customize email templates for different notifications
          </Typography>

          <Alert severity="info" sx={{ mb: 3 }}>
            Use variables like <Chip label="{{userName}}" size="small" /> to personalize emails. 
            Available variables are shown for each template.
          </Alert>

          {EMAIL_TEMPLATES.map((template) => (
            <Accordion
              key={template.id}
              expanded={expandedTemplate === template.id}
              onChange={handleTemplateAccordionChange(template.id)}
              sx={{ mb: 1 }}
            >
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Box sx={{ width: '100%' }}>
                  <Typography variant="subtitle1" fontWeight={600}>
                    {template.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {template.description}
                  </Typography>
                </Box>
              </AccordionSummary>
              <AccordionDetails>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                      Available variables: {template.variables.map((v, i) => (
                        <Chip key={i} label={v} size="small" sx={{ ml: 0.5, mb: 0.5 }} />
                      ))}
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Subject"
                      value={emailTemplates[template.id]?.subject || ''}
                      onChange={(e) => handleTemplateChange(template.id, 'subject', e.target.value)}
                      placeholder={`Enter subject for ${template.name.toLowerCase()}`}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Email Body"
                      value={emailTemplates[template.id]?.body || ''}
                      onChange={(e) => handleTemplateChange(template.id, 'body', e.target.value)}
                      multiline
                      rows={6}
                      placeholder={`Enter email body for ${template.name.toLowerCase()}. Use HTML for formatting.`}
                      helperText="Supports HTML formatting"
                    />
                  </Grid>
                </Grid>
              </AccordionDetails>
            </Accordion>
          ))}
        </CardContent>
      </Card>

      {/* Notification Preferences */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <NotificationsIcon sx={{ mr: 1, color: 'primary.main' }} />
            <Typography variant="h6">
              Notification Preferences
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Choose which email notifications to receive
          </Typography>

          <Grid container spacing={2}>
            {NOTIFICATION_PREFERENCES.map((pref) => (
              <Grid item xs={12} md={6} key={pref.id}>
                <Box
                  sx={{
                    p: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 1,
                    '&:hover': {
                      bgcolor: 'action.hover'
                    }
                  }}
                >
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={notificationPreferences[pref.id] || false}
                        onChange={() => handleNotificationChange(pref.id)}
                      />
                    }
                    label={
                      <Box>
                        <Typography variant="body1" fontWeight={500}>
                          {pref.label}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {pref.description}
                        </Typography>
                      </Box>
                    }
                  />
                </Box>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>

      {/* Save Button */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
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
          {saving ? 'Saving...' : 'Save Email Settings'}
        </Button>
      </Box>
    </Box>
  );
};

export default EmailSettings;
