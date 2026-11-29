import { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Chip,
  Avatar
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  Inventory as InventoryIcon,
  Visibility as VisibilityIcon,
  Warning as WarningIcon
} from '@mui/icons-material';
import { reportService } from '../../services/reports';
import { formatCurrency, formatNumber } from '../../utils/formatters';
import DataTable from '../common/DataTable';
import ExportButtons from '../common/ExportButtons';

/**
 * ProductPerformance Component
 * Displays product performance metrics including top selling products, low stock alerts, and most viewed products
 * Requirements: US-2.9.2, AC-3.9.2
 */
const ProductPerformance = () => {
  // State for report data
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [reportData, setReportData] = useState(null);
  
  // State for top selling products
  const [topSellingProducts, setTopSellingProducts] = useState([]);
  const [topSellingPagination, setTopSellingPagination] = useState({
    page: 1,
    limit: 10,
    total: 0
  });
  
  // State for low stock products
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [lowStockPagination, setLowStockPagination] = useState({
    page: 1,
    limit: 10,
    total: 0
  });
  
  // State for most viewed products
  const [mostViewedProducts, setMostViewedProducts] = useState([]);
  const [mostViewedPagination, setMostViewedPagination] = useState({
    page: 1,
    limit: 10,
    total: 0
  });

  // Fetch product performance data
  const fetchProductPerformance = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const params = {
        topSellingPage: topSellingPagination.page,
        topSellingLimit: topSellingPagination.limit,
        lowStockPage: lowStockPagination.page,
        lowStockLimit: lowStockPagination.limit,
        mostViewedPage: mostViewedPagination.page,
        mostViewedLimit: mostViewedPagination.limit
      };
      
      const response = await reportService.getProductPerformance(params);
      
      setReportData(response.data);
      setTopSellingProducts(response.data.topSelling || []);
      setLowStockProducts(response.data.lowStock || []);
      setMostViewedProducts(response.data.mostViewed || []);
      
      setTopSellingPagination({
        ...topSellingPagination,
        total: response.data.topSellingTotal || 0
      });
      setLowStockPagination({
        ...lowStockPagination,
        total: response.data.lowStockTotal || 0
      });
      setMostViewedPagination({
        ...mostViewedPagination,
        total: response.data.mostViewedTotal || 0
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load product performance data');
      console.error('Error fetching product performance:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch data on component mount and when pagination changes
  useEffect(() => {
    fetchProductPerformance();
  }, [
    topSellingPagination.page,
    topSellingPagination.limit,
    lowStockPagination.page,
    lowStockPagination.limit,
    mostViewedPagination.page,
    mostViewedPagination.limit
  ]);

  // Stats card component
  const StatsCard = ({ title, value, icon: Icon, color = 'primary', subtitle }) => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              {title}
            </Typography>
            <Typography variant="h5" component="div" sx={{ fontWeight: 600 }}>
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: 2,
              bgcolor: `${color}.lighter`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Icon sx={{ fontSize: 32, color: `${color}.main` }} />
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  // Top Selling Products columns
  const topSellingColumns = [
    {
      id: 'product',
      label: 'Product',
      sortable: false,
      render: (row) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar
            src={row.image}
            alt={row.name}
            variant="rounded"
            sx={{ width: 48, height: 48 }}
          >
            <InventoryIcon />
          </Avatar>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {row.name}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              SKU: {row.sku}
            </Typography>
          </Box>
        </Box>
      )
    },
    {
      id: 'category',
      label: 'Category',
      sortable: true,
      render: (row) => row.category || 'N/A'
    },
    {
      id: 'unitsSold',
      label: 'Units Sold',
      sortable: true,
      align: 'right',
      render: (row) => formatNumber(row.unitsSold || 0)
    },
    {
      id: 'revenue',
      label: 'Revenue',
      sortable: true,
      align: 'right',
      render: (row) => formatCurrency(row.revenue || 0)
    },
    {
      id: 'stock',
      label: 'Current Stock',
      sortable: true,
      align: 'right',
      render: (row) => formatNumber(row.stock || 0)
    }
  ];

  // Low Stock Products columns
  const lowStockColumns = [
    {
      id: 'product',
      label: 'Product',
      sortable: false,
      render: (row) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar
            src={row.image}
            alt={row.name}
            variant="rounded"
            sx={{ width: 48, height: 48 }}
          >
            <InventoryIcon />
          </Avatar>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {row.name}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              SKU: {row.sku}
            </Typography>
          </Box>
        </Box>
      )
    },
    {
      id: 'stock',
      label: 'Current Stock',
      sortable: true,
      align: 'right',
      render: (row) => (
        <Chip
          label={formatNumber(row.stock || 0)}
          color={row.stock === 0 ? 'error' : 'warning'}
          size="small"
          icon={<WarningIcon />}
        />
      )
    },
    {
      id: 'minStock',
      label: 'Min Stock',
      sortable: true,
      align: 'right',
      render: (row) => formatNumber(row.minStock || 0)
    },
    {
      id: 'price',
      label: 'Price',
      sortable: true,
      align: 'right',
      render: (row) => formatCurrency(row.price || 0)
    },
    {
      id: 'status',
      label: 'Status',
      sortable: true,
      align: 'center',
      render: (row) => (
        <Chip
          label={row.stock === 0 ? 'Out of Stock' : 'Low Stock'}
          color={row.stock === 0 ? 'error' : 'warning'}
          size="small"
        />
      )
    }
  ];

  // Most Viewed Products columns
  const mostViewedColumns = [
    {
      id: 'product',
      label: 'Product',
      sortable: false,
      render: (row) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar
            src={row.image}
            alt={row.name}
            variant="rounded"
            sx={{ width: 48, height: 48 }}
          >
            <InventoryIcon />
          </Avatar>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {row.name}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              SKU: {row.sku}
            </Typography>
          </Box>
        </Box>
      )
    },
    {
      id: 'views',
      label: 'Views',
      sortable: true,
      align: 'right',
      render: (row) => formatNumber(row.views || 0)
    },
    {
      id: 'unitsSold',
      label: 'Units Sold',
      sortable: true,
      align: 'right',
      render: (row) => formatNumber(row.unitsSold || 0)
    },
    {
      id: 'conversionRate',
      label: 'Conversion Rate',
      sortable: true,
      align: 'right',
      render: (row) => {
        const rate = row.views > 0 ? ((row.unitsSold / row.views) * 100).toFixed(2) : 0;
        return `${rate}%`;
      }
    },
    {
      id: 'revenue',
      label: 'Revenue',
      sortable: true,
      align: 'right',
      render: (row) => formatCurrency(row.revenue || 0)
    }
  ];

  // Handle pagination changes
  const handleTopSellingPageChange = (newPage) => {
    setTopSellingPagination({ ...topSellingPagination, page: newPage });
  };

  const handleTopSellingRowsPerPageChange = (newLimit) => {
    setTopSellingPagination({ ...topSellingPagination, page: 1, limit: newLimit });
  };

  const handleLowStockPageChange = (newPage) => {
    setLowStockPagination({ ...lowStockPagination, page: newPage });
  };

  const handleLowStockRowsPerPageChange = (newLimit) => {
    setLowStockPagination({ ...lowStockPagination, page: 1, limit: newLimit });
  };

  const handleMostViewedPageChange = (newPage) => {
    setMostViewedPagination({ ...mostViewedPagination, page: newPage });
  };

  const handleMostViewedRowsPerPageChange = (newLimit) => {
    setMostViewedPagination({ ...mostViewedPagination, page: 1, limit: newLimit });
  };

  return (
    <Box>
      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Loading State */}
      {loading && !reportData ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : reportData ? (
        <>
          {/* Stats Row */}
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6} md={4}>
              <StatsCard
                title="Total Products"
                value={formatNumber(reportData.totalProducts || 0)}
                icon={InventoryIcon}
                color="primary"
                subtitle="Active products"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <StatsCard
                title="Low Stock Alerts"
                value={formatNumber(reportData.lowStockCount || 0)}
                icon={WarningIcon}
                color="warning"
                subtitle="Products need restocking"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <StatsCard
                title="Total Views"
                value={formatNumber(reportData.totalViews || 0)}
                icon={VisibilityIcon}
                color="info"
                subtitle="All products"
              />
            </Grid>
          </Grid>

          {/* Top Selling Products */}
          <Paper sx={{ mb: 3 }}>
            <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="h6" gutterBottom>
                  Top Selling Products
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Products with highest sales volume
                </Typography>
              </Box>
              <ExportButtons
                data={topSellingProducts}
                filename="top-selling-products"
                columns={topSellingColumns}
                formats={['excel', 'csv']}
                disabled={loading || topSellingProducts.length === 0}
              />
            </Box>
            <DataTable
              columns={topSellingColumns}
              data={topSellingProducts}
              loading={loading}
              pagination={topSellingPagination}
              onPageChange={handleTopSellingPageChange}
              onRowsPerPageChange={handleTopSellingRowsPerPageChange}
              emptyMessage="No top selling products data available"
            />
          </Paper>

          {/* Low Stock Alerts */}
          <Paper sx={{ mb: 3 }}>
            <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <WarningIcon color="warning" />
                  Low Stock Alerts
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Products that need immediate restocking
                </Typography>
              </Box>
              <ExportButtons
                data={lowStockProducts}
                filename="low-stock-products"
                columns={lowStockColumns}
                formats={['excel', 'csv']}
                disabled={loading || lowStockProducts.length === 0}
              />
            </Box>
            <DataTable
              columns={lowStockColumns}
              data={lowStockProducts}
              loading={loading}
              pagination={lowStockPagination}
              onPageChange={handleLowStockPageChange}
              onRowsPerPageChange={handleLowStockRowsPerPageChange}
              emptyMessage="No low stock products"
            />
          </Paper>

          {/* Most Viewed Products */}
          <Paper>
            <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="h6" gutterBottom>
                  Most Viewed Products
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Products with highest view counts and conversion rates
                </Typography>
              </Box>
              <ExportButtons
                data={mostViewedProducts}
                filename="most-viewed-products"
                columns={mostViewedColumns}
                formats={['excel', 'csv']}
                disabled={loading || mostViewedProducts.length === 0}
              />
            </Box>
            <DataTable
              columns={mostViewedColumns}
              data={mostViewedProducts}
              loading={loading}
              pagination={mostViewedPagination}
              onPageChange={handleMostViewedPageChange}
              onRowsPerPageChange={handleMostViewedRowsPerPageChange}
              emptyMessage="No most viewed products data available"
            />
          </Paper>
        </>
      ) : null}
    </Box>
  );
};

export default ProductPerformance;
