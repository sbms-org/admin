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
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon } from '@mui/icons-material';
import PageTitle from '../../components/common/PageTitle';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { platformService } from '../../services/sbms';

const Localization = () => {
  const [locale, setLocale] = useState('');
  const [prefix, setPrefix] = useState('');
  const [strings, setStrings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ locale: 'en', key: '', value: '' });
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setStrings(await platformService.localization({
        locale: locale || undefined,
        prefix: prefix || undefined,
      }));
    } catch (err) {
      setError(err.message || 'Unable to load localization strings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(load, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale, prefix]);

  const openCreate = () => {
    setEditing(null);
    setForm({ locale: locale || 'en', key: '', value: '' });
    setOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({ locale: item.locale, key: item.string_key, value: item.value || '' });
    setOpen(true);
  };

  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await platformService.putLocalization(form.locale, form.key, form.value);
      setOpen(false);
      setNotice('Localization string saved.');
      await load();
    } catch (err) {
      setError(err.message || 'Unable to save the string');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box>
      <PageTitle
        title="Localization"
        subtitle="English and Amharic strings used across the API and clients."
        actions={
          <Stack direction="row" spacing={1}>
            <TextField size="small" placeholder="Filter by key prefix" value={prefix} onChange={(event) => setPrefix(event.target.value)} />
            <TextField select size="small" label="Locale" value={locale} onChange={(event) => setLocale(event.target.value)} sx={{ minWidth: 140 }}>
              <MenuItem value="">All</MenuItem>
              <MenuItem value="en">English</MenuItem>
              <MenuItem value="am">አማርኛ</MenuItem>
            </TextField>
            <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>Add string</Button>
          </Stack>
        }
      />

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice('')}>{notice}</Alert>}

      {loading ? (
        <LoadingSpinner message="Loading localization strings…" />
      ) : strings.length === 0 ? (
        <EmptyState title="No strings" description="Add a locale string or change the filter." />
      ) : (
        <Card>
          <CardContent>
            <Stack divider={<Box sx={{ borderBottom: 1, borderColor: 'divider' }} />} spacing={1.5}>
              {strings.map((item) => (
                <Stack key={`${item.locale}:${item.string_key}`} direction="row" justifyContent="space-between" spacing={2}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="body2" fontWeight={600}>{item.string_key}</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ wordBreak: 'break-word' }}>{item.value}</Typography>
                    <Typography variant="caption" color="text.secondary">{item.locale}</Typography>
                  </Box>
                  <Button size="small" startIcon={<EditIcon />} onClick={() => openEdit(item)}>Edit</Button>
                </Stack>
              ))}
            </Stack>
          </CardContent>
        </Card>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <Box component="form" onSubmit={save}>
          <DialogTitle>{editing ? 'Edit string' : 'New string'}</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <TextField select label="Locale" value={form.locale} onChange={(event) => setForm((prev) => ({ ...prev, locale: event.target.value }))} disabled={Boolean(editing)} fullWidth>
                <MenuItem value="en">English</MenuItem>
                <MenuItem value="am">አማርኛ</MenuItem>
              </TextField>
              <TextField label="Key" value={form.key} onChange={(event) => setForm((prev) => ({ ...prev, key: event.target.value }))} disabled={Boolean(editing)} required fullWidth helperText="Example: booking.confirmed.title" />
              <TextField label="Value" value={form.value} onChange={(event) => setForm((prev) => ({ ...prev, value: event.target.value }))} required fullWidth multiline minRows={3} />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={busy}>{busy ? 'Saving…' : 'Save string'}</Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
};

export default Localization;
