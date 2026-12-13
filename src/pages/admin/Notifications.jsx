import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  FormControlLabel,
  Stack,
  Switch,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';
import PageTitle from '../../components/common/PageTitle';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  fetchNotifications,
  markAllAsRead,
  markAsRead,
} from '../../store/notificationSlice';
import { communicationService } from '../../services/sbms';
import { formatDate } from '../../utils/constants';
import { fromPreferenceList, toPreferenceList } from '../../utils/notificationPreferences';

const Notifications = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, loading } = useSelector((state) => state.notifications);
  const [tab, setTab] = useState(0);
  const [preferences, setPreferences] = useState([]);
  const [prefLoading, setPrefLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    dispatch(fetchNotifications({ limit: 50 }));
  }, [dispatch]);

  useEffect(() => {
    if (tab !== 1) return;
    setPrefLoading(true);
    communicationService
      .notificationPreferences()
      .then((result) => setPreferences(toPreferenceList(result)))
      .catch((err) => setError(err.message || 'Unable to load preferences'))
      .finally(() => setPrefLoading(false));
  }, [tab]);

  const togglePreference = async (key, enabled) => {
    const next = preferences.map((pref) =>
      pref.key === key ? { ...pref, enabled } : pref,
    );
    setPreferences(next);
    try {
      await communicationService.replaceNotificationPreferences(
        fromPreferenceList(next),
      );
    } catch (err) {
      setError(err.message || 'Unable to save preferences');
    }
  };

  return (
    <Box>
      <PageTitle
        title="Notifications"
        subtitle="Booking, issue, verification and platform messages."
        actions={
          items.some((item) => !item.is_read) && (
            <Button onClick={() => dispatch(markAllAsRead())}>Mark all read</Button>
          )
        }
      />

      <Tabs value={tab} onChange={(_, value) => setTab(value)} sx={{ mb: 2 }}>
        <Tab label="Inbox" />
        <Tab label="Preferences" />
      </Tabs>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {tab === 0 &&
        (loading ? (
          <LoadingSpinner message="Loading notifications…" />
        ) : items.length === 0 ? (
          <EmptyState
            title="You are all caught up"
            description="New notifications will appear here."
          />
        ) : (
          <Card>
            <CardContent sx={{ p: 0 }}>
              {items.map((item, index) => (
                <Box key={item.id}>
                  <Box
                    sx={{
                      px: 2,
                      py: 1.5,
                      cursor: 'pointer',
                      bgcolor: item.is_read ? 'transparent' : 'action.hover',
                    }}
                    onClick={() => {
                      if (!item.is_read) dispatch(markAsRead(item.id));
                      if (item.data?.path) navigate(item.data.path);
                    }}
                  >
                    <Stack direction="row" justifyContent="space-between" spacing={2}>
                      <Box>
                        <Typography
                          variant="subtitle2"
                          fontWeight={item.is_read ? 500 : 700}
                        >
                          {item.title_en || item.title_am || 'Notification'}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {item.body_en || item.body_am || ''}
                        </Typography>
                      </Box>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        whiteSpace="nowrap"
                      >
                        {formatDate(item.created_at)}
                      </Typography>
                    </Stack>
                  </Box>
                  {index < items.length - 1 && <Divider />}
                </Box>
              ))}
            </CardContent>
          </Card>
        ))}

      {tab === 1 &&
        (prefLoading ? (
          <LoadingSpinner message="Loading preferences…" />
        ) : (
          <Card>
            <CardContent>
              {preferences.length === 0 ? (
                <EmptyState
                  title="No notification preferences"
                  description="Preferences appear after the platform publishes its notification types."
                />
              ) : (
                <Stack divider={<Divider />} spacing={1}>
                  {preferences.map((pref) => (
                    <FormControlLabel
                      key={pref.key}
                      control={
                        <Switch
                          checked={Boolean(pref.enabled)}
                          onChange={(event) =>
                            togglePreference(pref.key, event.target.checked)
                          }
                        />
                      }
                      label={
                        <Box>
                          <Typography variant="body2">
                            {pref.label || pref.key}
                          </Typography>
                          {pref.description && (
                            <Typography variant="caption" color="text.secondary">
                              {pref.description}
                            </Typography>
                          )}
                        </Box>
                      }
                    />
                  ))}
                </Stack>
              )}
            </CardContent>
          </Card>
        ))}
    </Box>
  );
};

export default Notifications;
