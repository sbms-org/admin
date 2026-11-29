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
} from '@mui/material';
import { formatDistanceToNow, differenceInDays } from 'date-fns';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';

/**
 * FeatureProductCard
 * Displays featured product information with status and actions
 */
const FeatureProductCard = ({
  product,
  featuredPayment,
  onRemove,
  onExtend,
  onViewAnalytics,
  showActions = true,
  isExpiring = false,
}) => {
  const isActive = featuredPayment?.status === 'active';
  const isExpired = featuredPayment?.status === 'expired';
  const daysRemaining = differenceInDays(
    new Date(featuredPayment?.end_date),
    new Date()
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'pending':
        return 'warning';
      case 'expired':
        return 'error';
      case 'cancelled':
        return 'default';
      default:
        return 'default';
    }
  };

  const progressValue =
    (daysRemaining / (featuredPayment?.duration_days || 1)) * 100;

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flexGrow: 1 }}>
        <Stack spacing={2}>
          {/* Header */}
          <Box sx={{ display: 'flex', alignItems: 'start', gap: 1 }}>
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <EmojiEventsIcon fontSize="small" sx={{ color: '#FFD700' }} />
                {product?.name}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                {product?.pharmacy?.store_name}
              </Typography>
            </Box>
            <Chip
              label={featuredPayment?.status}
              size="small"
              color={getStatusColor(featuredPayment?.status)}
              variant="outlined"
            />
          </Box>

          {/* Details Grid */}
          <Grid container spacing={1}>
            <Grid item xs={6}>
              <Typography variant="caption" color="textSecondary">
                Duration
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {featuredPayment?.duration_days} days
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="caption" color="textSecondary">
                Amount Paid
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {featuredPayment?.amount} ETB
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="caption" color="textSecondary">
                Started
              </Typography>
              <Typography variant="body2">
                {formatDistanceToNow(new Date(featuredPayment?.start_date), {
                  addSuffix: true,
                })}
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="caption" color="textSecondary">
                Days Remaining
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 500,
                  color: isExpiring ? '#d32f2f' : 'inherit',
                }}
              >
                {daysRemaining} days
              </Typography>
            </Grid>
          </Grid>

          {/* Progress Bar */}
          {isActive && (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                <Typography variant="caption">Featured Duration Progress</Typography>
                <Typography variant="caption">{Math.round(progressValue)}%</Typography>
              </Box>
              <LinearProgress variant="determinate" value={Math.min(progressValue, 100)} />
            </Box>
          )}

          {/* Auto-renew */}
          {featuredPayment?.auto_renew && (
            <Chip
              label="Auto-renew Enabled"
              size="small"
              variant="outlined"
              color="primary"
            />
          )}
        </Stack>
      </CardContent>

      {/* Actions */}
      {showActions && (
        <Box sx={{ p: 2, pt: 0, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {isActive && onExtend && (
            <Button
              size="small"
              variant="outlined"
              color="primary"
              onClick={() => onExtend(featuredPayment?.id)}
            >
              Extend
            </Button>
          )}
          {onViewAnalytics && (
            <Button
              size="small"
              variant="outlined"
              color="info"
              onClick={() => onViewAnalytics(featuredPayment?.id)}
            >
              Analytics
            </Button>
          )}
          {showActions && onRemove && (
            <Button
              size="small"
              variant="outlined"
              color="error"
              onClick={() => onRemove(featuredPayment?.id)}
            >
              Remove
            </Button>
          )}
        </Box>
      )}
    </Card>
  );
};

export default FeatureProductCard;
