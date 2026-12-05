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
  FormControlLabel,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import PageTitle from '../../components/common/PageTitle';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { platformService } from '../../services/sbms';
import { formatDate } from '../../utils/constants';

const FeatureFlags = () => {
  const [flags, setFlags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ key: '', description: '', is_enabled: false });
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setFlags(await platformService.featureFlags());
    } catch (err) {
      setError(err.message || 'Unable to load feature flags');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const toggle = async (flag) => {
    setBusy(true);
    setError('');
    try {
      await platformService.putFeatureFlag(flag.code, {
        is_enabled: !Boolean(flag.is_enabled),
        description: flag.description || undefined,
      });
      setNotice(`${flag.code} ${flag.is_enabled ? 'disabled' : 'enabled'}.`);
      await load();
    } catch (err) {
      setError(err.message || 'Unable to update the feature flag');
    } finally {
      setBusy(false);
    }
  };

  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await platformService.putFeatureFlag(form.key, {
        is_enabled: form.is_enabled,
        description: form.description || undefined,
      });
      setOpen(false);
      setForm({ key: '', description: '', is_enabled: false });
      setNotice('Feature flag saved.');
      await load();
    } catch (err) {
      setError(err.message || 'Unable to save the feature flag');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box>
      <PageTitle
        title="Feature flags"
        subtitle="Turn platform capabilities on or off without a deployment."
        actions={<Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>Add flag</Button>}
      />

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice('')}>{notice}</Alert>}

      {loading ? (
        <LoadingSpinner message="Loading feature flags…" />
      ) : flags.length === 0 ? (
        <EmptyState title="No feature flags" description="Create a flag to gate optional functionality." />
      ) : (
        <Card>
          <CardContent>
            <Stack divider={<Box sx={{ borderBottom: 1, borderColor: 'divider' }} />} spacing={1.5}>
              {flags.map((flag) => (
                <Stack key={flag.code} direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={2}>
                  <Box>
                    <Typography variant="body2" fontWeight={600}>{flag.code}</Typography>
                    {flag.description && <Typography variant="body2" color="text.secondary">{flag.description}</Typography>}
                    <Typography variant="caption" color="text.secondary">
                      Updated {formatDate(flag.updated_at)}
                    </Typography>
                  </Box>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={Boolean(flag.is_enabled)}
                        onChange={() => toggle(flag)}
                        disabled={busy}
                      />
                    }
                    label={flag.is_enabled ? 'Enabled' : 'Disabled'}
                  />
                </Stack>
              ))}
            </Stack>
          </CardContent>
        </Card>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <Box component="form" onSubmit={save}>
          <DialogTitle>New feature flag</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <TextField label="Code" value={form.key} onChange={(event) => setForm((prev) => ({ ...prev, key: event.target.value }))} required fullWidth helperText="Lowercase identifier, e.g. in_app_chat" />
              <TextField label="Description" value={form.description} onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))} fullWidth />
              <FormControlLabel
                control={<Switch checked={form.is_enabled} onChange={(event) => setForm((prev) => ({ ...prev, is_enabled: event.target.checked }))} />}
                label="Enabled"
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={busy}>Save flag</Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
};

export default FeatureFlags;
