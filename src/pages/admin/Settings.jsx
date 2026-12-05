import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  FormControlLabel,
  MenuItem,
  Stack,
  Switch,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import PageTitle from '../../components/common/PageTitle';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { updateProfile } from '../../store/authSlice';
import { toggleDarkMode } from '../../store/uiSlice';
import { authService } from '../../services/auth';
import { communicationService } from '../../services/sbms';
import { LOCALES, ROLE_LABELS, formatDate } from '../../utils/constants';
import { fromPreferenceList, toPreferenceList } from '../../utils/notificationPreferences';

const Settings = () => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const roles = useSelector((state) => state.auth.roles);
  const darkMode = useSelector((state) => state.ui.darkMode);

  const [tab, setTab] = useState(0);
  const [profile, setProfile] = useState({
    full_name: '',
    bio: '',
    city: '',
    locale: 'en',
    timezone: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [sessions, setSessions] = useState([]);
  const [preferences, setPreferences] = useState([]);
  const [loadingSessions, setLoadingSessions] = useState(false);

  useEffect(() => {
    if (!user) return;
    setProfile({
      full_name: user.full_name || '',
      bio: user.bio || '',
      city: user.city || '',
      locale: user.locale || 'en',
      timezone: user.timezone || '',
    });
  }, [user]);

  useEffect(() => {
    if (tab !== 2) return;
    setLoadingSessions(true);
    Promise.all([
      authService.sessions().catch(() => []),
      communicationService.notificationPreferences().catch(() => []),
    ])
      .then(([sessionData, prefs]) => {
        setSessions(sessionData || []);
        setPreferences(toPreferenceList(prefs));
      })
      .finally(() => setLoadingSessions(false));
  }, [tab]);

  const saveProfile = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      await dispatch(
        updateProfile({
          full_name: profile.full_name,
          bio: profile.bio || undefined,
          city: profile.city || undefined,
          locale: profile.locale,
          timezone: profile.timezone || undefined,
        }),
      ).unwrap();
      setNotice('Profile updated.');
    } catch (err) {
      setError(err || 'Unable to save your profile');
    } finally {
      setSaving(false);
    }
  };

  const revoke = async (sessionId) => {
    try {
      await authService.revokeSession(sessionId);
      setSessions((prev) => prev.filter((session) => session.id !== sessionId));
    } catch (err) {
      setError(err.message || 'Unable to revoke the session');
    }
  };

  return (
    <Box>
      <PageTitle title="Settings" subtitle="Manage your account, security and notification preferences." />

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {notice && <Alert severity="success" sx={{ mb: 2 }}>{notice}</Alert>}

      <Card>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, minHeight: 520 }}>
          <Tabs
            orientation="vertical"
            value={tab}
            onChange={(_, value) => setTab(value)}
            variant="scrollable"
            sx={{
              borderRight: { md: 1 },
              borderBottom: { xs: 1, md: 0 },
              borderColor: 'divider',
              minWidth: { md: 200 },
            }}
          >
            <Tab label="Profile" sx={{ alignItems: 'flex-start', px: 3 }} />
            <Tab label="Preferences" sx={{ alignItems: 'flex-start', px: 3 }} />
            <Tab label="Security" sx={{ alignItems: 'flex-start', px: 3 }} />
          </Tabs>

          <Box sx={{ flex: 1, p: 3 }}>
            {tab === 0 && (
              <Box component="form" onSubmit={saveProfile}>
                <Stack spacing={2} maxWidth={560}>
                  <TextField label="Full name" value={profile.full_name} onChange={(event) => setProfile((prev) => ({ ...prev, full_name: event.target.value }))} required fullWidth />
                  <TextField label="Email" value={user?.email || ''} disabled fullWidth />
                  <TextField label="Phone" value={user?.phone || ''} disabled fullWidth />
                  <TextField label="City" value={profile.city} onChange={(event) => setProfile((prev) => ({ ...prev, city: event.target.value }))} fullWidth />
                  <TextField label="Bio" value={profile.bio} onChange={(event) => setProfile((prev) => ({ ...prev, bio: event.target.value }))} multiline minRows={3} fullWidth />
                  <TextField select label="Language" value={profile.locale} onChange={(event) => setProfile((prev) => ({ ...prev, locale: event.target.value }))} fullWidth>
                    {LOCALES.map((locale) => (
                      <MenuItem key={locale.value} value={locale.value}>{locale.label}</MenuItem>
                    ))}
                  </TextField>
                  <TextField label="Timezone" value={profile.timezone} onChange={(event) => setProfile((prev) => ({ ...prev, timezone: event.target.value }))} placeholder="Africa/Addis_Ababa" fullWidth />
                  <Box>
                    <Typography variant="caption" color="text.secondary">Roles on this account</Typography>
                    <Typography variant="body2">{roles.map((role) => ROLE_LABELS[role] || role).join(', ')}</Typography>
                  </Box>
                  <Button type="submit" variant="contained" disabled={saving}>
                    {saving ? 'Saving…' : 'Save changes'}
                  </Button>
                </Stack>
              </Box>
            )}

            {tab === 1 && (
              <Stack spacing={3} maxWidth={560}>
                <Box>
                  <Typography variant="h6">Appearance</Typography>
                  <FormControlLabel
                    control={<Switch checked={darkMode} onChange={() => dispatch(toggleDarkMode())} />}
                    label="Dark mode"
                  />
                </Box>
                <Divider />
                <Box>
                  <Typography variant="h6" sx={{ mb: 1 }}>Notification preferences</Typography>
                  {preferences.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                      No preferences are published yet.
                    </Typography>
                  ) : (
                    <Stack divider={<Divider />}>
                      {preferences.map((pref) => {
                        const key = pref.key;
                        return (
                          <FormControlLabel
                            key={key}
                            control={
                              <Switch
                                checked={Boolean(pref.enabled)}
                                onChange={async (event) => {
                                  const next = preferences.map((item) =>
                                    item.key === key
                                      ? { ...item, enabled: event.target.checked }
                                      : item,
                                  );
                                  setPreferences(next);
                                  await communicationService
                                    .replaceNotificationPreferences(fromPreferenceList(next))
                                    .catch((err) => setError(err.message || 'Unable to save preferences'));
                                }}
                              />
                            }
                            label={pref.label || key}
                          />
                        );
                      })}
                    </Stack>
                  )}
                </Box>
              </Stack>
            )}

            {tab === 2 && (
              <Stack spacing={3} maxWidth={640}>
                <Box>
                  <Typography variant="h6" sx={{ mb: 1 }}>Active sessions</Typography>
                  {loadingSessions ? (
                    <LoadingSpinner />
                  ) : sessions.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">No other sessions.</Typography>
                  ) : (
                    <Stack spacing={1.5}>
                      {sessions.map((session) => (
                        <Card key={session.id} variant="outlined">
                          <CardContent sx={{ py: 1.5 }}>
                            <Stack direction="row" justifyContent="space-between" alignItems="center">
                              <Box>
                                <Typography variant="body2">
                                  {session.device_id || 'Unknown device'}
                                  {session.is_current ? ' (this device)' : ''}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  Last active {formatDate(session.last_active || session.created_at)}
                                </Typography>
                              </Box>
                              {!session.is_current && (
                                <Button size="small" color="error" onClick={() => revoke(session.id)}>
                                  Revoke
                                </Button>
                              )}
                            </Stack>
                          </CardContent>
                        </Card>
                      ))}
                    </Stack>
                  )}
                </Box>
                <Divider />
                <Box>
                  <Typography variant="h6" sx={{ mb: 1 }}>Sign out everywhere</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    This revokes every session, including this browser.
                  </Typography>
                  <Button
                    color="error"
                    variant="outlined"
                    onClick={async () => {
                      if (window.confirm('Sign out of all sessions?')) {
                        await authService.logoutAll();
                        window.location.assign('/auth/login');
                      }
                    }}
                  >
                    Sign out everywhere
                  </Button>
                </Box>
              </Stack>
            )}
          </Box>
        </Box>
      </Card>
    </Box>
  );
};

export default Settings;
