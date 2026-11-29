import { Card, CardContent, Box, Typography, Avatar } from '@mui/material';
import { TrendingUp, TrendingDown } from '@mui/icons-material';
import PropTypes from 'prop-types';
import { memo } from 'react';

/**
 * StatsCard Component
 * 
 * Displays a statistic card with title, value, trend indicator, icon, and color theme.
 * Used in the dashboard to show key metrics like total users, sellers, products, orders, and revenue.
 * 
 * @param {string} title - The title/label of the stat (e.g., "Total Users")
 * @param {number|string} value - The main value to display
 * @param {object} trend - Trend information { value: number, direction: 'up'|'down' }
 * @param {ReactNode} icon - Icon component to display
 * @param {string} color - MUI color theme (primary, secondary, success, error, warning, info)
 */
const StatsCard = ({ title, value, trend, icon, color = 'primary' }) => {
  const trendColor = trend?.direction === 'up' ? 'success.main' : 'error.main';
  const TrendIcon = trend?.direction === 'up' ? TrendingUp : TrendingDown;

  return (
    <Card 
      sx={{ 
        height: '100%',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: 4
        }
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          {/* Left side: Title and Value */}
          <Box sx={{ flex: 1 }}>
            <Typography 
              variant="body2" 
              color="text.secondary" 
              gutterBottom
              sx={{ fontWeight: 500 }}
            >
              {title}
            </Typography>
            <Typography 
              variant="h4" 
              component="div" 
              sx={{ 
                fontWeight: 700,
                mb: 1,
                color: 'text.primary'
              }}
            >
              {value}
            </Typography>
            
            {/* Trend indicator */}
            {trend && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <TrendIcon 
                  sx={{ 
                    fontSize: 18, 
                    color: trendColor 
                  }} 
                />
                <Typography 
                  variant="body2" 
                  sx={{ 
                    color: trendColor,
                    fontWeight: 600
                  }}
                >
                  {Math.abs(trend.value)}%
                </Typography>
                <Typography 
                  variant="body2" 
                  color="text.secondary"
                  sx={{ ml: 0.5 }}
                >
                  vs last period
                </Typography>
              </Box>
            )}
          </Box>

          {/* Right side: Icon */}
          <Avatar
            sx={{
              bgcolor: `${color}.main`,
              width: 56,
              height: 56,
              boxShadow: 2
            }}
          >
            {icon}
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  );
};

StatsCard.propTypes = {
  title: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
  trend: PropTypes.shape({
    value: PropTypes.number.isRequired,
    direction: PropTypes.oneOf(['up', 'down']).isRequired
  }),
  icon: PropTypes.node.isRequired,
  color: PropTypes.oneOf(['primary', 'secondary', 'success', 'error', 'warning', 'info'])
};

// Memoize StatsCard to prevent re-renders when props haven't changed
export default memo(StatsCard);
