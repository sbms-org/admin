import React, { useState, useEffect } from 'react';
import {
  Box, Card, CardContent, Typography, FormControlLabel,
  Switch, Button, CircularProgress, Divider
} from '@mui/material';
import { settingsService } from '../../services/settings';
import toast from 'react-hot-toast';

const NOTIFICATION_KEYS = [
  { key: 'notification_notify_admins_on_product_creation', label: 'Notify admins when a seller creates a product' },
  { key: 'notification_notify_admins_on_seller_registration', label: 'Notify admins when a new seller registers' },
  { key: 'notification_notify_seller_on_approval', label: 'Notify seller when their account is approved' },
  { key: 'notification_notify_seller_on_product_approval', label: 'Notify seller when their product is approved' },
  { key: 'notification_notify_buyer_on_order_status', label: 'Notify buyer on order status changes' },
];

const NotificationSettings = () => {
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      const result = await settingsService.getSettingsByGroup('notifications');
      if (result.success) setSettings(result.data);
      else toast.error('Failed to load notification settings');
      setLoading(false);
    };
    load();
  }, []);

  const handleToggle = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = async () => {
    setSaving(true);
    const payload = {};
    const groups = {};
    const types = {};
    NOTIFICATION_KEYS.forEach(({ key }) => {
      payload[key] = settings[key] ?? true;
      groups[key] = 'notifications';
      types[key] = 'boolean';
    });
    const result = await settingsService.updateSettings(payload, groups, types);
    if (result.success) toast.success('Notification settings saved');
    else toast.error('Failed to save settings');
    setSaving(false);
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}><CircularProgress /></Box>;

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>Notification Settings</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Control which automated notifications are sent platform-wide.
        </Typography>
        <Divider sx={{ mb: 2 }} />
        {NOTIFICATION_KEYS.map(({ key, label }) => (
          <FormControlLabel
            key={key}
            control={
              <Switch
                checked={settings[key] ?? true}
                onChange={() => handleToggle(key)}
              />
            }
            label={label}
            sx={{ display: 'flex', mb: 1 }}
          />
        ))}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
          <Button variant="contained" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save Settings'}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default NotificationSettings;
