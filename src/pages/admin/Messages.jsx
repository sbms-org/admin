import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  IconButton,
  List,
  ListItemAvatar,
  ListItemButton,
  ListItemText,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  DeleteOutline as DeleteIcon,
  EditOutlined as EditIcon,
  Refresh as RefreshIcon,
  Send as SendIcon,
  SupportAgent as SupportIcon,
} from '@mui/icons-material';
import PageTitle from '../../components/common/PageTitle';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusChip from '../../components/common/StatusChip';
import { supportService } from '../../services/sbms';
import {
  ISSUE_PRIORITIES,
  ISSUE_STATUSES,
  ISSUE_STATUS_LABELS,
  formatDate,
} from '../../utils/constants';

const initials = (value) =>
  (value || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || '?';

const formatChatTime = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const today = new Date();
  return date.toDateString() === today.toDateString()
    ? date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
    : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

const Messages = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const user = useSelector((state) => state.auth.user);

  const [searchParams, setSearchParams] = useSearchParams();
  const activeId = searchParams.get('ticket');

  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [issue, setIssue] = useState(null);
  const [messages, setMessages] = useState([]);
  const [threadLoading, setThreadLoading] = useState(false);
  const [draft, setDraft] = useState('');
  const [internal, setInternal] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(null);
  const [editDraft, setEditDraft] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    title: '',
    description: '',
    type: 'general',
    priority: 'normal',
    booking_id: '',
  });
  const bottomRef = useRef(null);
  const timerRef = useRef(null);

  const loadIssues = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const result = await supportService.issues({
        status: statusFilter || undefined,
        limit: 50,
      });
      setIssues(Array.isArray(result?.items) ? result.items : []);
    } catch (err) {
      if (!silent) setError(err.message || 'Unable to load the support inbox');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadIssues();
  }, [loadIssues]);

  const loadThread = useCallback(async (issueId, { silent = false } = {}) => {
    if (!issueId) return;
    if (!silent) setThreadLoading(true);
    try {
      const detail = await supportService.issue(issueId);
      setIssue(detail);
      setMessages(Array.isArray(detail?.messages) ? detail.messages : []);
    } catch (err) {
      if (!silent) setError(err.message || 'Unable to load the ticket');
    } finally {
      if (!silent) setThreadLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!activeId) {
      setIssue(null);
      setMessages([]);
      return undefined;
    }
    loadThread(activeId);
    timerRef.current = window.setInterval(() => {
      if (document.visibilityState === 'visible') loadThread(activeId, { silent: true });
    }, 12000);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [activeId, loadThread]);

  useEffect(() => {
    if (!threadLoading && activeId) {
      window.requestAnimationFrame(() => bottomRef.current?.scrollIntoView());
    }
  }, [activeId, messages.length, threadLoading]);

  const selectIssue = (id) => {
    const next = new URLSearchParams(searchParams);
    if (id) next.set('ticket', id);
    else next.delete('ticket');
    setSearchParams(next);
  };

  const send = async () => {
    const content = draft.trim();
    if (!content || !activeId || sending) return;
    setSending(true);
    setError('');
    try {
      const saved = await supportService.postMessage(activeId, {
        content,
        visibility: internal ? 'internal' : 'public',
      });
      setMessages((prev) => [...prev, saved]);
      setDraft('');
      loadIssues({ silent: true });
      window.requestAnimationFrame(() => bottomRef.current?.scrollIntoView());
    } catch (err) {
      setError(err.message || 'Unable to send the reply');
    } finally {
      setSending(false);
    }
  };

  const saveEdit = async (message) => {
    if (!editDraft.trim()) return;
    setBusy(true);
    setError('');
    try {
      const saved = await supportService.editMessage(activeId, message.id, editDraft.trim());
      setMessages((prev) => prev.map((item) => (item.id === saved.id ? saved : item)));
      setEditing(null);
      setEditDraft('');
    } catch (err) {
      setError(err.message || 'Unable to edit the reply');
    } finally {
      setBusy(false);
    }
  };

  const removeMessage = async (message) => {
    if (!window.confirm('Delete this reply?')) return;
    setBusy(true);
    setError('');
    try {
      await supportService.deleteMessage(activeId, message.id);
      setMessages((prev) => prev.filter((item) => item.id !== message.id));
    } catch (err) {
      setError(err.message || 'Unable to delete the reply');
    } finally {
      setBusy(false);
    }
  };

  const changeIssue = async (changes) => {
    if (!activeId) return;
    setBusy(true);
    setError('');
    try {
      const updated = await supportService.updateIssue(activeId, changes);
      setIssue(updated);
      setMessages(Array.isArray(updated?.messages) ? updated.messages : []);
      loadIssues({ silent: true });
    } catch (err) {
      setError(err.message || 'Unable to update the ticket');
    } finally {
      setBusy(false);
    }
  };

  const closeTicket = async () => {
    if (!activeId) return;
    setBusy(true);
    setError('');
    try {
      const updated = await supportService.closeIssue(activeId);
      setIssue(updated);
      setMessages(Array.isArray(updated?.messages) ? updated.messages : []);
      loadIssues({ silent: true });
    } catch (err) {
      setError(err.message || 'Unable to close the ticket');
    } finally {
      setBusy(false);
    }
  };

  const reopenTicket = async () => {
    await changeIssue({ status: 'reopened' });
  };

  const createTicket = async () => {
    if (!createForm.title.trim() || !createForm.description.trim()) {
      setError('A title and description are required.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const created = await supportService.createIssue({
        title: createForm.title.trim(),
        description: createForm.description.trim(),
        type: createForm.type || 'general',
        priority: createForm.priority || 'normal',
        booking_id: createForm.booking_id || undefined,
      });
      setCreateOpen(false);
      setCreateForm({
        title: '',
        description: '',
        type: 'general',
        priority: 'normal',
        booking_id: '',
      });
      await loadIssues({ silent: true });
      selectIssue(created.id);
    } catch (err) {
      setError(err.message || 'Unable to open the ticket');
    } finally {
      setBusy(false);
    }
  };

  const visibleIssues = useMemo(() => {
    if (!statusFilter) return issues;
    return issues.filter((item) => item.status === statusFilter);
  }, [issues, statusFilter]);

  const openCount = issues.filter(
    (item) => !['resolved', 'dismissed', 'closed'].includes(item.status),
  ).length;

  return (
    <Box>
      <PageTitle
        title="Messages"
        subtitle={`${openCount} open support tickets. Replies are delivered to the reporter's in-app notifications.`}
        actions={
          <Stack direction="row" spacing={1}>
            <Button variant="contained" onClick={() => setCreateOpen(true)}>
              New ticket
            </Button>
            <Button onClick={() => loadIssues()} disabled={loading}>
              Refresh
            </Button>
          </Stack>
        }
      />

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Card
        sx={{
          display: 'flex',
          height: { xs: 'calc(100vh - 250px)', md: 'calc(100vh - 230px)' },
          minHeight: 440,
          overflow: 'hidden',
        }}
      >
        {(!isMobile || !activeId) && (
          <Box
            sx={{
              width: { xs: '100%', md: 340 },
              borderRight: { md: 1 },
              borderColor: 'divider',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Stack direction="row" spacing={1} sx={{ px: 2, pt: 1.5, pb: 1 }}>
              <TextField
                select
                size="small"
                fullWidth
                label="Status"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <MenuItem value="">All tickets</MenuItem>
                {ISSUE_STATUSES.map((status) => (
                  <MenuItem key={status} value={status}>
                    {ISSUE_STATUS_LABELS[status] || status}
                  </MenuItem>
                ))}
              </TextField>
              <Tooltip title="Refresh">
                <IconButton onClick={() => loadIssues()} size="small">
                  <RefreshIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Stack>
            <Divider />
            {loading && issues.length === 0 ? (
              <LoadingSpinner message="Loading tickets…" />
            ) : visibleIssues.length === 0 ? (
              <Box sx={{ p: 2 }}>
                <EmptyState
                  icon={<SupportIcon sx={{ fontSize: 44 }} />}
                  title="No support tickets"
                  description="Tickets raised by clients and providers appear here."
                />
              </Box>
            ) : (
              <List sx={{ flex: 1, overflowY: 'auto', py: 0 }}>
                {visibleIssues.map((item) => (
                  <ListItemButton
                    key={item.id}
                    selected={item.id === activeId}
                    onClick={() => selectIssue(item.id)}
                    alignItems="flex-start"
                  >
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: 'primary.main', fontSize: 13 }}>
                        {initials(item.reporter_name || item.title)}
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primaryTypographyProps={{ noWrap: true }}
                      secondaryTypographyProps={{ noWrap: true }}
                      primary={
                        <Stack direction="row" justifyContent="space-between" spacing={1}>
                          <Typography variant="body2" fontWeight={600} noWrap>
                            {item.title}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {formatChatTime(item.last_message_at || item.created_at)}
                          </Typography>
                        </Stack>
                      }
                      secondary={item.last_message_preview || item.type || 'No replies yet'}
                    />
                    <Stack alignItems="flex-end" spacing={0.5} sx={{ ml: 1 }}>
                      <StatusChip status={item.status} kind="issue" />
                      {item.priority && item.priority !== 'normal' && (
                        <Chip
                          size="small"
                          label={item.priority}
                          color={item.priority === 'urgent' ? 'error' : 'warning'}
                          variant="outlined"
                        />
                      )}
                    </Stack>
                  </ListItemButton>
                ))}
              </List>
            )}
          </Box>
        )}

        {(!isMobile || activeId) && (
          <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            {!activeId ? (
              <Box sx={{ m: 'auto', p: 3, textAlign: 'center' }}>
                <SupportIcon sx={{ fontSize: 54, color: 'text.disabled' }} />
                <Typography variant="h6" sx={{ mt: 1 }}>
                  Select a support ticket
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  The support inbox is separate from booking conversations.
                </Typography>
              </Box>
            ) : threadLoading ? (
              <Box sx={{ m: 'auto' }}>
                <CircularProgress size={28} />
              </Box>
            ) : issue ? (
              <>
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={1}
                  sx={{ px: 2, py: 1.5, borderBottom: 1, borderColor: 'divider' }}
                >
                  {isMobile && (
                    <IconButton onClick={() => selectIssue(null)} size="small">
                      <BackIcon />
                    </IconButton>
                  )}
                  <Avatar sx={{ bgcolor: 'primary.main', width: 34, height: 34, fontSize: 13 }}>
                    {initials(issue.reporter_name || issue.title)}
                  </Avatar>
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography variant="subtitle2" noWrap>
                      {issue.title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap>
                      {issue.reporter_name || 'Reporter'} · {formatDate(issue.created_at)}
                      {issue.booking_id
                        ? ` · Booking ${String(issue.booking_id).slice(0, 8)}`
                        : ''}
                    </Typography>
                  </Box>
                  <StatusChip status={issue.status} kind="issue" />
                  <Tooltip title="Refresh">
                    <IconButton size="small" onClick={() => loadThread(activeId)}>
                      <RefreshIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Stack>

                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={1}
                  sx={{ px: 2, py: 1, borderBottom: 1, borderColor: 'divider' }}
                >
                  <TextField
                    select
                    size="small"
                    label="Status"
                    value={issue.status}
                    onChange={(event) => changeIssue({ status: event.target.value })}
                    disabled={busy}
                    sx={{ minWidth: 170 }}
                  >
                    {ISSUE_STATUSES.map((status) => (
                      <MenuItem key={status} value={status}>
                        {ISSUE_STATUS_LABELS[status] || status}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    select
                    size="small"
                    label="Priority"
                    value={issue.priority || 'normal'}
                    onChange={(event) => changeIssue({ priority: event.target.value })}
                    disabled={busy}
                    sx={{ minWidth: 150 }}
                  >
                    {ISSUE_PRIORITIES.map((item) => (
                      <MenuItem key={item.value} value={item.value}>
                        {item.label}
                      </MenuItem>
                    ))}
                  </TextField>
                  {!issue.assigned_to && (
                    <Button
                      size="small"
                      onClick={() => changeIssue({ assigned_to: user?.id })}
                      disabled={busy}
                    >
                      Assign to me
                    </Button>
                  )}
                  {issue.status !== 'closed' ? (
                    <Button size="small" color="inherit" onClick={closeTicket} disabled={busy}>
                      Close ticket
                    </Button>
                  ) : (
                    <Button size="small" onClick={reopenTicket} disabled={busy}>
                      Reopen
                    </Button>
                  )}
                </Stack>

                <Box
                  sx={{
                    flex: 1,
                    overflowY: 'auto',
                    px: { xs: 1.5, md: 3 },
                    py: 2,
                    bgcolor: 'action.hover',
                  }}
                >
                  <Box
                    sx={{
                      mb: 2,
                      p: 1.5,
                      borderRadius: 1,
                      bgcolor: 'background.paper',
                      border: 1,
                      borderColor: 'divider',
                    }}
                  >
                    <Typography variant="caption" color="text.secondary">
                      Description
                    </Typography>
                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                      {issue.description}
                    </Typography>
                  </Box>
                  {messages.length === 0 && (
                    <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: 4 }}>
                      No replies yet. Send the first response below.
                    </Typography>
                  )}
                  {messages.map((message) => {
                    const mine = message.sender_id === user?.id;
                    const previous = messages[messages.indexOf(message) - 1];
                    const showName = !mine && previous?.sender_id !== message.sender_id;
                    return (
                      <Box
                        key={message.id}
                        sx={{ display: 'flex', justifyContent: mine ? 'flex-end' : 'flex-start', mb: 1 }}
                      >
                        <Box sx={{ maxWidth: { xs: '88%', md: '70%' } }}>
                          {showName && (
                            <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                              {message.sender_name || 'Participant'}
                            </Typography>
                          )}
                          <Box
                            sx={{
                              px: 1.5,
                              py: 1,
                              borderRadius: 2,
                              bgcolor: message.is_internal
                                ? 'warning.light'
                                : mine
                                  ? 'primary.main'
                                  : 'background.paper',
                              color: mine && !message.is_internal ? 'primary.contrastText' : 'text.primary',
                              border: message.is_internal ? 1 : 0,
                              borderColor: 'warning.main',
                            }}
                          >
                            {message.is_internal && (
                              <Typography variant="caption" sx={{ display: 'block', fontWeight: 700 }}>
                                Internal note
                              </Typography>
                            )}
                            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                              {message.content}
                            </Typography>
                            <Stack direction="row" spacing={0.5} alignItems="center" justifyContent="flex-end">
                              <Typography variant="caption" sx={{ opacity: 0.75 }}>
                                {formatChatTime(message.created_at)}
                              </Typography>
                              {mine && (
                                <>
                                  <IconButton
                                    size="small"
                                    sx={{ p: 0.25, color: 'inherit' }}
                                    onClick={() => {
                                      setEditing(message);
                                      setEditDraft(message.content || '');
                                    }}
                                  >
                                    <EditIcon sx={{ fontSize: 14 }} />
                                  </IconButton>
                                  <IconButton
                                    size="small"
                                    sx={{ p: 0.25, color: 'inherit' }}
                                    onClick={() => removeMessage(message)}
                                  >
                                    <DeleteIcon sx={{ fontSize: 14 }} />
                                  </IconButton>
                                </>
                              )}
                            </Stack>
                          </Box>
                        </Box>
                      </Box>
                    );
                  })}
                  <Box ref={bottomRef} />
                </Box>

                {editing && (
                  <Stack
                    direction="row"
                    spacing={1}
                    sx={{ px: 2, py: 1, borderTop: 1, borderColor: 'divider' }}
                  >
                    <TextField
                      size="small"
                      fullWidth
                      label="Edit reply"
                      value={editDraft}
                      onChange={(event) => setEditDraft(event.target.value)}
                    />
                    <Button variant="contained" size="small" onClick={() => saveEdit(editing)} disabled={busy}>
                      Save
                    </Button>
                    <Button size="small" onClick={() => setEditing(null)}>
                      Cancel
                    </Button>
                  </Stack>
                )}

                <Box sx={{ p: 1.5, borderTop: 1, borderColor: 'divider' }}>
                  <Stack direction="row" spacing={1} alignItems="flex-end">
                    <TextField
                      fullWidth
                      size="small"
                      multiline
                      maxRows={4}
                      placeholder="Write a reply…"
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
                          event.preventDefault();
                          send();
                        }
                      }}
                      disabled={sending}
                    />
                    <IconButton color="primary" onClick={send} disabled={sending || !draft.trim()}>
                      {sending ? <CircularProgress size={20} /> : <SendIcon />}
                    </IconButton>
                  </Stack>
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={internal}
                        onChange={(event) => setInternal(event.target.checked)}
                      />
                    }
                    label={
                      <Typography variant="caption">
                        Internal note (not visible to the reporter)
                      </Typography>
                    }
                  />
                </Box>
              </>
            ) : (
              <Box sx={{ m: 'auto', p: 3 }}>
                <Typography variant="body2" color="text.secondary">
                  Ticket not available.
                </Typography>
              </Box>
            )}
          </Box>
        )}
      </Card>

      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Open a support ticket</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Title"
              value={createForm.title}
              onChange={(event) => setCreateForm((prev) => ({ ...prev, title: event.target.value }))}
              fullWidth
              required
            />
            <TextField
              label="Description"
              value={createForm.description}
              onChange={(event) =>
                setCreateForm((prev) => ({ ...prev, description: event.target.value }))
              }
              fullWidth
              required
              multiline
              minRows={3}
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                select
                label="Type"
                value={createForm.type}
                onChange={(event) => setCreateForm((prev) => ({ ...prev, type: event.target.value }))}
                fullWidth
              >
                <MenuItem value="general">General</MenuItem>
                <MenuItem value="booking">Booking</MenuItem>
                <MenuItem value="payment">Payment</MenuItem>
                <MenuItem value="account">Account</MenuItem>
                <MenuItem value="safety">Safety</MenuItem>
              </TextField>
              <TextField
                select
                label="Priority"
                value={createForm.priority}
                onChange={(event) =>
                  setCreateForm((prev) => ({ ...prev, priority: event.target.value }))
                }
                fullWidth
              >
                {ISSUE_PRIORITIES.map((item) => (
                  <MenuItem key={item.value} value={item.value}>
                    {item.label}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
            <TextField
              label="Booking ID (optional)"
              value={createForm.booking_id}
              onChange={(event) =>
                setCreateForm((prev) => ({ ...prev, booking_id: event.target.value }))
              }
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={createTicket} disabled={busy}>
            Open ticket
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Messages;
