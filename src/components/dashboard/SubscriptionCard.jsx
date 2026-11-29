import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Stack,
  Button,
  LinearProgress,
  Grid,
  Alert,
} from '@mui/material';
import { formatDistanceToNow, differenceInDays, isValid } from 'date-fns';
import { formatDate } from '../../utils/formatters';
import StorefrontIcon from '@mui/icons-material/Storefront';
import WarningIcon from '@mui/icons-material/Warning';

/**
 * SubscriptionCard
 * Displays pharmacy subscription information and status
 */
const SubscriptionCard = ({
  pharmacy,
  subscription,
  onRenew,
  onCancel,
  onManage,
  showActions = true,
  variant = 'outlined', // 'outlined' | 'elevated'
}) => {
  const isActive = subscription?.status === 'active';
  const isPendingPayment = subscription?.status === 'pending_payment';
  const isExpired = subscription?.status === 'expired';
  const isCancelled = subscription?.status === 'cancelled';

  const endDate = subscription?.subscription_end_date ? new Date(subscription.subscription_end_date) : null;
  const daysRemaining = endDate && isValid(endDate) ? differenceInDays(endDate, new Date()) : NaN;
  const isExpiring = !isNaN(daysRemaining) && daysRemaining <= 7 && daysRemaining > 0;
  const isOverdue = !isNaN(daysRemaining) && daysRemaining < 0;

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'pending_payment':
        return 'warning';
      case 'expired':
        return 'error';
      case 'cancelled':
        return 'default';
      default:
        return 'default';
    }
  };

  const progressValue = Math.min(
    (daysRemaining / 365) * 100,
    100
  );

  return (
    <Card variant={variant} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flexGrow: 1 }}>
        <Stack spacing={2}>
          {/* Header */}
          <Box sx={{ display: 'flex', alignItems: 'start', gap: 1 }}>
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <StorefrontIcon fontSize="small" color="primary" />
                {pharmacy?.pharmacy_name}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                {pharmacy?.pharmacy_slug}
              </Typography>
            </Box>
            <Chip
              label={subscription?.subscription_type}
              size="small"
              variant="filled"
              color={subscription?.subscription_type === 'yearly' ? 'primary' : 'default'}
            />
          </Box>

          {/* Status and Alerts */}
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
            <Chip
              label={subscription?.status}
              size="small"
              color={getStatusColor(subscription?.status)}
              variant="outlined"
            />
            {isExpiring && (
              <Chip
                icon={<WarningIcon />}
                label={`Expires in ${daysRemaining} days`}
                size="small"
                color="warning"
                variant="outlined"
              />
            )}
            {isOverdue && (
              <Chip
                icon={<WarningIcon />}
                label="Payment Overdue"
                size="small"
                color="error"
                variant="outlined"
              />
            )}
          </Box>

          {/* Alert for pending or expired */}
          {isPendingPayment && (
            <Alert severity="warning" sx={{ py: 1 }}>
              Payment pending - Please complete payment to keep your account active
            </Alert>
          )}
          {isExpired && (
            <Alert severity="error" sx={{ py: 1 }}>
              Subscription expired - Renew now to keep your pharmacy listed
            </Alert>
          )}

          {/* Details Grid */}
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography variant="caption" color="textSecondary">
                Subscription Amount
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {subscription?.amount} ETB
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="caption" color="textSecondary">
                Type
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {subscription?.subscription_type === 'monthly' ? 'Monthly' : 'Yearly'}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="caption" color="textSecondary">
                Active Since
              </Typography>
              <Typography variant="body2">
                {formatDate(subscription?.subscription_start_date)}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="caption" color="textSecondary">
                Expires On
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {formatDate(subscription?.subscription_end_date)}
              </Typography>
            </Grid>
            <Grid item xs={12}>
              <Typography variant="caption" color="textSecondary">
                Days Remaining
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 500,
                  color: isExpiring ? '#d32f2f' : isActive ? '#2e7d32' : 'inherit',
                }}
              >
                {!isNaN(daysRemaining) ? (daysRemaining > 0 ? `${daysRemaining} days` : 'Expired') : 'N/A'}
              </Typography>
            </Grid>
          </Grid>

          {/* Progress Bar */}
          {isActive && (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                <Typography variant="caption">Subscription Progress</Typography>
                <Typography variant="caption">
                  {progressValue.toFixed(0)}%
                </Typography>
              </Box>
              <LinearProgress variant="determinate" value={progressValue} />
            </Box>
          )}

          {/* Auto-renew */}
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {subscription?.auto_renew ? (
              <Chip
                label="Auto-Renew: ON"
                size="small"
                variant="outlined"
                color="success"
              />
            ) : (
              <Chip
                label="Auto-Renew: OFF"
                size="small"
                variant="outlined"
                color="default"
              />
            )}
            {subscription?.renewal_count > 0 && (
              <Chip
                label={`Renewed ${subscription?.renewal_count} time(s)`}
                size="small"
                variant="outlined"
              />
            )}
          </Box>
        </Stack>
      </CardContent>

      {/* Actions */}
      {showActions && (
        <Box sx={{ p: 2, pt: 0, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {isActive && onRenew && (
            <Button
              size="small"
              variant="outlined"
              color="primary"
              onClick={() => onRenew(subscription?.pharmacy_id)}
            >
              Renew Early
            </Button>
          )}
          {(isPendingPayment || isExpired) && onRenew && (
            <Button
              size="small"
              variant="contained"
              color="primary"
              onClick={() => onRenew(subscription?.pharmacy_id)}
            >
              Complete Payment
            </Button>
          )}
          {onManage && (
            <Button
              size="small"
              variant="outlined"
              color="info"
              onClick={() => onManage(subscription?.pharmacy_id)}
            >
              Manage
            </Button>
          )}
          {isActive && onCancel && (
            <Button
              size="small"
              variant="outlined"
              color="error"
              onClick={() => onCancel(subscription?.pharmacy_id)}
            >
              Cancel
            </Button>
          )}
        </Box>
      )}
    </Card>
  );
};

export default SubscriptionCard;
