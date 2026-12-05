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
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon, GppMaybe as TrustIcon } from '@mui/icons-material';
import PageTitle from '../../components/common/PageTitle';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { trustService } from '../../services/sbms';
import { formatDate } from '../../utils/constants';

const REPORT_STATUSES = ['new', 'in_review', 'resolved', 'dismissed'];
const REPORT_COLORS = { new: 'warning', in_review: 'info', resolved: 'success', dismissed: 'default' };

const Trust = () => {
  const [tab, setTab] = useState(0);
  const [reports, setReports] = useState([]);
  const [riskFlags, setRiskFlags] = useState([]);
  const [blacklist, setBlacklist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState('in_review');
  const [outcome, setOutcome] = useState('');
  const [blacklistOpen, setBlacklistOpen] = useState(false);
  const [blacklistForm, setBlacklistForm] = useState({ identifier: '', type: 'phone', reason: '', expires_at: '' });
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [reportRows, flagRows, blacklistRows] = await Promise.all([
        trustService.reports().catch(() => []),
        trustService.riskFlags().catch(() => []),
        trustService.blacklist().catch(() => []),
      ]);
      setReports(reportRows || []);
      setRiskFlags(flagRows || []);
      setBlacklist(blacklistRows || []);
    } catch (err) {
      setError(err.message || 'Unable to load trust and safety data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openReport = (report) => {
    setSelected(report);
    setStatus(report.status || 'in_review');
    setOutcome(report.outcome || '');
  };

  const saveReport = async () => {
    if (!selected) return;
    setBusy(true);
    setError('');
    try {
      await trustService.updateReport(selected.id, { status, outcome: outcome || undefined });
      setSelected(null);
      setNotice('Report updated.');
      await load();
    } catch (err) {
      setError(err.message || 'Unable to update the report');
    } finally {
      setBusy(false);
    }
  };

  const reviewFlag = async (flag, action) => {
    const note = action === 'dismiss' ? '' : (window.prompt('Review note (optional)') || '');
    setBusy(true);
    setError('');
    try {
      await trustService.reviewRiskFlag(flag.id, { action, note: note || undefined });
      setNotice('Risk flag reviewed.');
      await load();
    } catch (err) {
      setError(err.message || 'Unable to review the risk flag');
    } finally {
      setBusy(false);
    }
  };

  const addBlacklist = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await trustService.addBlacklist({
        identifier: blacklistForm.identifier,
        type: blacklistForm.type,
        reason: blacklistForm.reason || undefined,
        expires_at: blacklistForm.expires_at || undefined,
      });
      setBlacklistOpen(false);
      setBlacklistForm({ identifier: '', type: 'phone', reason: '', expires_at: '' });
      setNotice('Blacklist entry added.');
      await load();
    } catch (err) {
      setError(err.message || 'Unable to add the blacklist entry');
    } finally {
      setBusy(false);
    }
  };

  const removeBlacklist = async (entry) => {
    if (!window.confirm('Remove this blacklist entry?')) return;
    setBusy(true);
    try {
      await trustService.removeBlacklist(entry.id);
      setNotice('Blacklist entry removed.');
      await load();
    } catch (err) {
      setError(err.message || 'Unable to remove the blacklist entry');
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen message="Loading trust and safety…" />;

  return (
    <Box>
      <PageTitle
        title="Trust and safety"
        subtitle="Incident reports, risk flags and the hashed blacklist."
      />

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice('')}>{notice}</Alert>}

      <Tabs value={tab} onChange={(_, value) => setTab(value)} sx={{ mb: 2 }}>
        <Tab label={`Reports (${reports.length})`} />
        <Tab label={`Risk flags (${riskFlags.length})`} />
        <Tab label={`Blacklist (${blacklist.length})`} />
      </Tabs>

      {tab === 0 && (
        reports.length === 0 ? (
          <EmptyState icon={<TrustIcon sx={{ fontSize: 48 }} />} title="No reports" description="Incident reports appear here for triage." />
        ) : (
          <Stack spacing={1.5}>
            {reports.map((report) => (
              <Card key={report.id}>
                <CardContent>
                  <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={2}>
                    <Box>
                      <Typography variant="subtitle1" fontWeight={600}>{report.reason}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {report.subject_type || report.target_type} · {report.subject_id || report.target_id} · reported {formatDate(report.created_at)}
                      </Typography>
                      {report.details && <Typography variant="body2" sx={{ mt: 0.5 }}>{report.details}</Typography>}
                      {report.outcome && <Typography variant="caption" color="text.secondary">Outcome: {report.outcome}</Typography>}
                    </Box>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Chip size="small" label={report.status} color={REPORT_COLORS[report.status] || 'default'} />
                      <Button size="small" variant="outlined" onClick={() => openReport(report)}>Review</Button>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Stack>
        )
      )}

      {tab === 1 && (
        riskFlags.length === 0 ? (
          <EmptyState title="No open risk flags" description="Risk scoring flags appear here for review." />
        ) : (
          <Stack spacing={1.5}>
            {riskFlags.map((flag) => (
              <Card key={flag.id}>
                <CardContent>
                  <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={2}>
                    <Box>
                      <Typography variant="subtitle1" fontWeight={600}>{flag.full_name || flag.user_id}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {flag.type || flag.flag_type} · score {flag.score ?? '—'} · flagged {formatDate(flag.flagged_at)}
                      </Typography>
                      {flag.details && <Typography variant="body2" sx={{ mt: 0.5 }}>{flag.details}</Typography>}
                    </Box>
                    <Stack direction="row" spacing={1}>
                      <Button size="small" onClick={() => reviewFlag(flag, 'dismiss')} disabled={busy}>Dismiss</Button>
                      <Button size="small" variant="contained" onClick={() => reviewFlag(flag, 'action')} disabled={busy}>Take action</Button>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Stack>
        )
      )}

      {tab === 2 && (
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setBlacklistOpen(true)}>Add entry</Button>
          </Box>
          {blacklist.length === 0 ? (
            <EmptyState title="Blacklist is empty" description="Identifiers are hashed before storage." />
          ) : (
            <Stack spacing={1.5}>
              {blacklist.map((entry) => (
                <Card key={entry.id}>
                  <CardContent>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
                      <Box>
                        <Typography variant="body2" fontWeight={600}>{entry.identifier}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {entry.type} · added {formatDate(entry.added_at)}
                          {entry.expires_at ? ` · expires ${formatDate(entry.expires_at)}` : ''}
                        </Typography>
                        {entry.reason && <Typography variant="body2">{entry.reason}</Typography>}
                      </Box>
                      <Button color="error" size="small" startIcon={<DeleteIcon />} onClick={() => removeBlacklist(entry)}>
                        Remove
                      </Button>
                    </Stack>
                  </CardContent>
                </Card>
              ))}
            </Stack>
          )}
        </Box>
      )}

      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} fullWidth maxWidth="sm">
        <DialogTitle>Review report</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Typography variant="body2">{selected?.reason}</Typography>
            {selected?.details && <Typography variant="body2" color="text.secondary">{selected.details}</Typography>}
            <TextField select label="Status" value={status} onChange={(event) => setStatus(event.target.value)} fullWidth>
              {REPORT_STATUSES.map((value) => <MenuItem key={value} value={value}>{value}</MenuItem>)}
            </TextField>
            <TextField label="Outcome / action taken" value={outcome} onChange={(event) => setOutcome(event.target.value)} multiline minRows={3} fullWidth />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelected(null)}>Cancel</Button>
          <Button variant="contained" onClick={saveReport} disabled={busy}>Save</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={blacklistOpen} onClose={() => setBlacklistOpen(false)} fullWidth maxWidth="sm">
        <Box component="form" onSubmit={addBlacklist}>
          <DialogTitle>Add blacklist entry</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <TextField label="Identifier" value={blacklistForm.identifier} onChange={(event) => setBlacklistForm((prev) => ({ ...prev, identifier: event.target.value }))} required fullWidth helperText="Stored as a hash; cannot be recovered later." />
              <TextField select label="Type" value={blacklistForm.type} onChange={(event) => setBlacklistForm((prev) => ({ ...prev, type: event.target.value }))} fullWidth>
                <MenuItem value="phone">Phone</MenuItem>
                <MenuItem value="email">Email</MenuItem>
                <MenuItem value="device">Device</MenuItem>
                <MenuItem value="bank_account">Bank account</MenuItem>
              </TextField>
              <TextField label="Reason" value={blacklistForm.reason} onChange={(event) => setBlacklistForm((prev) => ({ ...prev, reason: event.target.value }))} fullWidth />
              <TextField label="Expires at" type="datetime-local" value={blacklistForm.expires_at} onChange={(event) => setBlacklistForm((prev) => ({ ...prev, expires_at: event.target.value }))} InputLabelProps={{ shrink: true }} fullWidth />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setBlacklistOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={busy}>Add entry</Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
};

export default Trust;
