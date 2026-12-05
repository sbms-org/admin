import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  FormControlLabel,
  MenuItem,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import { ArrowBack as BackIcon } from '@mui/icons-material';
import PageTitle from '../../components/common/PageTitle';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { supportService } from '../../services/sbms';
import { ISSUE_PRIORITIES, ISSUE_STATUS_LABELS, formatDate } from '../../utils/constants';

const IssueDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const [issue, setIssue] = useState(null);
  const [sla, setSla] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [message, setMessage] = useState('');
  const [internal, setInternal] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await supportService.issue(id);
      setIssue(data);
      setStatus(data.status || '');
      setPriority(data.priority || 'normal');
      supportService.sla(id).then(setSla).catch(() => setSla(null));
    } catch (err) {
      setError(err.message || 'Unable to load the issue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const saveState = async () => {
    setBusy(true);
    setError('');
    try {
      await supportService.updateIssue(id, { status, priority });
      setNotice('Issue state saved.');
      await load();
    } catch (err) {
      setError(err.message || 'Unable to update the issue');
    } finally {
      setBusy(false);
    }
  };

  const assignToMe = async () => {
    if (!user?.id) return;
    setBusy(true);
    setError('');
    try {
      await supportService.updateIssue(id, { assigned_to: user.id });
      setNotice('Assigned to you.');
      await load();
    } catch (err) {
      setError(err.message || 'Unable to assign the issue');
    } finally {
      setBusy(false);
    }
  };

  const send = async (event) => {
    event.preventDefault();
    if (!message.trim()) return;
    setBusy(true);
    setError('');
    try {
      await supportService.postMessage(id, {
        content: message.trim(),
        visibility: internal ? 'internal' : 'public',
      });
      setMessage('');
      setInternal(false);
      await load();
    } catch (err) {
      setError(err.message || 'Unable to send the message');
    } finally {
      setBusy(false);
    }
  };

  const close = async () => {
    if (!window.confirm('Close this issue?')) return;
    setBusy(true);
    setError('');
    try {
      await supportService.closeIssue(id);
      setNotice('Issue closed.');
      await load();
    } catch (err) {
      setError(err.message || 'Unable to close the issue');
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen message="Loading issue…" />;
  if (!issue) return <Alert severity="error">{error || 'Issue not found.'}</Alert>;

  return (
    <Box>
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
        <Button size="small" startIcon={<BackIcon />} onClick={() => navigate('/issues')}>Back</Button>
      </Stack>
      <PageTitle
        title={issue.title}
        subtitle={`${issue.type} · opened ${formatDate(issue.created_at)}`}
        actions={
          <Stack direction="row" spacing={1} alignItems="center">
            <Chip label={ISSUE_STATUS_LABELS[issue.status] || issue.status} color={issue.status === 'resolved' ? 'success' : 'default'} />
            <Button variant="outlined" onClick={assignToMe} disabled={busy}>Assign to me</Button>
            <Button color="error" variant="outlined" onClick={close} disabled={busy || issue.status === 'closed'}>Close issue</Button>
          </Stack>
        }
      />

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice('')}>{notice}</Alert>}

      <Stack spacing={2}>
        <Card>
          <CardContent>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
              <TextField select label="Status" value={status} onChange={(event) => setStatus(event.target.value)} sx={{ minWidth: 200 }}>
                {Object.entries(ISSUE_STATUS_LABELS).map(([value, label]) => (
                  <MenuItem key={value} value={value}>{label}</MenuItem>
                ))}
              </TextField>
              <TextField select label="Priority" value={priority} onChange={(event) => setPriority(event.target.value)} sx={{ minWidth: 160 }}>
                {ISSUE_PRIORITIES.map((item) => (
                  <MenuItem key={item.value} value={item.value}>{item.label}</MenuItem>
                ))}
              </TextField>
              <TextField label="Assigned to" value={issue.assigned_to || 'Unassigned'} InputProps={{ readOnly: true }} sx={{ minWidth: 220 }} />
              <Box sx={{ flexGrow: 1 }} />
              <Button variant="contained" onClick={saveState} disabled={busy}>Save state</Button>
            </Stack>
            {sla && (
              <Stack direction="row" spacing={1} sx={{ mt: 2 }} flexWrap="wrap" useFlexGap>
                <Chip size="small" variant="outlined" label={`SLA elapsed ${sla.elapsed_pct}%`} color={sla.overdue ? 'error' : sla.reminder_due ? 'warning' : 'default'} />
                {sla.due_at && <Chip size="small" variant="outlined" label={`Due ${formatDate(sla.due_at)}`} />}
                {sla.overdue && <Chip size="small" color="error" label="Overdue" />}
              </Stack>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>Conversation</Typography>
            <Stack divider={<Divider />} spacing={2}>
              {(issue.messages || []).map((entry) => {
                const mine = entry.sender_id === user?.id;
                return (
                  <Box key={entry.id}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography variant="caption" fontWeight={600}>
                        {mine ? 'You' : entry.sender_id.slice(0, 8)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">{formatDate(entry.created_at)}</Typography>
                      {Boolean(entry.is_internal) && <Chip size="small" color="warning" label="Internal" />}
                    </Stack>
                    <Typography variant="body2" sx={{ mt: 0.5, whiteSpace: 'pre-wrap' }}>{entry.content}</Typography>
                  </Box>
                );
              })}
              {(issue.messages || []).length === 0 && (
                <Typography variant="body2" color="text.secondary">No messages yet.</Typography>
              )}
            </Stack>

            <Box component="form" onSubmit={send} sx={{ mt: 3 }}>
              <TextField
                label="Reply"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                multiline
                minRows={3}
                fullWidth
              />
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 1 }}>
                <FormControlLabel
                  control={<Switch checked={internal} onChange={(event) => setInternal(event.target.checked)} />}
                  label="Internal note (support only)"
                />
                <Button type="submit" variant="contained" disabled={busy || !message.trim()}>Send</Button>
              </Stack>
            </Box>
          </CardContent>
        </Card>
      </Stack>
    </Box>
  );
};

export default IssueDetail;
