import PropTypes from 'prop-types';
import {
  Card,
  CardHeader,
  CardContent,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Typography,
  Box,
  Chip,
  Divider
} from '@mui/material';
import {
  PersonAdd,
  ShoppingCart,
  Store,
  Inventory,
  CheckCircle,
  Payment,
  Cancel,
  TrendingUp,
  Block
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';

/**
 * Get icon component based on activity type
 */
const getActivityIcon = (type) => {
  const iconMap = {
    user_registered: PersonAdd,
    order_placed: ShoppingCart,
    order_completed: CheckCircle,
    order_cancelled: Cancel,
    seller_approved: Store,
    seller_rejected: Block,
    product_added: Inventory,
    product_approved: CheckCircle,
    payment_completed: Payment,
    revenue_milestone: TrendingUp
  };

  const IconComponent = iconMap[type] || Inventory;
  return IconComponent;
};

/**
 * Get color based on activity status
 */
const getStatusColor = (status) => {
  const colorMap = {
    success: 'success',
    completed: 'success',
    pending: 'warning',
    failed: 'error',
    cancelled: 'error'
  };

  return colorMap[status] || 'default';
};

/**
 * Get background color for avatar based on activity type
 */
const getAvatarColor = (type) => {
  const colorMap = {
    user_registered: 'primary.main',
    order_placed: 'info.main',
    order_completed: 'success.main',
    order_cancelled: 'error.main',
    seller_approved: 'success.main',
    seller_rejected: 'error.main',
    product_added: 'secondary.main',
    product_approved: 'success.main',
    payment_completed: 'success.main',
    revenue_milestone: 'warning.main'
  };

  return colorMap[type] || 'grey.500';
};

/**
 * RecentActivity Component
 * Displays a list of recent activities in the dashboard
 */
const RecentActivity = ({ activities = [], loading = false, maxItems = 10 }) => {
  // Limit activities to maxItems
  const displayedActivities = activities.slice(0, maxItems);

  if (loading) {
    return (
      <Card>
        <CardHeader title="Recent Activity" />
        <CardContent>
          <Typography variant="body2" color="text.secondary" align="center">
            Loading activities...
          </Typography>
        </CardContent>
      </Card>
    );
  }

  if (!displayedActivities.length) {
    return (
      <Card>
        <CardHeader title="Recent Activity" />
        <CardContent>
          <Typography variant="body2" color="text.secondary" align="center">
            No recent activities
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader 
        title="Recent Activity"
        subheader={`Last ${displayedActivities.length} activities`}
      />
      <CardContent sx={{ pt: 0 }}>
        <List sx={{ py: 0 }}>
          {displayedActivities.map((activity, index) => {
            const IconComponent = getActivityIcon(activity.type);
            const statusColor = getStatusColor(activity.status);
            const avatarColor = getAvatarColor(activity.type);
            
            // Format timestamp to relative time
            const timeAgo = activity.timestamp 
              ? formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })
              : 'Unknown time';

            return (
              <Box key={activity.id}>
                <ListItem
                  alignItems="flex-start"
                  sx={{
                    px: 0,
                    py: 1.5,
                    '&:hover': {
                      bgcolor: 'action.hover',
                      borderRadius: 1,
                      px: 1
                    }
                  }}
                >
                  <ListItemAvatar>
                    <Avatar
                      sx={{
                        bgcolor: avatarColor,
                        width: 40,
                        height: 40
                      }}
                    >
                      <IconComponent fontSize="small" />
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <Typography variant="body2" fontWeight={600}>
                          {activity.title}
                        </Typography>
                        <Chip
                          label={activity.status}
                          size="small"
                          color={statusColor}
                          sx={{ 
                            height: 20,
                            fontSize: '0.7rem',
                            textTransform: 'capitalize'
                          }}
                        />
                      </Box>
                    }
                    secondary={
                      <>
                        <Typography
                          component="span"
                          variant="body2"
                          color="text.primary"
                          sx={{ display: 'block', mb: 0.5 }}
                        >
                          {activity.description}
                        </Typography>
                        <Typography
                          component="span"
                          variant="caption"
                          color="text.secondary"
                        >
                          {timeAgo}
                        </Typography>
                      </>
                    }
                  />
                </ListItem>
                {index < displayedActivities.length - 1 && (
                  <Divider variant="inset" component="li" />
                )}
              </Box>
            );
          })}
        </List>
      </CardContent>
    </Card>
  );
};

RecentActivity.propTypes = {
  activities: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      type: PropTypes.string.isRequired,
      title: PropTypes.string.isRequired,
      description: PropTypes.string.isRequired,
      timestamp: PropTypes.string.isRequired,
      status: PropTypes.string.isRequired
    })
  ),
  loading: PropTypes.bool,
  maxItems: PropTypes.number
};

export default RecentActivity;
