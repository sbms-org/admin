import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon } from '@mui/icons-material';
import PageTitle from '../../components/common/PageTitle';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { platformService } from '../../services/sbms';

const PlatformSettings = () => {
  const [settings, setSettings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ key: '', value: '', description: '' });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setSettings(await platformService.settings());
    } catch (err) {
      setError(err.message || 'Unable to load platform settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ key: '', value: '', description: '' });
    setOpen(true);
  };

  const openEdit = (setting) => {
    setEditing(setting);
    setForm({
      key: setting.setting_key,
      value: setting.value || '',
      description: setting.description || '',
    });
    setOpen(true);
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await platformService.putSetting(form.key, form.value, form.description || undefined);
      setOpen(false);
      setNotice('Setting saved.');
      await load();
    } catch (err) {
      setError(err.message || 'Unable to save the setting');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box>
      <PageTitle
        title="Platform settings"
        subtitle="Runtime configuration values read by the API. Values are stored as strings."
        actions={<Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>Add setting</Button>}
      />

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice('')}>{notice}</Alert>}

      {loading ? (
        <LoadingSpinner message="Loading settings…" />
      ) : settings.length === 0 ? (
        <EmptyState title="No settings" description="Add the first platform setting." />
      ) : (
        <Card>
          <CardContent>
            <Stack divider={<Box sx={{ borderBottom: 1, borderColor: 'divider' }} />} spacing={1.5}>
              {settings.map((setting) => (
                <Stack key={setting.setting_key} direction="row" justifyContent="space-between" spacing={2}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="body2" fontWeight={600}>{setting.setting_key}</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ wordBreak: 'break-word' }}>
                      {setting.value}
                    </Typography>
                    {setting.description && (
                      <Typography variant="caption" color="text.secondary">{setting.description}</Typography>
                    )}
                  </Box>
                  <Button size="small" startIcon={<EditIcon />} onClick={() => openEdit(setting)}>Edit</Button>
                </Stack>
              ))}
            </Stack>
          </CardContent>
        </Card>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <Box component="form" onSubmit={save}>
          <DialogTitle>{editing ? 'Edit setting' : 'New setting'}</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <TextField label="Key" value={form.key} onChange={(event) => setForm((prev) => ({ ...prev, key: event.target.value }))} required disabled={Boolean(editing)} fullWidth />
              <TextField label="Value" value={form.value} onChange={(event) => setForm((prev) => ({ ...prev, value: event.target.value }))} required fullWidth multiline minRows={2} />
              <TextField label="Description" value={form.description} onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))} fullWidth />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={saving}>{saving ? 'Saving…' : 'Save setting'}</Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
};

export default PlatformSettings;
