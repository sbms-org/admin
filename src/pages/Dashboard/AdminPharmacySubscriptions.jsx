import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
  Stack,
  TextField,
  MenuItem,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Select,
  FormControl,
  InputLabel,
  LinearProgress,
  Avatar,
} from '@mui/material';
import { format, differenceInDays } from 'date-fns';
import toast from 'react-hot-toast';
import SubscriptionCard from '../../components/dashboard/SubscriptionCard';
import {
  fetchPharmacySubscriptions,
  setFilters,
  clearError,
} from '../../store/pharmacySubscriptionSlice';
import WarningIcon from '@mui/icons-material/Warning';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import StorefrontIcon from '@mui/icons-material/Storefront';

/**
 * AdminPharmacySubscriptions
 * Admin page to manage all pharmacy subscriptions, payments, and renewals
 */
const AdminPharmacySubscriptions = () => {
  const dispatch = useDispatch();
  const {
    subscriptions,
    loading,
    error,
    filters,
    success,
  } = useSelector((state) => state.pharmacySubscription);
  const [openDetail, setOpenDetail] = useState(false);
  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [statisticsOpen, setStatisticsOpen] = useState(false);

  // Fetch data on component mount
  useEffect(() => {
    dispatch(fetchPharmacySubscriptions(filters));
  }, [dispatch, filters]);

  // Show success/error toasts
  useEffect(() => {
    if (success) {
      toast.success('Operation completed successfully!');
    }
  }, [success]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  // Handle filter changes
  const handleFilterChange = (field, value) => {
    dispatch(setFilters({ ...filters, [field]: value, page: 1 }));
  };

  // Get subscription statistics
  const getStatistics = () => {
    const active = subscriptions.filter((s) => s.status === 'active').length;
    const pending = subscriptions.filter((s) => s.status === 'pending_payment').length;
    const expired = subscriptions.filter((s) => s.status === 'expired').length;
    const monthly = subscriptions.filter((s) => s.subscription_type === 'monthly').length;
    const yearly = subscriptions.filter((s) => s.subscription_type === 'yearly').length;
    const totalRevenue = subscriptions.reduce((sum, s) => sum + (s.amount || 0), 0);
    const expiringCount = subscriptions.filter((s) => {
      const daysRemaining = differenceInDays(
        new Date(s.subscription_end_date),
        new Date()
      );
      return daysRemaining <= 7 && daysRemaining > 0;
    }).length;

    return { active, pending, expired, monthly, yearly, totalRevenue, expiringCount };
  };

  const stats = getStatistics();

  // Handle view details
  const handleViewDetails = (subscription) => {
    setSelectedSubscription(subscription);
    setOpenDetail(true);
  };

  const expiringSubscriptions = subscriptions.filter((s) => {
    const daysRemaining = differenceInDays(
      new Date(s.subscription_end_date),
      new Date()
    );
    return daysRemaining <= 7 && daysRemaining > 0;
  });

  const expiredSubscriptions = subscriptions.filter(
    (s) => s.status === 'expired'
  );

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>
          Pharmacy Subscriptions Management
        </Typography>
        <Typography variant="body2" color="textSecondary">
          Manage pharmacy account subscriptions, monitor payments, and track renewals
        </Typography>
      </Box>

      {/* Alerts */}
      {expiringSubscriptions.length > 0 && (
        <Alert
          severity="warning"
          icon={<WarningIcon />}
          sx={{ mb: 2 }}
        >
          {expiringSubscriptions.length} subscription(s) expiring within 7 days!
        </Alert>
      )}

      {expiredSubscriptions.length > 0 && (
        <Alert
          severity="error"
          icon={<WarningIcon />}
          sx={{ mb: 2 }}
        >
          {expiredSubscriptions.length} subscription(s) have expired
        </Alert>
      )}

      {/* Summary Stats */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={2.4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom variant="caption">
                Total Active
              </Typography>
              <Typography variant="h5" sx={{ color: '#2e7d32' }}>
                {stats.active}
              </Typography>
              <Typography variant="caption" color="textSecondary">
                Subscriptions
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom variant="caption">
                Pending Payment
              </Typography>
              <Typography variant="h5" sx={{ color: '#f57c00' }}>
                {stats.pending}
              </Typography>
              <Typography variant="caption" color="textSecondary">
                Subscriptions
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom variant="caption">
                Expiring Soon
              </Typography>
              <Typography variant="h5" sx={{ color: '#d32f2f' }}>
                {stats.expiringCount}
              </Typography>
              <Typography variant="caption" color="textSecondary">
                Next 7 days
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom variant="caption">
                Monthly Plans
              </Typography>
              <Typography variant="h5">
                {stats.monthly}
              </Typography>
              <Typography variant="caption" color="textSecondary">
                Active
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom variant="caption">
                Total Revenue
              </Typography>
              <Typography variant="h5" sx={{ color: '#1976d2' }}>
                {stats.totalRevenue.toFixed(0)}
              </Typography>
              <Typography variant="caption" color="textSecondary">
                ETB
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Card sx={{ mb: 3, p: 2 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Status</InputLabel>
              <Select
                label="Status"
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="pending_payment">Pending Payment</MenuItem>
                <MenuItem value="expired">Expired</MenuItem>
                <MenuItem value="cancelled">Cancelled</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Subscription Type</InputLabel>
              <Select
                label="Subscription Type"
                value={filters.type}
                onChange={(e) => handleFilterChange('type', e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="monthly">Monthly</MenuItem>
                <MenuItem value="yearly">Yearly</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Sort By</InputLabel>
              <Select
                label="Sort By"
                value={filters.sort}
                onChange={(e) => handleFilterChange('sort', e.target.value)}
              >
                <MenuItem value="created_at">Latest</MenuItem>
                <MenuItem value="subscription_end_date">Expiry Date</MenuItem>
                <MenuItem value="amount">Amount</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              size="small"
              label="Search Pharmacy"
              placeholder="Search..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
            />
          </Grid>
        </Grid>
      </Card>

      {/* Subscriptions Table */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
              <TableRow>
                <TableCell>Pharmacy</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Start Date</TableCell>
                <TableCell>End Date</TableCell>
                <TableCell>Days Left</TableCell>
                <TableCell>Auto-Renew</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {subscriptions.length > 0 ? (
                subscriptions.map((subscription) => {
                  const daysRemaining = differenceInDays(
                    new Date(subscription.subscription_end_date),
                    new Date()
                  );
                  const isExpiring = daysRemaining <= 7 && daysRemaining > 0;

                  return (
                    <TableRow key={subscription.id}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {subscription.pharmacy?.pharmacy_logo ? (
                            <Avatar
                              src={subscription.pharmacy.pharmacy_logo}
                              sx={{ width: 32, height: 32 }}
                            />
                          ) : (
                            <Avatar sx={{ width: 32, height: 32 }}>
                              <StorefrontIcon fontSize="small" />
                            </Avatar>
                          )}
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {subscription.pharmacy?.pharmacy_name}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={
                            subscription.subscription_type === 'monthly'
                              ? 'Monthly'
                              : 'Yearly'
                          }
                          size="small"
                          variant="outlined"
                          color={
                            subscription.subscription_type === 'yearly'
                              ? 'primary'
                              : 'default'
                          }
                        />
                      </TableCell>
                      <TableCell>{subscription.amount} ETB</TableCell>
                      <TableCell>
                        <Chip
                          label={subscription.status}
                          size="small"
                          color={
                            subscription.status === 'active'
                              ? 'success'
                              : subscription.status === 'pending_payment'
                              ? 'warning'
                              : 'error'
                          }
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        {format(
                          new Date(subscription.subscription_start_date),
                          'MMM dd, yyyy'
                        )}
                      </TableCell>
                      <TableCell>
                        {format(
                          new Date(subscription.subscription_end_date),
                          'MMM dd, yyyy'
                        )}
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 500,
                            color: isExpiring
                              ? '#d32f2f'
                              : daysRemaining <= 0
                              ? '#9e9e9e'
                              : 'inherit',
                          }}
                        >
                          {daysRemaining > 0
                            ? `${daysRemaining}d`
                            : 'Expired'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {subscription.auto_renew ? (
                          <Chip label="ON" size="small" color="success" />
                        ) : (
                          <Chip label="OFF" size="small" />
                        )}
                      </TableCell>
                      <TableCell>
                        <Button
                          size="small"
                          onClick={() => handleViewDetails(subscription)}
                        >
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 3 }}>
                    <Typography color="textSecondary">
                      No subscriptions found
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Detail Dialog */}
      <Dialog open={openDetail} onClose={() => setOpenDetail(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Subscription Details</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          {selectedSubscription && (
            <Stack spacing={2}>
              <Box>
                <Typography variant="caption" color="textSecondary">
                  Pharmacy
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {selectedSubscription.pharmacy?.pharmacy_name}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="textSecondary">
                  Subscription Type
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {selectedSubscription.subscription_type === 'monthly'
                    ? 'Monthly'
                    : 'Yearly'}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="textSecondary">
                  Amount
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {selectedSubscription.amount} ETB
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="textSecondary">
                  Status
                </Typography>
                <Chip
                  label={selectedSubscription.status}
                  size="small"
                  color={
                    selectedSubscription.status === 'active'
                      ? 'success'
                      : selectedSubscription.status === 'pending_payment'
                      ? 'warning'
                      : 'error'
                  }
                  sx={{ mt: 0.5 }}
                />
              </Box>
              <Box>
                <Typography variant="caption" color="textSecondary">
                  Period
                </Typography>
                <Typography variant="body2">
                  {format(
                    new Date(selectedSubscription.subscription_start_date),
                    'MMM dd, yyyy'
                  )}{' '}
                  -{' '}
                  {format(
                    new Date(selectedSubscription.subscription_end_date),
                    'MMM dd, yyyy'
                  )}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="textSecondary">
                  Auto-Renew
                </Typography>
                <Chip
                  label={selectedSubscription.auto_renew ? 'Enabled' : 'Disabled'}
                  size="small"
                  variant="outlined"
                  color={selectedSubscription.auto_renew ? 'success' : 'default'}
                  sx={{ mt: 0.5 }}
                />
              </Box>
              {selectedSubscription.renewal_count > 0 && (
                <Box>
                  <Typography variant="caption" color="textSecondary">
                    Renewals
                  </Typography>
                  <Typography variant="body2">
                    Renewed {selectedSubscription.renewal_count} time(s)
                  </Typography>
                </Box>
              )}
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDetail(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AdminPharmacySubscriptions;
