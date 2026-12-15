import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { People as PeopleIcon } from '@mui/icons-material';
import PageTitle from '../../components/common/PageTitle';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { userService } from '../../services/sbms';
import { ROLE_LABELS, formatDate } from '../../utils/constants';

const CANONICAL_ROLES = ['client', 'provider', 'support_agent', 'administrator'];
const SUPPORT_MANAGED_ROLES = ['client', 'provider'];

const parseRoles = (row) =>
  (row?.role_codes || '')
    .split(',')
    .map((code) => code.trim())
    .filter(Boolean);

const Users = () => {
  const authRoles = useSelector((state) => state.auth.roles);
  const isAdmin = authRoles.includes('administrator');
  const manageableRoles = useMemo(
    () => (isAdmin ? CANONICAL_ROLES : SUPPORT_MANAGED_ROLES),
    [isAdmin],
  );

  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [selected, setSelected] = useState(null);
  const [selectedRoles, setSelectedRoles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [cursor, setCursor] = useState(null);
  const [meta, setMeta] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    role_codes: ['client'],
  });
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({ full_name: '', email: '' });

  const load = useCallback(async (nextCursor = null, append = false) => {
    setLoading(true);
    setError('');
    try {
      const result = await userService.list({
        search: search || undefined,
        role: roleFilter || undefined,
        is_active: activeFilter || undefined,
        limit: 50,
        cursor: nextCursor || undefined,
      });
      const data = result?.data || [];
      setUsers((prev) => (append ? [...prev, ...data] : data));
      setMeta(result?.meta || null);
      setCursor(result?.meta?.next_cursor || null);
    } catch (err) {
      setError(err.message || 'Unable to load users');
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, activeFilter]);

  useEffect(() => {
    userService.roles().then(setRoles).catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => load(), 300);
    return () => clearTimeout(timer);
  }, [load]);

  const roleCodes = useMemo(
    () =>
      roles
        .map((role) => role.code)
        .filter((code) => manageableRoles.includes(code)),
    [roles, manageableRoles],
  );

  const openRoles = (user) => {
    setSelected(user);
    setSelectedRoles(parseRoles(user).filter((code) => manageableRoles.includes(code)));
    setNotice('');
  };

  const toggleRole = (code) => {
    setSelectedRoles((prev) =>
      prev.includes(code) ? prev.filter((item) => item !== code) : [...prev, code],
    );
  };

  const saveRoles = async () => {
    if (!selected) return;
    if (selectedRoles.length === 0) {
      setError('At least one role is required.');
      return;
    }
    const roleIds = selectedRoles
      .map((code) => roles.find((role) => role.code === code)?.id)
      .filter(Boolean);
    setBusy(true);
    setError('');
    try {
      await userService.replaceRoles(selected.id, roleIds);
      setNotice(`Roles updated for ${selected.full_name || selected.phone}.`);
      setSelected(null);
      await load();
    } catch (err) {
      setError(err.message || 'Unable to update roles');
    } finally {
      setBusy(false);
    }
  };

  const toggleSuspend = async (user) => {
    setBusy(true);
    setError('');
    try {
      if (user.is_active) await userService.suspend(user.id);
      else await userService.unsuspend(user.id);
      setNotice(user.is_active ? 'Account suspended.' : 'Account restored.');
      await load();
    } catch (err) {
      setError(err.message || 'Unable to update the account');
    } finally {
      setBusy(false);
    }
  };

  const openCreate = () => {
    setCreateForm({
      full_name: '',
      email: '',
      phone: '',
      password: '',
      role_codes: [isAdmin ? 'support_agent' : 'client'],
    });
    setCreateOpen(true);
    setNotice('');
  };

  const submitCreate = async () => {
    if (!createForm.full_name.trim() || (!createForm.email.trim() && !createForm.phone.trim())) {
      setError('A name and at least one contact (email or phone) are required.');
      return;
    }
    if (createForm.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await userService.create({
        full_name: createForm.full_name.trim(),
        email: createForm.email.trim() || undefined,
        phone: createForm.phone.trim() || undefined,
        password: createForm.password,
        role_codes: createForm.role_codes,
      });
      setCreateOpen(false);
      setNotice('Account created.');
      await load();
    } catch (err) {
      setError(err.message || 'Unable to create the account');
    } finally {
      setBusy(false);
    }
  };

  const openEdit = (user) => {
    setEditingUser(user);
    setEditForm({ full_name: user.full_name || '', email: user.email || '' });
    setNotice('');
  };

  const submitEdit = async () => {
    if (!editingUser) return;
    setBusy(true);
    setError('');
    try {
      await userService.update(editingUser.id, {
        full_name: editForm.full_name.trim() || undefined,
        email: editForm.email.trim() || undefined,
      });
      setNotice('Account updated.');
      setEditingUser(null);
      await load();
    } catch (err) {
      setError(err.message || 'Unable to update the account');
    } finally {
      setBusy(false);
    }
  };

  const toggleFormRole = (code) => {
    setCreateForm((prev) => ({
      ...prev,
      role_codes: prev.role_codes.includes(code)
        ? prev.role_codes.filter((item) => item !== code)
        : [...prev.role_codes, code],
    }));
  };

  return (
    <Box>
      <PageTitle
        title="Users"
        subtitle={`${meta?.total_count ?? users.length} accounts. ${
          isAdmin
            ? 'Create support users and manage every role.'
            : 'Support manages client and provider accounts only.'
        }`}
        actions={
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
            <TextField
              size="small"
              placeholder="Name, phone or email"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <TextField
              select
              size="small"
              label="Role"
              value={roleFilter}
              onChange={(event) => setRoleFilter(event.target.value)}
              sx={{ minWidth: 160 }}
            >
              <MenuItem value="">All roles</MenuItem>
              {roleCodes.map((code) => (
                <MenuItem key={code} value={code}>{ROLE_LABELS[code]}</MenuItem>
              ))}
            </TextField>
            <TextField
              select
              size="small"
              label="Status"
              value={activeFilter}
              onChange={(event) => setActiveFilter(event.target.value)}
              sx={{ minWidth: 140 }}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="true">Active</MenuItem>
              <MenuItem value="false">Suspended</MenuItem>
            </TextField>
            <Button variant="contained" onClick={openCreate}>
              New account
            </Button>
          </Stack>
        }
      />

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice('')}>{notice}</Alert>}

      {loading && users.length === 0 ? (
        <LoadingSpinner message="Loading users…" />
      ) : users.length === 0 ? (
        <EmptyState
          icon={<PeopleIcon sx={{ fontSize: 48 }} />}
          title="No users found"
          description="Try a different search, role or status filter."
        />
      ) : (
        <>
          <Stack spacing={1.5}>
            {users.map((user) => (
              <Card key={user.id}>
                <CardContent sx={{ py: 1.5 }}>
                  <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={1.5}>
                    <Box>
                      <Typography variant="subtitle2">{user.full_name || 'Unnamed account'}</Typography>
                      <Typography variant="caption" color="text.secondary" display="block">
                        {user.email || user.phone} · joined {formatDate(user.created_at)}
                      </Typography>
                      <Stack direction="row" spacing={0.5} sx={{ mt: 0.75 }} flexWrap="wrap" useFlexGap>
                        {parseRoles(user).length === 0 && <Chip size="small" label="No active role" color="warning" />}
                        {parseRoles(user).map((code) => (
                          <Chip
                            key={code}
                            size="small"
                            variant="outlined"
                            label={ROLE_LABELS[code] || code}
                            color={code === 'administrator' ? 'primary' : 'default'}
                          />
                        ))}
                      </Stack>
                    </Box>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Chip size="small" label={user.is_active ? 'Active' : 'Suspended'} color={user.is_active ? 'success' : 'error'} />
                      <Button size="small" onClick={() => openEdit(user)}>Edit</Button>
                      <Button size="small" onClick={() => openRoles(user)}>Roles</Button>
                      <Button
                        size="small"
                        color={user.is_active ? 'error' : 'primary'}
                        disabled={busy}
                        onClick={() => toggleSuspend(user)}
                      >
                        {user.is_active ? 'Suspend' : 'Restore'}
                      </Button>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Stack>
          {cursor && (
            <Box sx={{ textAlign: 'center', mt: 2 }}>
              <Button onClick={() => load(cursor, true)} disabled={loading}>Load more</Button>
            </Box>
          )}
        </>
      )}

      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} fullWidth maxWidth="sm">
        <DialogTitle>Roles for {selected?.full_name || selected?.phone}</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            The account receives the union of all selected roles. Removing the last
            administrator is blocked by the API.
          </Typography>
          <Stack>
            {roleCodes.map((code) => (
              <FormControlLabel
                key={code}
                control={
                  <Checkbox
                    checked={selectedRoles.includes(code)}
                    onChange={() => toggleRole(code)}
                  />
                }
                label={
                  <Box>
                    <Typography variant="body2">{ROLE_LABELS[code]}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {code}
                    </Typography>
                  </Box>
                }
              />
            ))}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelected(null)}>Cancel</Button>
          <Button variant="contained" onClick={saveRoles} disabled={busy || selectedRoles.length === 0}>
            Save roles
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>New account</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Full name"
              value={createForm.full_name}
              onChange={(event) => setCreateForm((prev) => ({ ...prev, full_name: event.target.value }))}
              fullWidth
              required
            />
            <TextField
              label="Email"
              type="email"
              value={createForm.email}
              onChange={(event) => setCreateForm((prev) => ({ ...prev, email: event.target.value }))}
              fullWidth
            />
            <TextField
              label="Phone"
              value={createForm.phone}
              onChange={(event) => setCreateForm((prev) => ({ ...prev, phone: event.target.value }))}
              fullWidth
            />
            <TextField
              label="Temporary password"
              type="password"
              value={createForm.password}
              onChange={(event) => setCreateForm((prev) => ({ ...prev, password: event.target.value }))}
              fullWidth
              required
              helperText="At least 8 characters. The user can change it after signing in."
            />
            <Box>
              <Typography variant="caption" color="text.secondary">
                Roles
              </Typography>
              <Stack direction="row" flexWrap="wrap" useFlexGap>
                {roleCodes.map((code) => (
                  <FormControlLabel
                    key={code}
                    control={
                      <Checkbox
                        checked={createForm.role_codes.includes(code)}
                        onChange={() => toggleFormRole(code)}
                      />
                    }
                    label={ROLE_LABELS[code]}
                  />
                ))}
              </Stack>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={submitCreate}
            disabled={busy || createForm.role_codes.length === 0}
          >
            Create account
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(editingUser)} onClose={() => setEditingUser(null)} fullWidth maxWidth="sm">
        <DialogTitle>Edit account</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Full name"
              value={editForm.full_name}
              onChange={(event) => setEditForm((prev) => ({ ...prev, full_name: event.target.value }))}
              fullWidth
            />
            <TextField
              label="Email"
              type="email"
              value={editForm.email}
              onChange={(event) => setEditForm((prev) => ({ ...prev, email: event.target.value }))}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditingUser(null)}>Cancel</Button>
          <Button variant="contained" onClick={submitEdit} disabled={busy}>
            Save changes
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Users;
