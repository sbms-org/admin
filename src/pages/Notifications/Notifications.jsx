import { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Paper,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  IconButton,
  Button,
  Divider,
  Tabs,
  Tab,
  Chip,
  CircularProgress,
  Tooltip,
  alpha,
  useTheme,
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  DeleteOutline as DeleteIcon,
  Check as CheckIcon,
  DoneAll as DoneAllIcon,
  Inventory as ProductIcon,
  People as PeopleIcon,
  ShoppingCart as OrderIcon,
  Campaign as PromotionIcon,
  Payment as PaymentIcon,
  Info as InfoIcon,
  Store as StoreIcon,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import PageTitle from '../../components/common/PageTitle';
import {
  fetchNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearAllNotifications,
  addRealtimeNotification,
} from '../../store/notificationSlice';
import { notificationService } from '../../services/notifications';

const TYPE_ICONS = {
  admin: <StoreIcon color="primary" />,
  product: <ProductIcon color="info" />,
  order: <OrderIcon color="success" />,
  seller: <PeopleIcon color="warning" />,
  promotion: <PromotionIcon color="secondary" />,
  payment: <PaymentIcon color="success" />,
  system: <InfoIcon color="default" />,
};

const Notifications = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const theme = useTheme();
  const { items, loading } = useSelector((state) => state.notifications);
  const user = useSelector((state) => state.auth.user);
  const [tab, setTab] = useState(0);

  const filteredItems = tab === 0
    ? items
    : items.filter((n) => !n.is_read);

  useEffect(() => {
    dispatch(fetchNotifications({ limit: 100 }));
    const unsub = notificationService.subscribeToNotifications(user?.id, (newNotif) => {
      dispatch(addRealtimeNotification(newNotif));
    });
    return () => { if (unsub) unsub(); };
  }, [dispatch, user?.id]);

  const handleMarkAsRead = async (id) => {
    await dispatch(markAsRead(id));
  };

  const handleMarkAllAsRead = () => {
    dispatch(markAllAsRead());
  };

  const handleDelete = async (id) => {
    await dispatch(deleteNotification(id));
  };

  const handleClearAll = () => {
    dispatch(clearAllNotifications());
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.is_read) {
      await dispatch(markAsRead(notification.id));
    }
    if (notification.data?.path) {
      navigate(notification.data.path);
    }
  };

  const unreadCount = items.filter((n) => !n.is_read).length;

  return (
    <Box>
      <PageTitle title="Notifications" subtitle="Stay updated with platform activity" />

      <Paper sx={{ borderRadius: 2 }}>
        <Box sx={{ px: 3, py: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
          <Tabs value={tab} onChange={(_, v) => setTab(v)}>
            <Tab label={`All (${items.length})`} />
            <Tab label={`Unread (${unreadCount})`} />
          </Tabs>
          <Box sx={{ display: 'flex', gap: 1 }}>
            {unreadCount > 0 && (
              <Button size="small" startIcon={<DoneAllIcon />} onClick={handleMarkAllAsRead}>
                Mark all as read
              </Button>
            )}
            {items.length > 0 && (
              <Button size="small" color="error" startIcon={<DeleteIcon />} onClick={handleClearAll}>
                Clear All
              </Button>
            )}
          </Box>
        </Box>
        <Divider />

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : filteredItems.length === 0 ? (
          <Box sx={{ py: 8, textAlign: 'center' }}>
            <NotificationsIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
            <Typography variant="h6" color="text.secondary">
              {tab === 0 ? 'No notifications yet' : 'No unread notifications'}
            </Typography>
            <Typography variant="body2" color="text.disabled">
              {tab === 0 ? 'Notifications will appear here when something happens' : 'You\'re all caught up!'}
            </Typography>
          </Box>
        ) : (
          <List disablePadding>
            {filteredItems.map((notification, idx) => (
              <Box key={notification.id}>
                {idx > 0 && <Divider component="li" />}
                <ListItem
                  disablePadding
                  secondaryAction={
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      {!notification.is_read && (
                        <Tooltip title="Mark as read">
                          <IconButton edge="end" size="small" onClick={() => handleMarkAsRead(notification.id)}>
                            <CheckIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                      <Tooltip title="Delete">
                        <IconButton edge="end" size="small" onClick={() => handleDelete(notification.id)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  }
                  sx={{
                    bgcolor: notification.is_read ? 'transparent' : alpha(theme.palette.primary.main, 0.04),
                  }}
                >
                  <ListItemButton onClick={() => handleNotificationClick(notification)}>
                    <ListItemIcon sx={{ minWidth: 44 }}>
                      {TYPE_ICONS[notification.type] || <InfoIcon />}
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="body1" fontWeight={notification.is_read ? 400 : 600}>
                            {notification.title}
                          </Typography>
                          {!notification.is_read && (
                            <Chip label="New" size="small" color="primary" sx={{ height: 20, fontSize: '0.65rem' }} />
                          )}
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                            {notification.message}
                          </Typography>
                          <Typography variant="caption" color="text.disabled" sx={{ mt: 0.5, display: 'block' }}>
                            {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                          </Typography>
                        </Box>
                      }
                    />
                  </ListItemButton>
                </ListItem>
              </Box>
            ))}
          </List>
        )}
      </Paper>
    </Box>
  );
};

export default Notifications;
