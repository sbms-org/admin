import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Box,
  Menu,
  MenuItem,
  Badge,
  InputBase,
  Avatar,
  Divider,
  ListItemIcon,
  ListItemText,
  useMediaQuery,
  useTheme,
  alpha,
  Button,
  Tooltip,
  CircularProgress
} from '@mui/material';
import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
// Icons - Using named imports for better tree-shaking
import {
  Menu as MenuIcon,
  Search as SearchIcon,
  Notifications as NotificationsIcon,
  AccountCircle,
  Brightness4 as Brightness4Icon,
  Brightness7 as Brightness7Icon,
  Settings as SettingsIcon,
  Logout as LogoutIcon,
  Check as CheckIcon,
  DeleteOutline as DeleteOutlineIcon
} from '@mui/icons-material';
import { toggleSidebar, toggleDarkMode } from '../../store/uiSlice';
import { logout } from '../../store/authSlice';
import {
  fetchNotifications,
  markAsRead,
  markAllAsRead as markAllAsReadThunk,
  clearAllNotifications,
  addRealtimeNotification,
} from '../../store/notificationSlice';
import { notificationService } from '../../services/notifications';
import { formatDistanceToNow } from 'date-fns';

const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const theme = useTheme();
  const user = useSelector(state => state.auth.user);
  const darkMode = useSelector(state => state.ui.darkMode);
  const { items: dbNotifications, loading: notifLoading } = useSelector(state => state.notifications);

  const [profileAnchorEl, setProfileAnchorEl] = useState(null);
  const [notificationsAnchorEl, setNotificationsAnchorEl] = useState(null);
  const [searchValue, setSearchValue] = useState('');

  // Responsive breakpoints
  const isMobile = useMediaQuery(theme.breakpoints.down('sm')); // < 600px
  const showSearchBar = useMediaQuery(theme.breakpoints.up('md')); // >= 960px

  useEffect(() => {
    dispatch(fetchNotifications({ limit: 20 }));
    const unsub = notificationService.subscribeToNotifications(user?.id, (newNotif) => {
      dispatch(addRealtimeNotification(newNotif));
    });
    return () => { if (unsub) unsub(); };
  }, [dispatch, user?.id]);

  // Profile menu handlers
  const handleProfileMenuOpen = (event) => {
    setProfileAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setProfileAnchorEl(null);
  };

  // Notifications menu handlers
  const handleNotificationsMenuOpen = (event) => {
    setNotificationsAnchorEl(event.currentTarget);
  };

  const handleNotificationsMenuClose = () => {
    setNotificationsAnchorEl(null);
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.is_read) {
      await dispatch(markAsRead(notification.id));
    }
    if (notification.data?.path) {
      navigate(notification.data.path);
    }
  };

  const handleMarkAllAsRead = () => {
    dispatch(markAllAsReadThunk());
  };

  const handleClearAll = () => {
    dispatch(clearAllNotifications());
    handleNotificationsMenuClose();
  };

  // Action handlers
  const handleLogout = () => {
    dispatch(logout());
    navigate('/auth/login');
    handleProfileMenuClose();
  };

  const handleSettings = () => {
    navigate('/settings');
    handleProfileMenuClose();
  };

  const handleDarkModeToggle = () => {
    dispatch(toggleDarkMode());
  };

  const handleSearchChange = (event) => {
    setSearchValue(event.target.value);
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    if (searchValue.trim()) {
      // Navigate to search results or trigger search
      console.log('Search for:', searchValue);
      // TODO: Implement search functionality
    }
  };

  // Get user initials for avatar
  const getUserInitials = () => {
    if (user?.fullName) {
      const names = user.fullName.split(' ');
      return names.length > 1
        ? `${names[0][0]}${names[1][0]}`.toUpperCase()
        : names[0][0].toUpperCase();
    }
    return user?.email?.[0]?.toUpperCase() || 'A';
  };

  // Unread notifications count
  const unreadCount = dbNotifications.filter(n => !n.is_read).length;

  return (
    <AppBar
      position="sticky"
      color="default"
      elevation={1}
      sx={{
        bgcolor: 'background.paper',
        zIndex: theme.zIndex.drawer + 1
      }}
    >
      <Toolbar
        sx={{
          px: { xs: 1, sm: 2, md: 3 },
          minHeight: { xs: 56, sm: 64 },
          gap: { xs: 0.5, sm: 1, md: 2 }
        }}
      >
        {/* Menu Toggle Button */}
        <IconButton
          edge="start"
          color="inherit"
          aria-label="toggle sidebar"
          onClick={() => dispatch(toggleSidebar())}
          sx={{ mr: { xs: 0.5, sm: 1 } }}
        >
          <MenuIcon />
        </IconButton>

        {/* Logo/Title */}
        <Typography
          variant={isMobile ? 'subtitle1' : 'h6'}
          component="div"
          sx={{
            display: { xs: 'block', sm: 'block' },
            mr: { xs: 1, sm: 2, md: 3 },
            fontWeight: 600,
            color: 'primary.main',
            ...(isMobile && {
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              maxWidth: '120px'
            })
          }}
        >
          {isMobile ? 'Admin Portal' : ''}
        </Typography>

        {/* Search Bar - Desktop only */}
        {showSearchBar && (
          <Box
            component="form"
            onSubmit={handleSearchSubmit}
            sx={{
              position: 'relative',
              borderRadius: 1,
              backgroundColor: alpha(theme.palette.common.black, 0.05),
              '&:hover': {
                backgroundColor: alpha(theme.palette.common.black, 0.08),
              },
              marginLeft: 0,
              width: '100%',
              maxWidth: '400px',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <Box
              sx={{
                padding: theme.spacing(0, 2),
                height: '100%',
                position: 'absolute',
                pointerEvents: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <SearchIcon color="action" />
            </Box>
            <InputBase
              placeholder="Search..."
              value={searchValue}
              onChange={handleSearchChange}
              inputProps={{ 'aria-label': 'search' }}
              sx={{
                color: 'inherit',
                width: '100%',
                '& .MuiInputBase-input': {
                  padding: theme.spacing(1, 1, 1, 0),
                  paddingLeft: `calc(1em + ${theme.spacing(4)})`,
                  transition: theme.transitions.create('width'),
                  width: '100%',
                },
              }}
            />
          </Box>
        )}

        {/* Spacer */}
        <Box sx={{ flexGrow: 1 }} />

        {/* Action Buttons */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1 } }}>
          {/* Dark Mode Toggle */}
          <Tooltip title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}>
            <IconButton
              color="inherit"
              onClick={handleDarkModeToggle}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              size={isMobile ? 'small' : 'medium'}
            >
              {darkMode ? <Brightness7Icon /> : <Brightness4Icon />}
            </IconButton>
          </Tooltip>

          {/* Notifications */}
          <Tooltip title="Notifications">
            <IconButton
              color="inherit"
              aria-label={`show ${unreadCount} new notifications`}
              aria-controls="notifications-menu"
              aria-haspopup="true"
              onClick={handleNotificationsMenuOpen}
              size={isMobile ? 'small' : 'medium'}
            >
              <Badge badgeContent={unreadCount} color="error">
                <NotificationsIcon />
              </Badge>
            </IconButton>
          </Tooltip>

          {/* Profile Menu */}
          <IconButton
            edge="end"
            aria-label="account of current user"
            aria-controls="profile-menu"
            aria-haspopup="true"
            onClick={handleProfileMenuOpen}
            color="inherit"
            size={isMobile ? 'small' : 'medium'}
            sx={{ ml: { xs: 0.5, sm: 1 } }}
          >
            <Avatar
              sx={{
                width: { xs: 32, sm: 36 },
                height: { xs: 32, sm: 36 },
                bgcolor: 'primary.main',
                fontSize: { xs: '0.875rem', sm: '1rem' }
              }}
            >
              {getUserInitials()}
            </Avatar>
          </IconButton>
        </Box>

        {/* Notifications Menu */}
        <Menu
          id="notifications-menu"
          anchorEl={notificationsAnchorEl}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'right',
          }}
          keepMounted
          transformOrigin={{
            vertical: 'top',
            horizontal: 'right',
          }}
          open={Boolean(notificationsAnchorEl)}
          onClose={handleNotificationsMenuClose}
          slotProps={{
            paper: {
              sx: {
                mt: 1.5,
                minWidth: { xs: 300, sm: 360 },
                maxWidth: { xs: '90vw', sm: 400 },
                maxHeight: 500
              }
            }
          }}
        >
          {/* Header */}
          <Box sx={{ px: 2, py: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="subtitle1" fontWeight={600}>
              Notifications
            </Typography>
            {unreadCount > 0 && (
              <Tooltip title="Mark all as read">
                <IconButton
                  size="small"
                  onClick={handleMarkAllAsRead}
                  aria-label="Mark all notifications as read"
                >
                  <CheckIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </Box>
          <Divider />

          {/* Notifications List */}
          <Box sx={{ maxHeight: 350, overflowY: 'auto' }}>
            {notifLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <CircularProgress size={24} />
              </Box>
            ) : dbNotifications.length > 0 ? (
              dbNotifications.slice(0, 15).map((notification) => (
                <MenuItem
                  key={notification.id}
                  onClick={() => handleNotificationClick(notification)}
                  sx={{
                    whiteSpace: 'normal',
                    py: 1.5,
                    px: 2,
                    borderLeft: notification.is_read ? 'none' : '3px solid',
                    borderColor: 'primary.main',
                    bgcolor: notification.is_read ? 'transparent' : alpha(theme.palette.primary.main, 0.05),
                    '&:hover': {
                      bgcolor: notification.is_read
                        ? alpha(theme.palette.action.hover, 0.04)
                        : alpha(theme.palette.primary.main, 0.08)
                    }
                  }}
                >
                  <Box sx={{ width: '100%' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 0.5 }}>
                      <Typography
                        variant="body2"
                        fontWeight={notification.is_read ? 400 : 600}
                        sx={{ flex: 1, pr: 1 }}
                      >
                        {notification.title}
                      </Typography>
                      {!notification.is_read && (
                        <Box
                          sx={{
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            bgcolor: 'primary.main',
                            flexShrink: 0,
                            mt: 0.5
                          }}
                        />
                      )}
                    </Box>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ display: 'block', mb: 0.5 }}
                    >
                      {notification.message}
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.disabled"
                      sx={{ fontSize: '0.7rem' }}
                    >
                      {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                    </Typography>
                  </Box>
                </MenuItem>
              ))
            ) : (
              <Box sx={{ py: 4, textAlign: 'center' }}>
                <NotificationsIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                <Typography variant="body2" color="text.secondary">
                  No notifications
                </Typography>
              </Box>
            )}
          </Box>

          {/* Footer Actions */}
          {dbNotifications.length > 0 && [
            <Divider key="notification-footer-divider" />,
            <Box key="notification-footer-actions" sx={{ p: 1, display: 'flex', gap: 1 }}>
              <Button
                fullWidth
                size="small"
                onClick={() => { handleNotificationsMenuClose(); navigate('/notifications'); }}
                sx={{ color: 'text.secondary' }}
              >
                View All
              </Button>
              <Button
                fullWidth
                size="small"
                startIcon={<DeleteOutlineIcon />}
                onClick={handleClearAll}
                aria-label="Clear all notifications"
                sx={{ color: 'text.secondary' }}
              >
                Clear All
              </Button>
            </Box>
          ]}
        </Menu>

        {/* Profile Menu */}
        <Menu
          id="profile-menu"
          anchorEl={profileAnchorEl}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'right',
          }}
          keepMounted
          transformOrigin={{
            vertical: 'top',
            horizontal: 'right',
          }}
          open={Boolean(profileAnchorEl)}
          onClose={handleProfileMenuClose}
          slotProps={{
            paper: {
              sx: {
                mt: 1.5,
                minWidth: 200
              }
            }
          }}
        >
          <Box sx={{ px: 2, py: 1.5 }}>
            <Typography variant="subtitle2" fontWeight={600}>
              {user?.fullName || 'Admin Account'}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {user?.email || 'admin@servicebook.com'}
            </Typography>
          </Box>
          <MenuItem onClick={handleSettings} aria-label="Open settings">
            <ListItemIcon>
              <SettingsIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Settings</ListItemText>
          </MenuItem>
          <MenuItem onClick={handleLogout} aria-label="Logout">
            <ListItemIcon>
              <LogoutIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Logout</ListItemText>
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
};

export default Header;
