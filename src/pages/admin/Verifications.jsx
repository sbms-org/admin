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
  Divider,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { VerifiedUser as VerifyIcon } from '@mui/icons-material';
import { useSelector } from 'react-redux';
import PageTitle from '../../components/common/PageTitle';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { platformService } from '../../services/sbms';
import { formatDate } from '../../utils/constants';

const STATUS_COLORS = { pending: 'warning', approved: 'success', rejected: 'error', expired: 'default' };

const Verifications = () => {
  const roles = useSelector((state) => state.auth.roles);
  const canDecide = roles.includes('administrator');

  const [status, setStatus] = useState('pending');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);
  const [level, setLevel] = useState(1);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setItems(await platformService.verifications(status ? { status } : {}));
    } catch (err) {
      setError(err.message || 'Unable to load verifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const openReview = async (item) => {
    setSelected(item);
    setLevel(item.level_granted || item.level_requested || 1);
    setReason('');
    setDetail(null);
    try {
      setDetail(await platformService.verification(item.id));
    } catch {
      setDetail(item);
    }
  };

  const decide = async (approve) => {
    if (!selected) return;
    setBusy(true);
    setError('');
    try {
      if (approve) {
        await platformService.approveVerification(selected.id, Number(level));
        setNotice(`Approved ${selected.full_name || 'verification'}.`);
      } else {
        await platformService.rejectVerification(selected.id, reason.trim());
        setNotice(`Rejected ${selected.full_name || 'verification'}.`);
      }
      setSelected(null);
      setDetail(null);
      await load();
    } catch (err) {
      setError(err.message || 'Unable to record the decision');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box>
      <PageTitle
        title="Verifications"
        subtitle={canDecide
          ? 'Review identity and skill documents and grant the appropriate level.'
          : 'Review the verification queue. Final approval is an administrator decision.'}
        actions={
          <TextField
            select
            size="small"
            label="Status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            sx={{ minWidth: 180 }}
          >
            <MenuItem value="pending">Pending</MenuItem>
            <MenuItem value="approved">Approved</MenuItem>
            <MenuItem value="rejected">Rejected</MenuItem>
            <MenuItem value="">All</MenuItem>
          </TextField>
        }
      />

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice('')}>{notice}</Alert>}
      {!canDecide && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Support agents can review documents and recommend a decision. An administrator
          must approve or reject.
        </Alert>
      )}

      {loading ? (
        <LoadingSpinner message="Loading verification queue…" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<VerifyIcon sx={{ fontSize: 48 }} />}
          title="Nothing in this queue"
          description="New verification requests appear here as providers submit them."
        />
      ) : (
        <Stack spacing={1.5}>
          {items.map((item) => (
            <Card key={item.id}>
              <CardContent>
                <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={2}>
                  <Box>
                    <Typography variant="subtitle1" fontWeight={600}>
                      {item.full_name || item.user_id}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {item.type} · Level requested {item.level_requested} · submitted {formatDate(item.submitted_at)}
                    </Typography>
                    {item.rejection_reason && (
                      <Typography variant="body2" color="error" sx={{ mt: 0.5 }}>
                        {item.rejection_reason}
                      </Typography>
                    )}
                  </Box>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Chip size="small" label={item.status} color={STATUS_COLORS[item.status] || 'default'} />
                    <Button size="small" variant="outlined" onClick={() => openReview(item)}>
                      Review
                    </Button>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}

      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} fullWidth maxWidth="sm">
        <DialogTitle>Verification request</DialogTitle>
        <DialogContent dividers>
          {selected && (
            <Stack spacing={2}>
              <Box>
                <Typography variant="subtitle1" fontWeight={600}>{selected.full_name || selected.user_id}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {selected.type} · requested level {selected.level_requested}
                </Typography>
              </Box>
              <Divider />
              <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
                <Chip label={`Status: ${selected.status}`} color={STATUS_COLORS[selected.status] || 'default'} />
                <Chip variant="outlined" label={`Submitted ${formatDate(selected.submitted_at)}`} />
                {selected.reviewed_at && <Chip variant="outlined" label={`Reviewed ${formatDate(selected.reviewed_at)}`} />}
              </Stack>
              {detail?.document_url && (
                <Button href={detail.document_url} target="_blank" rel="noreferrer" variant="outlined">
                  Open submitted document
                </Button>
              )}
              {detail?.level_granted && (
                <Typography variant="body2">Level granted: {detail.level_granted}</Typography>
              )}
              {selected.rejection_reason && (
                <Alert severity="error">{selected.rejection_reason}</Alert>
              )}
              {canDecide && selected.status === 'pending' && (
                <>
                  <TextField select label="Level granted" value={level} onChange={(event) => setLevel(event.target.value)} fullWidth>
                    <MenuItem value={1}>Level 1 — basic identity</MenuItem>
                    <MenuItem value={2}>Level 2 — verified</MenuItem>
                    <MenuItem value={3}>Level 3 — trusted</MenuItem>
                  </TextField>
                  <TextField
                    label="Rejection reason"
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    helperText="Required when rejecting"
                    multiline
                    minRows={2}
                    fullWidth
                  />
                </>
              )}
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelected(null)}>Close</Button>
          {canDecide && selected?.status === 'pending' && (
            <>
              <Button color="error" onClick={() => decide(false)} disabled={busy || !reason.trim()}>
                Reject
              </Button>
              <Button variant="contained" onClick={() => decide(true)} disabled={busy}>
                Approve
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Verifications;
