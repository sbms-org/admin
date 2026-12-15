import {
  Badge,
  Box,
  Divider,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Assessment as ReportsIcon,
  Badge as VerificationIcon,
  Category as CategoryIcon,
  ChatBubbleOutline as MessagesIcon,
  Dashboard as DashboardIcon,
  Flag as FlagIcon,
  GppMaybe as TrustIcon,
  History as ActivityIcon,
  Language as LocalizationIcon,
  Notifications as NotificationsIcon,
  NotificationsActive as TemplatesIcon,
  People as PeopleIcon,
  Place as PlaceIcon,
  Settings as SettingsIcon,
  SupportAgent as IssuesIcon,
  Tune as PlatformSettingsIcon,
} from '@mui/icons-material';
import { toggleSidebar } from '../../store/uiSlice';
import { PERMISSIONS, ROLE_LABELS } from '../../utils/constants';

const drawerWidth = 260;

const GROUPS = [
  {
    label: 'Operations',
    items: [
      { text: 'Overview', icon: <DashboardIcon />, path: '/', permission: PERMISSIONS.VIEW_PLATFORM_REPORTS },
      { text: 'Verifications', icon: <VerificationIcon />, path: '/verifications', permission: PERMISSIONS.VERIFY_PROVIDERS },
      { text: 'Issues', icon: <IssuesIcon />, path: '/issues', permission: PERMISSIONS.HANDLE_ISSUES_REPORTS },
      { text: 'Messages', icon: <MessagesIcon />, path: '/messages', permission: PERMISSIONS.HANDLE_ISSUES_REPORTS },
      { text: 'Trust and safety', icon: <TrustIcon />, path: '/trust', permission: PERMISSIONS.HANDLE_ISSUES_REPORTS },
    ],
  },
  {
    label: 'Insight',
    items: [
      { text: 'Reports', icon: <ReportsIcon />, path: '/reports', permission: PERMISSIONS.VIEW_PLATFORM_REPORTS },
      { text: 'Activity log', icon: <ActivityIcon />, path: '/activity', permission: PERMISSIONS.VIEW_ACTIVITY_LOG },
    ],
  },
  {
    label: 'Administration',
    items: [
      { text: 'Users', icon: <PeopleIcon />, path: '/users', permission: PERMISSIONS.MANAGE_USERS },
      { text: 'Categories', icon: <CategoryIcon />, path: '/categories', permission: PERMISSIONS.CONFIGURE_PLATFORM },
      { text: 'Meeting places', icon: <PlaceIcon />, path: '/places', permission: PERMISSIONS.CONFIGURE_PLATFORM },
      { text: 'Platform settings', icon: <PlatformSettingsIcon />, path: '/platform-settings', permission: PERMISSIONS.CONFIGURE_PLATFORM },
      { text: 'Feature flags', icon: <FlagIcon />, path: '/flags', permission: PERMISSIONS.CONFIGURE_PLATFORM },
      { text: 'Notification templates', icon: <TemplatesIcon />, path: '/templates', permission: PERMISSIONS.CONFIGURE_PLATFORM },
      { text: 'Localization', icon: <LocalizationIcon />, path: '/localization', permission: PERMISSIONS.CONFIGURE_PLATFORM },
    ],
  },
  {
    label: 'Account',
    items: [
      { text: 'Notifications', icon: <NotificationsIcon />, path: '/notifications', badgeKey: 'notifications' },
      { text: 'My settings', icon: <SettingsIcon />, path: '/settings' },
    ],
  },
];

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const theme = useTheme();
  const sidebarOpen = useSelector((state) => state.ui.sidebarOpen);
  const darkMode = useSelector((state) => state.ui.darkMode);
  const activeRole = useSelector((state) => state.auth.activeRole);
  const permissions = useSelector((state) => state.auth.permissions);
  const unreadCount = useSelector((state) => state.notifications?.unreadCount || 0);

  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const variant = isMobile ? 'temporary' : 'permanent';
  const width = isMobile ? drawerWidth : sidebarOpen ? drawerWidth : 70;

  const visibleGroups = GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.permission || permissions.includes(item.permission)),
  })).filter((group) => group.items.length);

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  const handleNavigation = (path) => {
    navigate(path);
    if (isMobile) dispatch(toggleSidebar());
  };

  return (
    <Drawer
      variant={variant}
      open={isMobile ? sidebarOpen : true}
      onClose={() => dispatch(toggleSidebar())}
      sx={{
        width,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width,
          boxSizing: 'border-box',
          transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
          }),
          overflowX: 'hidden',
          whiteSpace: 'nowrap',
        },
      }}
    >
      <Box
        sx={{
          px: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: { xs: 56, sm: 64 },
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        {(sidebarOpen || isMobile) ? (
          <Box
            component="img"
            src={darkMode ? '/dark.svg' : '/light.svg'}
            alt="ServiceBook"
            sx={{ height: 32, width: '100%', objectFit: 'contain' }}
          />
        ) : (
          <Box component="img" src="/icon.png" alt="ServiceBook" sx={{ height: 32, width: 32, objectFit: 'contain' }} />
        )}
      </Box>

      {(sidebarOpen || isMobile) && (
        <Typography variant="caption" sx={{ px: 2.5, pt: 1.5, color: 'text.secondary' }}>
          {ROLE_LABELS[activeRole] || activeRole || 'Administration'}
        </Typography>
      )}

      <Divider sx={{ mt: 1 }} />

      <List sx={{ pt: 1, px: 1 }}>
        {visibleGroups.map((group) => (
          <Box key={group.label}>
            {(sidebarOpen || isMobile) && (
              <Typography
                variant="caption"
                sx={{ display: 'block', px: 2, pt: 1.5, pb: 0.5, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 0.6, fontSize: 10 }}
              >
                {group.label}
              </Typography>
            )}
            {group.items.map((item) => (
              <ListItem key={item.text} disablePadding>
                <ListItemButton
                  selected={isActive(item.path)}
                  onClick={() => handleNavigation(item.path)}
                  aria-current={isActive(item.path) ? 'page' : undefined}
                  sx={{
                    minHeight: 38,
                    justifyContent: (sidebarOpen || isMobile) ? 'initial' : 'center',
                    px: 2,
                    borderRadius: 1,
                    '&.Mui-selected': {
                      backgroundColor: 'primary.main',
                      color: 'primary.contrastText',
                      '&:hover': { backgroundColor: 'primary.dark' },
                      '& .MuiListItemIcon-root': { color: 'primary.contrastText' },
                    },
                    '&:hover': { backgroundColor: 'action.hover' },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 0,
                      mr: (sidebarOpen || isMobile) ? 1.5 : 'auto',
                      justifyContent: 'center',
                      color: isActive(item.path) ? 'inherit' : 'text.secondary',
                    }}
                  >
                    {item.badgeKey ? (
                      <Badge badgeContent={unreadCount} color="error" overlap="circular">{item.icon}</Badge>
                    ) : item.icon}
                  </ListItemIcon>
                  {(sidebarOpen || isMobile) && (
                    <ListItemText
                      primary={item.text}
                      slotProps={{
                        primary: {
                          fontSize: '0.8125rem',
                          fontWeight: isActive(item.path) ? 600 : 500,
                        },
                      }}
                    />
                  )}
                </ListItemButton>
              </ListItem>
            ))}
          </Box>
        ))}
      </List>
    </Drawer>
  );
};

export default Sidebar;
