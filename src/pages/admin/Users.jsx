import { useCallback, useEffect, useState } from 'react';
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

const parseRoles = (row) =>
  (row?.role_codes || '')
    .split(',')
    .map((code) => code.trim())
    .filter(Boolean);

const Users = () => {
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

  const openRoles = (user) => {
    setSelected(user);
    setSelectedRoles(parseRoles(user));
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

  return (
    <Box>
      <PageTitle
        title="Users"
        subtitle={`${meta?.total_count ?? users.length} accounts. Search, suspend and maintain role assignments.`}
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
              {CANONICAL_ROLES.map((code) => (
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
            {CANONICAL_ROLES.map((code) => (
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
    </Box>
  );
};

export default Users;
