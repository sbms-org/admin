import { Grid } from '@mui/material';
import { 
  People, 
  Store, 
  Inventory, 
  ShoppingCart, 
  AttachMoney 
} from '@mui/icons-material';
import PropTypes from 'prop-types';
import StatsCard from './StatsCard';
import { formatCurrency, formatNumber } from '../../utils/formatters';

/**
 * StatsCards Component
 * 
 * Displays a grid of statistics cards showing key dashboard metrics:
 * - Total Users
 * - Total Sellers
 * - Total Products
 * - Total Orders
 * - Total Revenue
 * 
 * Each card shows the current value and trend compared to the previous period.
 */
const StatsCards = ({ stats, loading }) => {

  const statsConfig = [
    {
      title: 'Total Users',
      value: loading ? '...' : formatNumber(stats.totalUsers),
      trend: stats.usersTrend,
      icon: <People sx={{ fontSize: 28 }} />,
      color: 'primary'
    },
    {
      title: 'Total Sellers',
      value: loading ? '...' : formatNumber(stats.totalSellers),
      trend: stats.sellersTrend,
      icon: <Store sx={{ fontSize: 28 }} />,
      color: 'secondary'
    },
    {
      title: 'Total Products',
      value: loading ? '...' : formatNumber(stats.totalProducts),
      trend: stats.productsTrend,
      icon: <Inventory sx={{ fontSize: 28 }} />,
      color: 'info'
    },
    {
      title: 'Total Orders',
      value: loading ? '...' : formatNumber(stats.totalOrders),
      trend: stats.ordersTrend,
      icon: <ShoppingCart sx={{ fontSize: 28 }} />,
      color: 'warning'
    },
    {
      title: 'Total Revenue',
      value: loading ? '...' : formatCurrency(stats.totalRevenue),
      trend: stats.revenueTrend,
      icon: <AttachMoney sx={{ fontSize: 28 }} />,
      color: 'success'
    }
  ];

  return (
    <Grid container spacing={3}>
      {statsConfig.map((stat, index) => (
        <Grid item xs={12} sm={6} md={4} lg={2.4} key={index}>
          <StatsCard
            title={stat.title}
            value={stat.value}
            trend={stat.trend}
            icon={stat.icon}
            color={stat.color}
          />
        </Grid>
      ))}
    </Grid>
  );
};

StatsCards.propTypes = {
  stats: PropTypes.shape({
    totalUsers: PropTypes.number,
    totalSellers: PropTypes.number,
    totalProducts: PropTypes.number,
    totalOrders: PropTypes.number,
    totalRevenue: PropTypes.number,
    usersTrend: PropTypes.shape({
      value: PropTypes.number,
      direction: PropTypes.oneOf(['up', 'down'])
    }),
    sellersTrend: PropTypes.shape({
      value: PropTypes.number,
      direction: PropTypes.oneOf(['up', 'down'])
    }),
    productsTrend: PropTypes.shape({
      value: PropTypes.number,
      direction: PropTypes.oneOf(['up', 'down'])
    }),
    ordersTrend: PropTypes.shape({
      value: PropTypes.number,
      direction: PropTypes.oneOf(['up', 'down'])
    }),
    revenueTrend: PropTypes.shape({
      value: PropTypes.number,
      direction: PropTypes.oneOf(['up', 'down'])
    })
  }).isRequired,
  loading: PropTypes.bool
};

StatsCards.defaultProps = {
  loading: false
};

export default StatsCards;
