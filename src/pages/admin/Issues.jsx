import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { SupportAgent as SupportIcon } from '@mui/icons-material';
import PageTitle from '../../components/common/PageTitle';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { supportService } from '../../services/sbms';
import { ISSUE_STATUS_LABELS, formatDate } from '../../utils/constants';

const PRIORITY_COLORS = { normal: 'default', high: 'warning', urgent: 'error' };

const Issues = () => {
  const navigate = useNavigate();
  const [status, setStatus] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cursor, setCursor] = useState(null);

  const load = async (nextCursor = null, append = false) => {
    setLoading(true);
    setError('');
    try {
      const result = await supportService.issues({
        status: status || undefined,
        limit: 50,
        cursor: nextCursor || undefined,
      });
      const data = result?.items || [];
      setItems((prev) => (append ? [...prev, ...data] : data));
      setCursor(result?.next_cursor || null);
    } catch (err) {
      setError(err.message || 'Unable to load issues');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  return (
    <Box>
      <PageTitle
        title="Support issues"
        subtitle="Triage, assign and resolve issues across the platform."
        actions={
          <TextField
            select
            size="small"
            label="Status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            sx={{ minWidth: 190 }}
          >
            <MenuItem value="">All statuses</MenuItem>
            {Object.entries(ISSUE_STATUS_LABELS).map(([value, label]) => (
              <MenuItem key={value} value={value}>{label}</MenuItem>
            ))}
          </TextField>
        }
      />

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}

      {loading && items.length === 0 ? (
        <LoadingSpinner message="Loading issue queue…" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<SupportIcon sx={{ fontSize: 48 }} />}
          title="No issues here"
          description="Issues raised by clients and providers will appear in this queue."
        />
      ) : (
        <>
          <Stack spacing={1.5}>
            {items.map((issue) => (
              <Card key={issue.id}>
                <CardContent>
                  <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={2}>
                    <Box>
                      <Typography variant="subtitle1" fontWeight={600}>{issue.title}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {issue.type} · opened {formatDate(issue.created_at)}
                        {issue.due_at ? ` · due ${formatDate(issue.due_at)}` : ''}
                      </Typography>
                    </Box>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Chip size="small" label={ISSUE_STATUS_LABELS[issue.status] || issue.status} color={issue.status === 'escalated' ? 'error' : issue.status === 'resolved' ? 'success' : 'default'} />
                      <Chip size="small" variant="outlined" label={issue.priority || 'normal'} color={PRIORITY_COLORS[issue.priority] || 'default'} />
                      <Button size="small" variant="outlined" onClick={() => navigate(`/issues/${issue.id}`)}>Open</Button>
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
    </Box>
  );
};

export default Issues;
