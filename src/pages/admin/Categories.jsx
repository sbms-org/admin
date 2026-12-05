import { useEffect, useMemo, useState } from 'react';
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
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon, Edit as EditIcon, SwapVert as MoveIcon } from '@mui/icons-material';
import PageTitle from '../../components/common/PageTitle';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { platformService } from '../../services/sbms';

const emptyForm = { slug: '', name_en: '', name_am: '', parent_id: '', sort_order: 0, icon_url: '' };

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [moving, setMoving] = useState(null);
  const [moveParent, setMoveParent] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      setCategories(await platformService.categories());
    } catch (err) {
      setError(err.message || 'Unable to load categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const byId = useMemo(() => {
    const map = new Map();
    categories.forEach((category) => map.set(category.id, category));
    return map;
  }, [categories]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  };

  const openEdit = (category) => {
    setEditing(category);
    setForm({
      slug: category.slug,
      name_en: category.name_en || '',
      name_am: category.name_am || '',
      parent_id: category.parent_id || '',
      sort_order: category.sort_order || 0,
      icon_url: category.icon_url || '',
    });
    setOpen(true);
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editing) {
        await platformService.updateCategory(editing.id, {
          name_en: form.name_en,
          name_am: form.name_am || undefined,
          sort_order: Number(form.sort_order),
          icon_url: form.icon_url || undefined,
        });
        setNotice('Category updated.');
      } else {
        await platformService.createCategory({
          slug: form.slug,
          name_en: form.name_en,
          name_am: form.name_am || undefined,
          parent_id: form.parent_id || undefined,
          sort_order: Number(form.sort_order),
          icon_url: form.icon_url || undefined,
        });
        setNotice('Category created.');
      }
      setOpen(false);
      await load();
    } catch (err) {
      setError(err.message || 'Unable to save the category');
    } finally {
      setSaving(false);
    }
  };

  const disable = async (category) => {
    if (!window.confirm(`Disable ${category.name_en}? The API refuses when active services still use it.`)) return;
    setError('');
    try {
      await platformService.disableCategory(category.id);
      setNotice('Category disabled.');
      await load();
    } catch (err) {
      setError(err.message || 'Unable to disable the category');
    }
  };

  const openMove = (category) => {
    setMoving(category);
    setMoveParent(category.parent_id || '');
    setError('');
  };

  const saveMove = async () => {
    if (!moving) return;
    setSaving(true);
    setError('');
    try {
      await platformService.moveCategory(moving.id, moveParent || null);
      setMoving(null);
      setNotice('Category moved.');
      await load();
    } catch (err) {
      setError(err.message || 'Unable to move the category');
    } finally {
      setSaving(false);
    }
  };

  const descendants = (categoryId) => {
    const found = new Set([categoryId]);
    let changed = true;
    while (changed) {
      changed = false;
      categories.forEach((category) => {
        if (category.parent_id && found.has(category.parent_id) && !found.has(category.id)) {
          found.add(category.id);
          changed = true;
        }
      });
    }
    return found;
  };

  return (
    <Box>
      <PageTitle
        title="Categories"
        subtitle="The category tree that drives discovery, services and reports."
        actions={<Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>Add category</Button>}
      />

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice('')}>{notice}</Alert>}

      {loading ? (
        <LoadingSpinner message="Loading categories…" />
      ) : categories.length === 0 ? (
        <EmptyState title="No categories" description="Create the first category so providers can publish services." />
      ) : (
        <Card>
          <CardContent>
            <Stack divider={<Box sx={{ borderBottom: 1, borderColor: 'divider' }} />} spacing={1.5}>
              {categories.map((category) => (
                <Stack key={category.id} direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
                  <Box>
                    <Typography variant="body2" fontWeight={600}>
                      {category.parent_id ? '↳ ' : ''}{category.name_en}
                      {category.name_am ? ` · ${category.name_am}` : ''}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      /{category.slug}
                      {category.parent_id ? ` · parent: ${byId.get(category.parent_id)?.name_en || category.parent_id}` : ''}
                    </Typography>
                  </Box>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Chip size="small" label={category.is_active ? 'Active' : 'Disabled'} color={category.is_active ? 'success' : 'default'} />
                    <IconButton size="small" aria-label="Edit category" onClick={() => openEdit(category)}><EditIcon fontSize="small" /></IconButton>
                    <IconButton size="small" aria-label="Move category" onClick={() => openMove(category)}><MoveIcon fontSize="small" /></IconButton>
                    <IconButton size="small" color="error" aria-label="Disable category" onClick={() => disable(category)}><DeleteIcon fontSize="small" /></IconButton>
                  </Stack>
                </Stack>
              ))}
            </Stack>
          </CardContent>
        </Card>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <Box component="form" onSubmit={save}>
          <DialogTitle>{editing ? 'Edit category' : 'New category'}</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              {!editing && (
                <TextField label="Slug" value={form.slug} onChange={(event) => setForm((prev) => ({ ...prev, slug: event.target.value }))} required fullWidth helperText="Lowercase, hyphenated identifier" />
              )}
              <TextField label="Name (English)" value={form.name_en} onChange={(event) => setForm((prev) => ({ ...prev, name_en: event.target.value }))} required fullWidth />
              <TextField label="Name (Amharic)" value={form.name_am} onChange={(event) => setForm((prev) => ({ ...prev, name_am: event.target.value }))} fullWidth />
              {!editing && (
                <TextField select label="Parent category" value={form.parent_id} onChange={(event) => setForm((prev) => ({ ...prev, parent_id: event.target.value }))} fullWidth>
                  <MenuItem value="">Top level</MenuItem>
                  {categories.map((category) => (
                    <MenuItem key={category.id} value={category.id}>{category.name_en}</MenuItem>
                  ))}
                </TextField>
              )}
              <TextField label="Sort order" type="number" value={form.sort_order} onChange={(event) => setForm((prev) => ({ ...prev, sort_order: event.target.value }))} fullWidth />
              <TextField label="Icon URL" value={form.icon_url} onChange={(event) => setForm((prev) => ({ ...prev, icon_url: event.target.value }))} fullWidth />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={saving}>{saving ? 'Saving…' : 'Save category'}</Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog open={Boolean(moving)} onClose={() => setMoving(null)} fullWidth maxWidth="xs">
        <DialogTitle>Move {moving?.name_en}</DialogTitle>
        <DialogContent>
          <TextField
            select
            fullWidth
            label="New parent"
            value={moveParent}
            onChange={(event) => setMoveParent(event.target.value)}
            sx={{ mt: 1 }}
          >
            <MenuItem value="">Top level</MenuItem>
            {categories
              .filter((category) => category.id !== moving?.id && !descendants(moving?.id).has(category.id))
              .map((category) => (
                <MenuItem key={category.id} value={category.id}>{category.name_en}</MenuItem>
              ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMoving(null)}>Cancel</Button>
          <Button variant="contained" onClick={saveMove} disabled={saving}>Move</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Categories;
