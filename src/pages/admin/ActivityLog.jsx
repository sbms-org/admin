import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { History as HistoryIcon } from '@mui/icons-material';
import { useSelector } from 'react-redux';
import PageTitle from '../../components/common/PageTitle';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { platformService } from '../../services/sbms';
import { formatDate } from '../../utils/constants';

// Support agents only receive issue, moderation and report events from the API.
const SUPPORT_ENTITY_TYPES = ['issue', 'report', 'moderation'];

const ActivityLog = () => {
  const roles = useSelector((state) => state.auth.roles);
  const isAdministrator = roles.includes('administrator');

  const [events, setEvents] = useState([]);
  const [type, setType] = useState('');
  const [entityType, setEntityType] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setEvents(await platformService.activity({
        type: type || undefined,
        entity_type: entityType || undefined,
        limit: 200,
      }));
    } catch (err) {
      setError(err.message || 'Unable to load the activity log');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, entityType]);

  return (
    <Box>
      <PageTitle
        title="Activity log"
        subtitle={isAdministrator
          ? 'Append-only audit events for privileged and security-relevant actions.'
          : 'Issue, moderation and report events from the queues you handle.'}
        actions={
          <Stack direction="row" spacing={1}>
            <TextField
              size="small"
              label="Event type"
              value={type}
              onChange={(event) => setType(event.target.value)}
              placeholder={isAdministrator ? 'user.suspended' : 'issue.updated'}
            />
            {isAdministrator ? (
              <TextField
                size="small"
                label="Entity type"
                value={entityType}
                onChange={(event) => setEntityType(event.target.value)}
                placeholder="user"
              />
            ) : (
              <TextField
                select
                size="small"
                label="Entity type"
                value={entityType}
                onChange={(event) => setEntityType(event.target.value)}
                sx={{ minWidth: 160 }}
              >
                <MenuItem value="">All</MenuItem>
                {SUPPORT_ENTITY_TYPES.map((item) => (
                  <MenuItem key={item} value={item}>{item}</MenuItem>
                ))}
              </TextField>
            )}
            <Button onClick={load} disabled={loading}>Refresh</Button>
          </Stack>
        }
      />

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}

      {!isAdministrator && (
        <Alert severity="info" sx={{ mb: 2 }}>
          The activity log is limited to issues, moderation and reports. Login history,
          role changes and configuration audit are administrator-only.
        </Alert>
      )}

      {loading ? (
        <LoadingSpinner message="Loading audit events…" />
      ) : events.length === 0 ? (
        <EmptyState icon={<HistoryIcon sx={{ fontSize: 48 }} />} title="No events" description="Activity matching these filters will appear here." />
      ) : (
        <Stack spacing={1.5}>
          {events.map((event) => (
            <Card key={event.id}>
              <CardContent>
                <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={1}>
                  <Box>
                    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                      <Chip size="small" label={event.type} color="primary" variant="outlined" />
                      {event.actor_role && <Chip size="small" label={event.actor_role} variant="outlined" />}
                      <Typography variant="caption" color="text.secondary">{formatDate(event.occurred_at)}</Typography>
                    </Stack>
                    <Typography variant="body2" sx={{ mt: 0.75 }}>
                      {event.entity_type ? `${event.entity_type}: ${event.entity_id || '—'}` : 'Platform event'}
                    </Typography>
                    {event.actor_id && (
                      <Typography variant="caption" color="text.secondary">Actor {event.actor_id}</Typography>
                    )}
                  </Box>
                  <Typography
                    component="pre"
                    variant="caption"
                    sx={{ m: 0, maxWidth: 520, whiteSpace: 'pre-wrap', wordBreak: 'break-word', color: 'text.secondary' }}
                  >
                    {event.payload ? JSON.stringify(event.payload, null, 2) : '—'}
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}
    </Box>
  );
};

export default ActivityLog;
