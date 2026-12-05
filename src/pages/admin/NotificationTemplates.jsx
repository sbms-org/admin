import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon } from '@mui/icons-material';
import PageTitle from '../../components/common/PageTitle';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { communicationService } from '../../services/sbms';

const emptyForm = {
  code: '',
  type: 'booking',
  channel: 'in_app',
  locale: 'en',
  title_en: '',
  body_en: '',
  title_am: '',
  body_am: '',
  is_active: true,
};

const NotificationTemplates = () => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setTemplates(await communicationService.templates());
    } catch (err) {
      setError(err.message || 'Unable to load notification templates');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  };

  const openEdit = (template) => {
    setEditing(template);
    setForm({
      code: template.code,
      type: template.type,
      channel: template.channel || 'in_app',
      locale: template.locale || 'en',
      title_en: template.title_en || '',
      body_en: template.body_en || '',
      title_am: template.title_am || '',
      body_am: template.body_am || '',
      is_active: Boolean(template.is_active),
    });
    setOpen(true);
  };

  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (editing) {
        await communicationService.updateTemplate(editing.id, {
          title_en: form.title_en,
          body_en: form.body_en,
          title_am: form.title_am || undefined,
          body_am: form.body_am || undefined,
          is_active: form.is_active,
        });
        setNotice('Template updated.');
      } else {
        await communicationService.createTemplate({
          code: form.code,
          type: form.type,
          channel: form.channel,
          locale: form.locale,
          title_en: form.title_en,
          body_en: form.body_en,
          title_am: form.title_am || undefined,
          body_am: form.body_am || undefined,
        });
        setNotice('Template created.');
      }
      setOpen(false);
      await load();
    } catch (err) {
      setError(err.message || 'Unable to save the template');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box>
      <PageTitle
        title="Notification templates"
        subtitle="Bilingual subject and body copy for in-app, SMS and email messages."
        actions={<Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>Add template</Button>}
      />

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice('')}>{notice}</Alert>}

      {loading ? (
        <LoadingSpinner message="Loading templates…" />
      ) : templates.length === 0 ? (
        <EmptyState title="No templates" description="Add the first notification template." />
      ) : (
        <Stack spacing={1.5}>
          {templates.map((template) => (
            <Card key={template.id}>
              <CardContent>
                <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={2}>
                  <Box>
                    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                      <Typography variant="subtitle1" fontWeight={600}>{template.code}</Typography>
                      <Chip size="small" label={template.channel} variant="outlined" />
                      <Chip size="small" label={template.locale} variant="outlined" />
                      <Chip size="small" label={template.is_active ? 'Active' : 'Inactive'} color={template.is_active ? 'success' : 'default'} />
                    </Stack>
                    <Typography variant="body2" sx={{ mt: 0.5 }}><strong>EN:</strong> {template.title_en}</Typography>
                    <Typography variant="body2" color="text.secondary">{template.body_en}</Typography>
                    {template.title_am && (
                      <>
                        <Typography variant="body2" sx={{ mt: 0.5 }}><strong>አማ:</strong> {template.title_am}</Typography>
                        <Typography variant="body2" color="text.secondary">{template.body_am}</Typography>
                      </>
                    )}
                  </Box>
                  <Button size="small" startIcon={<EditIcon />} onClick={() => openEdit(template)}>Edit</Button>
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="md">
        <Box component="form" onSubmit={save}>
          <DialogTitle>{editing ? 'Edit template' : 'New template'}</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField label="Code" value={form.code} onChange={(event) => setForm((prev) => ({ ...prev, code: event.target.value }))} required disabled={Boolean(editing)} fullWidth />
                <TextField label="Type" value={form.type} onChange={(event) => setForm((prev) => ({ ...prev, type: event.target.value }))} required disabled={Boolean(editing)} fullWidth />
              </Stack>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField select label="Channel" value={form.channel} onChange={(event) => setForm((prev) => ({ ...prev, channel: event.target.value }))} disabled={Boolean(editing)} fullWidth>
                  <MenuItem value="in_app">In-app</MenuItem>
                  <MenuItem value="sms">SMS</MenuItem>
                  <MenuItem value="email">Email</MenuItem>
                  <MenuItem value="push">Push</MenuItem>
                </TextField>
                <TextField select label="Locale" value={form.locale} onChange={(event) => setForm((prev) => ({ ...prev, locale: event.target.value }))} disabled={Boolean(editing)} fullWidth>
                  <MenuItem value="en">English</MenuItem>
                  <MenuItem value="am">አማርኛ</MenuItem>
                </TextField>
              </Stack>
              <TextField label="English title" value={form.title_en} onChange={(event) => setForm((prev) => ({ ...prev, title_en: event.target.value }))} required fullWidth />
              <TextField label="English body" value={form.body_en} onChange={(event) => setForm((prev) => ({ ...prev, body_en: event.target.value }))} required multiline minRows={3} fullWidth />
              <TextField label="Amharic title" value={form.title_am} onChange={(event) => setForm((prev) => ({ ...prev, title_am: event.target.value }))} fullWidth />
              <TextField label="Amharic body" value={form.body_am} onChange={(event) => setForm((prev) => ({ ...prev, body_am: event.target.value }))} multiline minRows={3} fullWidth />
              {editing && (
                <FormControlLabel
                  control={<Switch checked={form.is_active} onChange={(event) => setForm((prev) => ({ ...prev, is_active: event.target.checked }))} />}
                  label="Active"
                />
              )}
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={busy}>{busy ? 'Saving…' : 'Save template'}</Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
};

export default NotificationTemplates;
