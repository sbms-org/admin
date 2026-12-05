import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Download as DownloadIcon, Map as MapIcon } from '@mui/icons-material';
import { useSelector } from 'react-redux';
import PageTitle from '../../components/common/PageTitle';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { platformService } from '../../services/sbms';

const Reports = () => {
  const roles = useSelector((state) => state.auth.roles);
  const canExport = roles.includes('administrator');

  const [range, setRange] = useState('30');
  const [insights, setInsights] = useState(null);
  const [heatmap, setHeatmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    const to = new Date();
    const from = new Date();
    from.setDate(to.getDate() - Number(range));
    const params = {
      from: from.toISOString().slice(0, 10),
      to: to.toISOString().slice(0, 10),
    };
    Promise.all([
      platformService.insights(params),
      platformService.platformReport(params).catch(() => null),
    ])
      .then(([insightData, reportData]) => {
        setInsights(insightData);
        setHeatmap(reportData);
      })
      .catch((err) => setError(err.message || 'Unable to load reports'))
      .finally(() => setLoading(false));
  }, [range]);

  const requestExport = async (format) => {
    setError('');
    setNotice('');
    try {
      const job = await platformService.exportInsights({
        format,
        filters: { range_days: Number(range) },
      });
      setNotice(`Export queued (${job?.id?.slice(0, 8) || 'job'}). It becomes available once the job finishes.`);
    } catch (err) {
      setError(err.message || 'Unable to queue the export');
    }
  };

  if (loading) return <LoadingSpinner fullScreen message="Loading reports…" />;

  const totals = insights?.totals || {};

  return (
    <Box>
      <PageTitle
        title="Platform reports"
        subtitle={canExport
          ? 'Booking volume, completion and demand heat data.'
          : 'Aggregated platform totals. Raw exports are administrator-only.'}
        actions={
          <Stack direction="row" spacing={1}>
            <TextField select size="small" value={range} onChange={(event) => setRange(event.target.value)} sx={{ minWidth: 150 }}>
              <MenuItem value="7">Last 7 days</MenuItem>
              <MenuItem value="30">Last 30 days</MenuItem>
              <MenuItem value="90">Last 90 days</MenuItem>
            </TextField>
            {canExport && (
              <>
                <Button startIcon={<DownloadIcon />} onClick={() => requestExport('csv')}>CSV</Button>
                <Button startIcon={<DownloadIcon />} onClick={() => requestExport('pdf')}>PDF</Button>
              </>
            )}
          </Stack>
        }
      />

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice('')}>{notice}</Alert>}

      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[
          { label: 'Bookings', value: totals.bookings ?? 0 },
          { label: 'Completed', value: totals.completed ?? 0 },
          { label: 'Cancelled', value: totals.cancelled ?? 0 },
          { label: 'No shows', value: totals.no_shows ?? 0 },
        ].map((stat) => (
          <Grid item xs={6} md={3} key={stat.label}>
            <Card>
              <CardContent>
                <Typography variant="h4" fontWeight={700}>{stat.value}</Typography>
                <Typography variant="body2" color="text.secondary">{stat.label}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>Daily activity</Typography>
              {insights?.series?.length ? (
                <Stack divider={<Box sx={{ borderBottom: 1, borderColor: 'divider' }} />} spacing={1}>
                  {insights.series.map((row) => (
                    <Stack key={row.day} direction="row" justifyContent="space-between">
                      <Typography variant="body2">{row.day}</Typography>
                      <Typography variant="body2" color="text.secondary">{row.bookings} bookings</Typography>
                    </Stack>
                  ))}
                </Stack>
              ) : (
                <Typography variant="body2" color="text.secondary">No activity in this period.</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
                <MapIcon color="primary" />
                <Typography variant="h6">Demand cells</Typography>
              </Stack>
              {heatmap?.cells?.length ? (
                <Stack divider={<Box sx={{ borderBottom: 1, borderColor: 'divider' }} />} spacing={1}>
                  {heatmap.cells.slice(0, 30).map((cell, index) => (
                    <Stack key={`${cell.day}-${cell.lat}-${cell.lng}-${index}`} direction="row" justifyContent="space-between">
                      <Typography variant="body2">{cell.day}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {cell.lat === null ? 'No location' : `${cell.lat}, ${cell.lng}`} · {cell.bookings}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              ) : (
                <EmptyState title="No location data" description="Bookings with coordinates will appear here." />
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Reports;
