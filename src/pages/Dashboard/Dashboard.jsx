import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { dashboardService } from '../../services/dashboard';
import {
  People as PeopleIcon,
  LocalPharmacy as LocalPharmacyIcon,
  Medication as MedicationIcon,
  ReceiptLong as ReceiptLongIcon
} from '@mui/icons-material';

// Import from our optimized recharts helper
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell
} from '../../utils/recharts';

// Colors for pie chart
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export default function Dashboard() {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalSellers: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    pendingPrescriptions: 0,
    lowStockProducts: 0,
    usersTrend: { value: 0, direction: 'up' },
    sellersTrend: { value: 0, direction: 'up' },
    productsTrend: { value: 0, direction: 'up' },
    ordersTrend: { value: 0, direction: 'up' },
    revenueTrend: { value: 0, direction: 'up' }
  });
  const [salesData, setSalesData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [topProducts, setTopProducts] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch stats and overview using Supabase services
      const dashboardStats = await dashboardService.getStats();
      const overview = await dashboardService.getOverview();

      setStats({
        totalUsers: dashboardStats.users,
        totalSellers: dashboardStats.sellers,
        totalProducts: dashboardStats.products,
        totalOrders: dashboardStats.orders,
        totalRevenue: dashboardStats.revenue,
        pendingPrescriptions: dashboardStats.pendingPrescriptions,
        usersTrend: dashboardStats.trends?.users || { value: 0, direction: 'up' },
        sellersTrend: dashboardStats.trends?.sellers || { value: 0, direction: 'up' },
        productsTrend: dashboardStats.trends?.products || { value: 0, direction: 'up' },
        ordersTrend: dashboardStats.trends?.orders || { value: 0, direction: 'up' },
        revenueTrend: dashboardStats.trends?.revenue || { value: 0, direction: 'up' }
      });

      // Update Chart and Table States -------------------------------------------

      // Process recent orders for the table
      setRecentOrders(overview.recentOrders.map(o => ({
        id: String(o.id),
        customer: o.profiles?.email || 'Unknown',
        amount: Number(o.total_amount),
        status: o.order_status
      })));

      // Process sales data for charts by grouping orders by date
      const salesMap = overview.recentOrders.reduce((acc, curr) => {
        const date = new Date(curr.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        if (!acc[date]) {
          acc[date] = { name: date, revenue: 0, orders: 0, sales: 0 };
        }
        acc[date].revenue += Number(curr.total_amount);
        acc[date].orders += 1;
        acc[date].sales += Number(curr.total_amount);
        return acc;
      }, {});

      setSalesData(Object.values(salesMap));

      // Process category data for the pie chart
      const categoryMap = overview.latestProducts.reduce((acc, curr) => {
        const catName = curr.categories?.name || 'Uncategorized';
        acc[catName] = (acc[catName] || 0) + 1;
        return acc;
      }, {});

      setCategoryData(Object.entries(categoryMap).map(([name, value]) => ({ name, value })));

      // Set top products
      setTopProducts(overview.latestProducts.map(p => ({
        name: p.name,
        sales: p.sold_count || 0,
        revenue: Number(p.price)
      })));

    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('An error occurred while fetching dashboard data from Supabase. Ensure your environment variables and table schema are correct.');
    } finally {
      setLoading(false);
    }
  };


  const getStatusColor = (status) => {
    switch (status) {
      case 'delivered': return 'success';
      case 'shipped': return 'info';
      case 'processing': return 'warning';
      case 'pending': return 'error';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ flexGrow: 1, p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          Dashboard Overview
        </Typography>
        <Button variant="outlined" color="primary" onClick={fetchDashboardData}>Refresh Data</Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* KPI Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: theme.palette.primary.light, color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="h6">Total Users</Typography>
                <PeopleIcon sx={{ opacity: 0.8 }} />
              </Box>
              <Typography variant="h3">{stats.totalUsers?.toLocaleString() || 0}</Typography>
              <Typography variant="body2">
                {stats.usersTrend?.direction === 'up' ? '↑' : '↓'} {stats.usersTrend?.value || 0}% from last month
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: theme.palette.secondary.light, color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="h6">Total Sellers</Typography>
                <LocalPharmacyIcon sx={{ opacity: 0.8 }} />
              </Box>
              <Typography variant="h3">{stats.totalSellers || 0}</Typography>
              <Typography variant="body2">
                {stats.sellersTrend?.direction === 'up' ? '↑' : '↓'} {stats.sellersTrend?.value || 0}% from last month
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: theme.palette.success.light, color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="h6">Total Products</Typography>
                <MedicationIcon sx={{ opacity: 0.8 }} />
              </Box>
              <Typography variant="h3">{stats.totalProducts?.toLocaleString() || 0}</Typography>
              <Typography variant="body2">
                {stats.lowStockProducts || 0} low stock
                ({stats.productsTrend?.direction === 'up' ? '↑' : '↓'} {stats.productsTrend?.value || 0}%)
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: theme.palette.info.light, color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="h6">Pending Prescriptions</Typography>
                <MedicationIcon sx={{ opacity: 0.8 }} />
              </Box>
              <Typography variant="h3">{stats.pendingPrescriptions || 0}</Typography>
              <Typography variant="body2">
                Verification needed for orders
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Revenue Chart */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Revenue Overview (Last Orders)
            </Typography>
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart data={salesData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={theme.palette.primary.main} stopOpacity={0.8} />
                    <stop offset="95%" stopColor={theme.palette.primary.main} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="revenue" stroke={theme.palette.primary.main} fill="url(#colorRevenue)" name="Revenue (ETB)" />
                <Line type="monotone" dataKey="orders" stroke={theme.palette.secondary.main} name="Order Count" />
              </AreaChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Category Distribution */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Sales by Category
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              {categoryData.length > 0 ? (
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={true}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              ) : (
                <Typography variant="body1" align="center" sx={{ pt: 10 }}>No Category Data Available</Typography>
              )}
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>

      {/* Monthly Performance Chart */}
      {salesData.length > 0 && (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Daily Sales Volume
              </Typography>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Bar yAxisId="left" dataKey="sales" fill={theme.palette.primary.main} name="Sales (ETB)" />
                  <Bar yAxisId="right" dataKey="orders" fill={theme.palette.secondary.main} name="Orders" />
                </BarChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>
        </Grid>
      )}

      {/* Top Products & Recent Orders */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Latest Products
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Product</TableCell>
                    <TableCell align="right">Units Sold</TableCell>
                    <TableCell align="right">Price</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {topProducts.map((product) => (
                    <TableRow key={product.name}>
                      <TableCell>{product.name}</TableCell>
                      <TableCell align="right">{product.sales}</TableCell>
                      <TableCell align="right">{product.revenue.toLocaleString()} ETB</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Recent Orders
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Order ID</TableCell>
                    <TableCell>Customer</TableCell>
                    <TableCell align="right">Amount</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {recentOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell>{order.id.substring(0, 8)}...</TableCell>
                      <TableCell>{order.customer}</TableCell>
                      <TableCell align="right">{order.amount.toLocaleString()} ETB</TableCell>
                      <TableCell>
                        <Chip
                          label={order.status}
                          color={getStatusColor(order.status)}
                          size="small"
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
