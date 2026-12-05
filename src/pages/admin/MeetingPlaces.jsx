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
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon, Edit as EditIcon } from '@mui/icons-material';
import PageTitle from '../../components/common/PageTitle';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { platformService } from '../../services/sbms';

const CATEGORIES = [
  { value: 'cafe', label: 'Café' },
  { value: 'market', label: 'Market' },
  { value: 'mall', label: 'Mall' },
  { value: 'landmark', label: 'Landmark' },
  { value: 'public_space', label: 'Public space' },
  { value: 'other', label: 'Other' },
];

const emptyForm = {
  name: '',
  category: 'cafe',
  lat: '',
  lng: '',
  city: '',
  address_text: '',
  safety_notes: '',
  is_verified_safe: false,
  is_active: true,
};

const MeetingPlaces = () => {
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setPlaces(await platformService.meetingPlaces());
    } catch (err) {
      setError(err.message || 'Unable to load meeting places');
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

  const openEdit = (place) => {
    setEditing(place);
    setForm({
      name: place.name || '',
      category: place.category || place.type || 'cafe',
      lat: place.lat ?? '',
      lng: place.lng ?? '',
      city: place.city || '',
      address_text: place.address_text || '',
      safety_notes: place.safety_notes || '',
      is_verified_safe: Boolean(place.is_verified_safe),
      is_active: place.is_active !== 0,
    });
    setOpen(true);
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editing) {
        await platformService.updateMeetingPlace(editing.id, {
          name: form.name,
          category: form.category,
          safety_notes: form.safety_notes || undefined,
          is_verified_safe: form.is_verified_safe,
          is_active: form.is_active,
        });
        setNotice('Meeting place updated.');
      } else {
        await platformService.createMeetingPlace({
          name: form.name,
          category: form.category,
          lat: Number(form.lat),
          lng: Number(form.lng),
          city: form.city || undefined,
          address_text: form.address_text || undefined,
          safety_notes: form.safety_notes || undefined,
          is_verified_safe: form.is_verified_safe,
        });
        setNotice('Meeting place created.');
      }
      setOpen(false);
      await load();
    } catch (err) {
      setError(err.message || 'Unable to save the meeting place');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (place) => {
    if (!window.confirm(`Deactivate ${place.name}?`)) return;
    try {
      await platformService.deleteMeetingPlace(place.id);
      setNotice('Meeting place deactivated.');
      await load();
    } catch (err) {
      setError(err.message || 'Unable to deactivate the meeting place');
    }
  };

  return (
    <Box>
      <PageTitle
        title="Meeting places"
        subtitle="Curated safe public places used for third-location bookings."
        actions={<Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>Add place</Button>}
      />

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice('')}>{notice}</Alert>}

      {loading ? (
        <LoadingSpinner message="Loading meeting places…" />
      ) : places.length === 0 ? (
        <EmptyState title="No meeting places" description="Add verified public places so clients and providers can meet safely." />
      ) : (
        <Stack spacing={1.5}>
          {places.map((place) => (
            <Card key={place.id}>
              <CardContent>
                <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={2}>
                  <Box>
                    <Typography variant="subtitle1" fontWeight={600}>{place.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {place.category || place.type} · {place.city || 'No city'} · {place.lat}, {place.lng}
                    </Typography>
                    {place.address_text && (
                      <Typography variant="caption" color="text.secondary">{place.address_text}</Typography>
                    )}
                    {place.safety_notes && (
                      <Typography variant="body2" sx={{ mt: 0.5 }}>{place.safety_notes}</Typography>
                    )}
                  </Box>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Chip size="small" label={place.is_verified_safe ? 'Verified safe' : 'Unverified'} color={place.is_verified_safe ? 'success' : 'default'} />
                    <Chip size="small" label={place.is_active === 0 ? 'Inactive' : 'Active'} color={place.is_active === 0 ? 'default' : 'primary'} />
                    <Button size="small" startIcon={<EditIcon />} onClick={() => openEdit(place)}>Edit</Button>
                    <Button size="small" color="error" startIcon={<DeleteIcon />} onClick={() => remove(place)}>Deactivate</Button>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <Box component="form" onSubmit={save}>
          <DialogTitle>{editing ? 'Edit meeting place' : 'New meeting place'}</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <TextField label="Name" value={form.name} onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))} required fullWidth />
              <TextField select label="Category" value={form.category} onChange={(event) => setForm((prev) => ({ ...prev, category: event.target.value }))} fullWidth>
                {CATEGORIES.map((category) => (
                  <MenuItem key={category.value} value={category.value}>{category.label}</MenuItem>
                ))}
              </TextField>
              {!editing && (
                <Stack direction="row" spacing={2}>
                  <TextField label="Latitude" type="number" inputProps={{ step: 'any' }} value={form.lat} onChange={(event) => setForm((prev) => ({ ...prev, lat: event.target.value }))} required fullWidth />
                  <TextField label="Longitude" type="number" inputProps={{ step: 'any' }} value={form.lng} onChange={(event) => setForm((prev) => ({ ...prev, lng: event.target.value }))} required fullWidth />
                </Stack>
              )}
              <TextField label="City" value={form.city} onChange={(event) => setForm((prev) => ({ ...prev, city: event.target.value }))} fullWidth />
              <TextField label="Address" value={form.address_text} onChange={(event) => setForm((prev) => ({ ...prev, address_text: event.target.value }))} fullWidth />
              <TextField label="Safety notes" value={form.safety_notes} onChange={(event) => setForm((prev) => ({ ...prev, safety_notes: event.target.value }))} multiline minRows={2} fullWidth />
              <Stack direction="row" spacing={2}>
                <TextField select label="Verified safe" value={form.is_verified_safe ? 'yes' : 'no'} onChange={(event) => setForm((prev) => ({ ...prev, is_verified_safe: event.target.value === 'yes' }))} fullWidth>
                  <MenuItem value="no">No</MenuItem>
                  <MenuItem value="yes">Yes</MenuItem>
                </TextField>
                {editing && (
                  <TextField select label="Status" value={form.is_active ? 'active' : 'inactive'} onChange={(event) => setForm((prev) => ({ ...prev, is_active: event.target.value === 'active' }))} fullWidth>
                    <MenuItem value="active">Active</MenuItem>
                    <MenuItem value="inactive">Inactive</MenuItem>
                  </TextField>
                )}
              </Stack>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={saving}>{saving ? 'Saving…' : 'Save place'}</Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
};

export default MeetingPlaces;
