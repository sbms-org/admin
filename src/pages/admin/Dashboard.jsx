import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  Stack,
  Typography,
} from '@mui/material';
import {
  ArrowForward as ArrowIcon,
  NotificationsActive as IssuesIcon,
  VerifiedUser as VerificationIcon,
  People as PeopleIcon,
  EventAvailable as BookingsIcon,
  History as ActivityIcon,
} from '@mui/icons-material';
import PageTitle from '../../components/common/PageTitle';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { platformService, supportService } from '../../services/sbms';
import { formatDate } from '../../utils/constants';

const StatCard = ({ label, value, hint }) => (
  <Card>
    <CardContent>
      <Typography variant="h4" fontWeight={700}>{value}</Typography>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      {hint && <Typography variant="caption" color="text.secondary">{hint}</Typography>}
    </CardContent>
  </Card>
);

const Dashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [insights, setInsights] = useState(null);
  const [pendingVerifications, setPendingVerifications] = useState(0);
  const [newIssues, setNewIssues] = useState(0);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      platformService.dashboard(),
      platformService.insights().catch(() => null),
      platformService.verifications({ status: 'pending' }).catch(() => []),
      supportService.issues({ status: 'new', limit: 1 }).catch(() => ({ items: [] })),
      platformService.activity({ limit: 8 }).catch(() => []),
    ])
      .then(([summary, insightData, verifications, issues, events]) => {
        if (!active) return;
        setDashboard(summary);
        setInsights(insightData);
        setPendingVerifications((verifications || []).length);
        setNewIssues(issues?.meta?.total_count ?? (issues?.items || []).length);
        setActivity(events || []);
      })
      .catch((err) => active && setError(err.message || 'Unable to load the overview'))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  if (loading) return <LoadingSpinner fullScreen message="Loading administration overview…" />;

  const users = dashboard?.users || {};
  const bookings = dashboard?.bookings || {};

  return (
    <Box>
      <PageTitle
        title="Administration overview"
        subtitle="Queue health, platform activity and the work that needs attention."
      />

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard label="Users" value={users.total ?? 0} hint={`${users.active ?? 0} active`} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard label="Bookings" value={bookings.total ?? 0} hint={`${bookings.open ?? 0} open`} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard label="Completed bookings" value={bookings.completed ?? 0} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard label="Open issues" value={dashboard?.open_issues ?? newIssues} hint="Revision-2 issue states" />
        </Grid>
      </Grid>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
                <VerificationIcon color="primary" />
                <Typography variant="h6">Verification queue</Typography>
              </Stack>
              <Typography variant="h3" fontWeight={700}>{pendingVerifications}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Requests awaiting an administrator decision.
              </Typography>
              <Button component={RouterLink} to="/verifications" endIcon={<ArrowIcon />}>
                Review queue
              </Button>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
                <IssuesIcon color="warning" />
                <Typography variant="h6">New issues</Typography>
              </Stack>
              <Typography variant="h3" fontWeight={700}>{newIssues}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Support issues in the `new` state.
              </Typography>
              <Button component={RouterLink} to="/issues" endIcon={<ArrowIcon />}>
                Open inbox
              </Button>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
                <PeopleIcon color="info" />
                <Typography variant="h6">Account tools</Typography>
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Suspend abusive accounts, review reports and maintain the blacklist.
              </Typography>
              <Button component={RouterLink} to="/trust" endIcon={<ArrowIcon />}>
                Trust and safety
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={2}>
        <Grid item xs={12} md={7}>
          <Card>
            <CardContent>
              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
                <BookingsIcon color="primary" />
                <Typography variant="h6">Bookings by day</Typography>
              </Stack>
              {insights?.series?.length ? (
                <Stack divider={<Box sx={{ borderBottom: 1, borderColor: 'divider' }} />} spacing={1}>
                  {insights.series.slice(-10).map((row) => (
                    <Stack key={row.day} direction="row" justifyContent="space-between">
                      <Typography variant="body2">{row.day}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {row.bookings} bookings
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No booking activity in the reporting window.
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={5}>
          <Card>
            <CardContent>
              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
                <ActivityIcon color="primary" />
                <Typography variant="h6">Recent activity</Typography>
              </Stack>
              {activity.length === 0 ? (
                <Typography variant="body2" color="text.secondary">No activity recorded yet.</Typography>
              ) : (
                <Stack spacing={1.5}>
                  {activity.map((event) => (
                    <Box key={event.id}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Chip size="small" label={event.type} />
                        <Typography variant="caption" color="text.secondary">{formatDate(event.occurred_at)}</Typography>
                      </Stack>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        {event.entity_type ? `${event.entity_type} ${event.entity_id || ''}` : 'Platform event'}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              )}
              <Button component={RouterLink} to="/activity" size="small" sx={{ mt: 2 }}>
                View activity log
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
