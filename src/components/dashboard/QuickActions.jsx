import { Card, CardContent, Typography, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Divider, Box, Skeleton, Badge } from '@mui/material';
import { 
  PersonAdd, 
  Inventory, 
  ShoppingCart, 
  CheckCircle, 
  Category,
  Assessment
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';

/**
 * QuickActions Component
 * 
 * Displays a list of quick action buttons for common admin tasks.
 * Provides shortcuts to frequently accessed pages and actions.
 * Shows pending approval counts when available.
 * 
 * @param {boolean} loading - Loading state for the component
 * @param {Object} pendingApprovals - Object containing pending approval counts
 * @param {number} pendingApprovals.sellers - Number of pending seller approvals
 * @param {number} pendingApprovals.products - Number of pending product approvals
 * @param {number} pendingApprovals.total - Total pending approvals
 */
const QuickActions = ({ loading = false, pendingApprovals = { sellers: 0, products: 0, total: 0 } }) => {
  const navigate = useNavigate();

  const actions = [
    {
      id: 'approve-sellers',
      label: 'Approve Sellers',
      icon: <PersonAdd />,
      path: '/users',
      color: 'primary.main',
      description: 'Review pending seller applications',
      badge: pendingApprovals.sellers
    },
    {
      id: 'approve-products',
      label: 'Approve Products',
      icon: <CheckCircle />,
      path: '/products',
      color: 'success.main',
      description: 'Review pending product listings',
      badge: pendingApprovals.products
    },
    {
      id: 'manage-orders',
      label: 'Manage Orders',
      icon: <ShoppingCart />,
      path: '/orders',
      color: 'info.main',
      description: 'View and update order status'
    },
    {
      id: 'manage-categories',
      label: 'Manage Categories',
      icon: <Category />,
      path: '/categories',
      color: 'warning.main',
      description: 'Organize product categories'
    },
    {
      id: 'view-inventory',
      label: 'View Inventory',
      icon: <Inventory />,
      path: '/products',
      color: 'secondary.main',
      description: 'Check product stock levels'
    },
    {
      id: 'view-reports',
      label: 'View Reports',
      icon: <Assessment />,
      path: '/reports',
      color: 'error.main',
      description: 'Access sales and analytics'
    }
  ];

  const handleActionClick = (path) => {
    navigate(path);
  };

  if (loading) {
    return (
      <Card sx={{ height: '100%' }}>
        <CardContent>
          <Skeleton variant="text" width="60%" height={32} sx={{ mb: 2 }} />
          <Skeleton variant="text" width="80%" height={20} sx={{ mb: 3 }} />
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <Box key={item} sx={{ mb: 2 }}>
              <Skeleton variant="rectangular" height={56} sx={{ borderRadius: 1 }} />
            </Box>
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card 
      sx={{ 
        height: '100%',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      <CardContent sx={{ flexGrow: 1, pb: 2 }}>
        <Typography 
          variant="h6" 
          component="h2" 
          gutterBottom
          sx={{ 
            fontWeight: 600,
            mb: 1
          }}
        >
          Quick Actions
        </Typography>
        <Typography 
          variant="body2" 
          color="text.secondary"
          sx={{ mb: 2 }}
        >
          Shortcuts to common tasks
        </Typography>
        
        <Divider sx={{ mb: 1 }} />
        
        <List sx={{ py: 0 }}>
          {actions.map((action, index) => (
            <Box key={action.id}>
              <ListItem disablePadding>
                <ListItemButton
                  onClick={() => handleActionClick(action.path)}
                  sx={{
                    borderRadius: 1,
                    mb: 0.5,
                    '&:hover': {
                      bgcolor: 'action.hover',
                      '& .MuiListItemIcon-root': {
                        transform: 'scale(1.1)',
                        transition: 'transform 0.2s'
                      }
                    }
                  }}
                >
                  <ListItemIcon 
                    sx={{ 
                      minWidth: 40,
                      color: action.color,
                      transition: 'transform 0.2s'
                    }}
                  >
                    {action.badge > 0 ? (
                      <Badge badgeContent={action.badge} color="error">
                        {action.icon}
                      </Badge>
                    ) : (
                      action.icon
                    )}
                  </ListItemIcon>
                  <ListItemText
                    primary={action.label}
                    secondary={action.description}
                    primaryTypographyProps={{
                      variant: 'body2',
                      fontWeight: 500
                    }}
                    secondaryTypographyProps={{
                      variant: 'caption',
                      sx: { 
                        display: { xs: 'none', sm: 'block' }
                      }
                    }}
                  />
                </ListItemButton>
              </ListItem>
              {index < actions.length - 1 && (
                <Divider variant="inset" component="li" sx={{ ml: 5 }} />
              )}
            </Box>
          ))}
        </List>
      </CardContent>
    </Card>
  );
};

QuickActions.propTypes = {
  loading: PropTypes.bool,
  pendingApprovals: PropTypes.shape({
    sellers: PropTypes.number,
    products: PropTypes.number,
    total: PropTypes.number
  })
};

export default QuickActions;
