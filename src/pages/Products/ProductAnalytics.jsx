import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  IconButton,
  Button,
  Divider,
  Avatar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  useTheme,
  alpha
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  TrendingUp as TrendingUpIcon,
  ShoppingCart as ShoppingCartIcon,
  AttachMoney as AttachMoneyIcon,
  Visibility as VisibilityIcon,
  Inventory as InventoryIcon,
  Store as StoreIcon
} from '@mui/icons-material';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { reportService } from '../../services/reports';
import { formatCurrency, formatNumber, formatDate } from '../../utils/formatters';
import PageTitle from '../../components/common/PageTitle';
import StatusBadge from '../../components/common/StatusBadge';

/**
 * ProductAnalytics Page
 * Displays detailed analytics for a single product including sales performance, trends, and recent orders.
 */
const ProductAnalytics = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await reportService.getProductAnalytics(id);
        setData(response.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load product analytics');
        console.error('Error fetching product analytics:', err);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchAnalytics();
    }
  }, [id]);

  /**
   * Quick stats card component
   */
  const StatsCard = ({ title, value, icon: Icon, color = 'primary', subtitle }) => (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom sx={{ fontWeight: 500 }}>
              {title}
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                {subtitle}
              </Typography>
            )}
          </Box>
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: (theme) => alpha(theme.palette[color].main, 0.1),
              color: (theme) => theme.palette[color].main
            }}
          >
            <Icon sx={{ fontSize: 32 }} />
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !data) {
    return (
      <Box sx={{ p: 4 }}>
        <Button 
          startIcon={<ArrowBackIcon />} 
          onClick={() => navigate('/products')}
          sx={{ mb: 3 }}
        >
          Back to Products
        </Button>
        <Alert severity="error">{error || 'Something went wrong'}</Alert>
      </Box>
    );
  }

  const { product, stats, salesTrend, recentOrders } = data;

  return (
    <Box sx={{ pb: 4 }}>
      {/* Header with Back Navigation */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
        <IconButton 
          onClick={() => navigate('/products')} 
          sx={{ 
            bgcolor: 'background.paper', 
            boxShadow: theme.shadows[1],
            '&:hover': { bgcolor: 'background.paper', boxShadow: theme.shadows[2] }
          }}
        >
          <ArrowBackIcon />
        </IconButton>
        <PageTitle title={`Product Analysis: ${product.name}`} mb={0} />
      </Box>

      <Grid container spacing={3}>
        {/* LEFT COLUMN: Product Identity & Details */}
        <Grid item xs={12} md={4} lg={3}>
          <Paper sx={{ p: 3, height: '100%', borderRadius: 2 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', mb: 3 }}>
              <Avatar
                src={product.images && product.images.length > 0 ? product.images[0] : '/placeholder-product.png'}
                alt={product.name}
                variant="rounded"
                sx={{ 
                  width: 160, 
                  height: 160, 
                  mb: 2, 
                  border: '1px solid', 
                  borderColor: 'divider',
                  bgcolor: 'grey.50'
                }}
              />
              <Typography variant="h6" sx={{ fontWeight: 700 }}>{product.name}</Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>SKU: {product.sku}</Typography>
              <Box sx={{ mt: 1 }}>
                <StatusBadge status={product.is_published ? 'published' : 'draft'} />
              </Box>
            </Box>
            
            <Divider sx={{ mb: 3 }} />
            
            <Typography variant="subtitle2" gutterBottom color="text.secondary">General Information</Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Current Price:</Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                  {formatCurrency(product.price)}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Category:</Typography>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>{product.category || 'N/A'}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Current Stock:</Typography>
                <Typography 
                  variant="body2" 
                  sx={{ 
                    fontWeight: 700,
                    color: product.stock <= 5 ? 'error.main' : 'success.main'
                  }}
                >
                  {formatNumber(product.stock)} units
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Views:</Typography>
                <Typography variant="body2">{formatNumber(product.views)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Seller:</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <StoreIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>{product.seller || 'N/A'}</Typography>
                </Box>
              </Box>
            </Box>
          </Paper>
        </Grid>

        {/* RIGHT COLUMN: Performance Metrics */}
        <Grid item xs={12} md={8} lg={9}>
          <Grid container spacing={3}>
            {/* Quick Stats Cards */}
            <Grid item xs={12} sm={6} lg={3}>
              <StatsCard
                title="Total Revenue"
                value={formatCurrency(stats.totalRevenue)}
                icon={AttachMoneyIcon}
                color="success"
                subtitle="From all confirmed sales"
              />
            </Grid>
            <Grid item xs={12} sm={6} lg={3}>
              <StatsCard
                title="Units Sold"
                value={formatNumber(stats.totalSold)}
                icon={ShoppingCartIcon}
                color="primary"
                subtitle={`${formatNumber(stats.totalOrders)} total orders`}
              />
            </Grid>
            <Grid item xs={12} sm={6} lg={3}>
              <StatsCard
                title="Average Order"
                value={formatCurrency(stats.avgOrderValue)}
                icon={TrendingUpIcon}
                color="info"
                subtitle="Revenue per order"
              />
            </Grid>
            <Grid item xs={12} sm={6} lg={3}>
              <StatsCard
                title="Conversion Rate"
                value={`${product.views > 0 ? ((stats.totalSold / product.views) * 100).toFixed(2) : 0}%`}
                icon={VisibilityIcon}
                color="warning"
                subtitle="Views to sales ratio"
              />
            </Grid>

            {/* Sales Chart */}
            <Grid item xs={12}>
              <Paper sx={{ p: 3, borderRadius: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>Sales Trend (Last 30 Days)</Typography>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Chip label="Revenue" size="small" variant="outlined" color="primary" sx={{ borderStyle: 'dashed' }} />
                  </Box>
                </Box>
                <Box sx={{ height: 320, width: '100%' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={salesTrend}>
                      <defs>
                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={theme.palette.primary.main} stopOpacity={0.1}/>
                          <stop offset="95%" stopColor={theme.palette.primary.main} stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.divider} />
                      <XAxis 
                        dataKey="date" 
                        stroke={theme.palette.text.secondary}
                        tick={{ fontSize: 12 }}
                        tickFormatter={(date) => {
                          const d = new Date(date);
                          return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
                        }}
                      />
                      <YAxis 
                        stroke={theme.palette.text.secondary}
                        tick={{ fontSize: 12 }}
                        tickFormatter={(val) => `ETB ${val > 1000 ? (val/1000).toFixed(0) + 'K' : val}`}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          borderRadius: theme.shape.borderRadius,
                          boxShadow: theme.shadows[3],
                          border: 'none'
                        }}
                        labelFormatter={(date) => formatDate(date, 'MMMM dd, yyyy')}
                        formatter={(value, name) => [
                          name === 'revenue' ? formatCurrency(value) : formatNumber(value), 
                          name === 'revenue' ? 'Revenue' : 'Units Sold'
                        ]}
                      />
                      <Area
                        type="monotone"
                        dataKey="revenue"
                        stroke={theme.palette.primary.main}
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#colorRevenue)"
                        activeDot={{ r: 6 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </Box>
              </Paper>
            </Grid>

            {/* Recent Orders Table */}
            <Grid item xs={12}>
              <Paper sx={{ p: 3, borderRadius: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Performance History (Recent Orders)</Typography>
                <TableContainer>
                  <Table sx={{ minWidth: 650 }}>
                    <TableHead>
                      <TableRow sx={{ bgcolor: 'grey.50' }}>
                        <TableCell sx={{ fontWeight: 700 }}>Order ID</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Customer</TableCell>
                        <TableCell sx={{ fontWeight: 700 }} align="center">Quantity</TableCell>
                        <TableCell sx={{ fontWeight: 700 }} align="right">Amount</TableCell>
                        <TableCell sx={{ fontWeight: 700 }} align="center">Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {recentOrders.length > 0 ? (
                        recentOrders.map((order, index) => (
                          <TableRow key={index} hover>
                            <TableCell sx={{ fontWeight: 600 }}>#{order.orderId}</TableCell>
                            <TableCell>{formatDate(order.date)}</TableCell>
                            <TableCell>{order.customer}</TableCell>
                            <TableCell align="center">{formatNumber(order.quantity)}</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 600 }}>{formatCurrency(order.amount)}</TableCell>
                            <TableCell align="center">
                              <Chip 
                                label={order.status.toUpperCase()} 
                                size="small" 
                                color={
                                  order.status === 'delivered' ? 'success' : 
                                  order.status === 'cancelled' ? 'error' : 
                                  order.status === 'shipped' ? 'info' : 'secondary'
                                }
                                sx={{ fontSize: '0.625rem', fontWeight: 700 }}
                              />
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                            <Box sx={{ color: 'text.secondary', textAlign: 'center' }}>
                              <Typography variant="body1">No sales records found for this product.</Typography>
                              <Typography variant="caption">Start marketing to generate your first sale!</Typography>
                            </Box>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Paper>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ProductAnalytics;
