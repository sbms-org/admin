import { Box, useMediaQuery, useTheme, Backdrop } from '@mui/material';
import { Outlet } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import Sidebar from './Sidebar';
import Header from './Header';
import { toggleSidebar } from '../../store/uiSlice';
import ErrorBoundary from '../common/ErrorBoundary';

/**
 * MainLayout Component
 * 
 * Main application layout with responsive sidebar and header.
 * 
 * Responsive Behavior:
 * - Mobile (< 600px): 
 *   - Sidebar as temporary drawer (overlay)
 *   - Full-width content
 *   - Backdrop when sidebar is open
 *   - Reduced padding for more content space
 * 
 * - Tablet (600-959px):
 *   - Sidebar as permanent drawer
 *   - Collapsible sidebar
 *   - Medium padding
 * 
 * - Desktop (>= 960px):
 *   - Sidebar as permanent drawer
 *   - Collapsible sidebar
 *   - Full padding
 *   - Max-width constraint for better readability
 */
const MainLayout = () => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const sidebarOpen = useSelector(state => state.ui.sidebarOpen);
  
  // Responsive breakpoints
  const isMobile = useMediaQuery(theme.breakpoints.down('sm')); // < 600px
  const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md')); // 600-959px
  const isDesktop = useMediaQuery(theme.breakpoints.up('md')); // >= 960px

  // Handle backdrop click on mobile
  const handleBackdropClick = () => {
    if (isMobile && sidebarOpen) {
      dispatch(toggleSidebar());
    }
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', position: 'relative' }}>
      <Sidebar />
      
      {/* Backdrop for mobile when sidebar is open */}
      {isMobile && (
        <Backdrop
          open={sidebarOpen}
          onClick={handleBackdropClick}
          sx={{
            zIndex: theme.zIndex.drawer - 1,
            backgroundColor: 'rgba(0, 0, 0, 0.5)'
          }}
        />
      )}
      
      <Box 
        sx={{ 
          flexGrow: 1, 
          display: 'flex', 
          flexDirection: 'column',
          // Prevent content from going under sidebar on desktop/tablet
          width: { 
            xs: '100%', 
            sm: sidebarOpen ? 'calc(100% - 260px)' : 'calc(100% - 70px)',
            md: sidebarOpen ? 'calc(100% - 260px)' : 'calc(100% - 70px)'
          },
          // Smooth transition when sidebar toggles
          transition: theme.transitions.create(['width', 'margin'], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
          })
        }}
      >
        <Header />
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            // Responsive padding - less on mobile for more content space
            p: { 
              xs: 1.5,  // Mobile: 12px (reduced for more space)
              sm: 2.5,  // Tablet: 20px
              md: 3     // Desktop: 24px
            },
            bgcolor: 'background.default',
            overflow: 'auto',
            // Responsive max-width for better readability on large screens
            maxWidth: { 
              xs: '100%',
              xl: '1600px'
            },
            mx: 'auto',
            width: '100%',
            // Minimum height to ensure content area is always visible
            minHeight: {
              xs: 'calc(100vh - 56px)', // Mobile header height
              sm: 'calc(100vh - 64px)'  // Desktop header height
            }
          }}
        >
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </Box>
      </Box>
    </Box>
  );
};

export default MainLayout;
