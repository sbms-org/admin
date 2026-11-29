import { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  CircularProgress,
  Alert,
  Chip,
  Avatar,
  MenuItem,
  Select,
  FormControl,
  InputLabel
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  ShoppingCart as ShoppingCartIcon,
  Inventory as InventoryIcon,
  EmojiEvents as TrophyIcon
} from '@mui/icons-material';
import { formatCurrency, formatNumber } from '../../utils/formatters';
import DataTable from '../common/DataTable';
import ExportButtons from '../common/ExportButtons';

/**
 * VariantAnalyticsDashboard Component
 * Displays variant performance analytics with sorting, top performers, and export functionality
 * Requirements: 15.3, 15.4, 15.5, 15.6
 */
const VariantAnalyticsDashboard = ({ productId }) => {
  // State for analytics data
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [analyticsData, setAnalyticsData] = useState([]);
  const [topPerformers, setTopPerformers] = useState([]);
  
  // State for date range selector
  const [dateRange, setDateRange] = useState('7d');
  
  // State for pagination
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0
  });

  // Fetch variant analytics data
  const fetchVariantAnalytics = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // TODO: Replace with actual API call when backend endpoint is ready
      // const response = await fetch(`/api/seller/products/${productId}/variant-analytics?period=${dateRange}`);
      // const data = await response.json();
      
      // Mock data for development
      const mockData = {
        variants: [
          {
            id: 1,
            sku: 'PROD-001-S-RED',
            variant_description: 'Small / Red',
            cart_additions: 45,
            purchases: 32,
            conversion_rate: 0.71,
            stock_quantity: 10,
            rank: 1
          },
          {
            id: 2,
            sku: 'PROD-001-M-BLUE',
            variant_description: 'Medium / Blue',
            cart_additions: 38,
            purchases: 28,
            conversion_rate: 0.74,
            stock_quantity: 15,
            rank: 2
          },
          {
            id: 3,
            sku: 'PROD-001-L-GREEN',
            variant_description: 'Large / Green',
            cart_additions: 35,
            purchases: 25,
            conversion_rate: 0.71,
            stock_quantity: 8,
            rank: 3
          },
          {
            id: 4,
            sku: 'PROD-001-S-BLUE',
            variant_description: 'Small / Blue',
            cart_additions: 28,
            purchases: 18,
            conversion_rate: 0.64,
            stock_quantity: 12,
            rank: 4
          },
          {
            id: 5,
            sku: 'PROD-001-M-RED',
            variant_description: 'Medium / Red',
            cart_additions: 22,
            purchases: 15,
            conversion_rate: 0.68,
            stock_quantity: 5,
            rank: 5
          }
        ],
        top_performers: [1, 2, 3],
        period: dateRange
      };
      
      setAnalyticsData(mockData.variants || []);
      setTopPerformers(mockData.top_performers || []);
      setPagination({
        ...pagination,
        total: mockData.variants?.length || 0
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load variant analytics');
      console.error('Error fetching variant analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch data when productId or date range changes
  useEffect(() => {
    if (productId) {
      fetchVariantAnalytics();
    }
  }, [productId, dateRange]);

  // Handle date range change
  const handleDateRangeChange = (event) => {
    setDateRange(event.target.value);
  };

  // Handle pagination changes
  const handlePageChange = (newPage) => {
    setPagination({ ...pagination, page: newPage });
  };

  const handleRowsPerPageChange = (newLimit) => {
    setPagination({ ...pagination, page: 1, limit: newLimit });
  };

  // Check if variant is a top performer
  const isTopPerformer = (variantId) => {
    return topPerformers.includes(variantId);
  };

  // Get rank badge color
  const getRankBadgeColor = (rank) => {
    if (rank === 1) return 'gold';
    if (rank === 2) return 'silver';
    if (rank === 3) return '#CD7F32'; // bronze
    return 'default';
  };

  // Table columns configuration
  const columns = [
    {
      id: 'rank',
      label: 'Rank',
      sortable: true,
      align: 'center',
      render: (row) => (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
          {isTopPerformer(row.id) && (
            <TrophyIcon 
              sx={{ 
                fontSize: 20, 
                color: getRankBadgeColor(row.rank)
              }} 
            />
          )}
          <Typography variant="body2" sx={{ fontWeight: isTopPerformer(row.id) ? 600 : 400 }}>
            #{row.rank}
          </Typography>
        </Box>
      )
    },
    {
      id: 'variant',
      label: 'Variant',
      sortable: false,
      render: (row) => (
        <Box>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {row.variant_description}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            SKU: {row.sku}
          </Typography>
        </Box>
      )
    },
    {
      id: 'cart_additions',
      label: 'Cart Additions',
      sortable: true,
      align: 'right',
      render: (row) => (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 1 }}>
          <ShoppingCartIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
          <Typography variant="body2">
            {formatNumber(row.cart_additions || 0)}
          </Typography>
        </Box>
      )
    },
    {
      id: 'purchases',
      label: 'Purchases',
      sortable: true,
      align: 'right',
      render: (row) => (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 1 }}>
          <TrendingUpIcon sx={{ fontSize: 16, color: 'success.main' }} />
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {formatNumber(row.purchases || 0)}
          </Typography>
        </Box>
      )
    },
    {
      id: 'conversion_rate',
      label: 'Conversion Rate',
      sortable: true,
      align: 'right',
      render: (row) => {
        const rate = (row.conversion_rate * 100).toFixed(1);
        const color = rate >= 70 ? 'success' : rate >= 50 ? 'warning' : 'error';
        return (
          <Chip
            label={`${rate}%`}
            color={color}
            size="small"
            sx={{ minWidth: 60 }}
          />
        );
      }
    },
    {
      id: 'stock_quantity',
      label: 'Current Stock',
      sortable: true,
      align: 'right',
      render: (row) => {
        const isLowStock = row.stock_quantity < 5;
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 1 }}>
            <InventoryIcon 
              sx={{ 
                fontSize: 16, 
                color: isLowStock ? 'warning.main' : 'text.secondary' 
              }} 
            />
            <Typography 
              variant="body2"
              sx={{ 
                color: isLowStock ? 'warning.main' : 'text.primary',
                fontWeight: isLowStock ? 600 : 400
              }}
            >
              {formatNumber(row.stock_quantity || 0)}
            </Typography>
          </Box>
        );
      }
    }
  ];

  // Get paginated data
  const paginatedData = analyticsData.slice(
    (pagination.page - 1) * pagination.limit,
    pagination.page * pagination.limit
  );

  return (
    <Box>
      {/* Header with Date Range Selector */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography variant="h6" gutterBottom>
              Variant Performance Analytics
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Track which variants are most popular and make informed inventory decisions
            </Typography>
          </Box>
          
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            {/* Date Range Selector */}
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel id="date-range-label">Date Range</InputLabel>
              <Select
                labelId="date-range-label"
                id="date-range-select"
                value={dateRange}
                label="Date Range"
                onChange={handleDateRangeChange}
              >
                <MenuItem value="7d">Last 7 Days</MenuItem>
                <MenuItem value="30d">Last 30 Days</MenuItem>
                <MenuItem value="90d">Last 90 Days</MenuItem>
                <MenuItem value="custom">Custom Range</MenuItem>
              </Select>
            </FormControl>

            {/* Export Buttons */}
            <ExportButtons
              data={analyticsData}
              filename={`variant-analytics-${productId}-${dateRange}`}
              columns={columns}
              formats={['excel', 'csv']}
              disabled={loading || analyticsData.length === 0}
            />
          </Box>
        </Box>
      </Paper>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Loading State */}
      {loading && !analyticsData.length ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          {/* Top Performers Info */}
          {topPerformers.length > 0 && (
            <Alert severity="info" icon={<TrophyIcon />} sx={{ mb: 3 }}>
              <Typography variant="body2">
                <strong>Top Performers:</strong> Variants ranked #1-3 are highlighted with trophy icons. 
                These variants have the highest purchase counts and should be prioritized for restocking.
              </Typography>
            </Alert>
          )}

          {/* Analytics Data Table */}
          <Paper>
            <Box sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Variant Performance Details
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Sorted by performance rank. Click column headers to sort by different metrics.
              </Typography>
            </Box>
            <DataTable
              columns={columns}
              data={paginatedData}
              loading={loading}
              pagination={pagination}
              onPageChange={handlePageChange}
              onRowsPerPageChange={handleRowsPerPageChange}
              emptyMessage="No variant analytics data available for the selected period"
            />
          </Paper>
        </>
      )}
    </Box>
  );
};

export default VariantAnalyticsDashboard;
