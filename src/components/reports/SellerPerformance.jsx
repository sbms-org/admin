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
  Avatar,
  Rating
} from '@mui/material';
import {
  Store as StoreIcon,
  AttachMoney as AttachMoneyIcon,
  TrendingUp as TrendingUpIcon,
  AccountBalance as AccountBalanceIcon
} from '@mui/icons-material';
import { reportService } from '../../services/reports';
import { formatCurrency, formatNumber, formatDate } from '../../utils/formatters';
import DataTable from '../common/DataTable';
import ExportButtons from '../common/ExportButtons';

/**
 * SellerPerformance Component
 * Displays seller performance metrics including top sellers by revenue, ratings, payout history, and commission earned
 * Requirements: US-2.9.3, AC-3.9.2
 */
const SellerPerformance = () => {
  // State for report data
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [reportData, setReportData] = useState(null);
  
  // State for top sellers
  const [topSellers, setTopSellers] = useState([]);
  const [topSellersPagination, setTopSellersPagination] = useState({
    page: 1,
    limit: 10,
    total: 0
  });
  
  // State for seller ratings
  const [sellerRatings, setSellerRatings] = useState([]);
  const [ratingsPagination, setRatingsPagination] = useState({
    page: 1,
    limit: 10,
    total: 0
  });
  
  // State for payout history
  const [payoutHistory, setPayoutHistory] = useState([]);
  const [payoutPagination, setPayoutPagination] = useState({
    page: 1,
    limit: 10,
    total: 0
  });

  // Fetch seller performance data
  const fetchSellerPerformance = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const params = {
        topSellersPage: topSellersPagination.page,
        topSellersLimit: topSellersPagination.limit,
        ratingsPage: ratingsPagination.page,
        ratingsLimit: ratingsPagination.limit,
        payoutPage: payoutPagination.page,
        payoutLimit: payoutPagination.limit
      };
      
      const response = await reportService.getSellerPerformance(params);
      
      setReportData(response.data);
      setTopSellers(response.data.topSellers || []);
      setSellerRatings(response.data.sellerRatings || []);
      setPayoutHistory(response.data.payoutHistory || []);
      
      setTopSellersPagination({
        ...topSellersPagination,
        total: response.data.topSellersTotal || 0
      });
      setRatingsPagination({
        ...ratingsPagination,
        total: response.data.ratingsTotal || 0
      });
      setPayoutPagination({
        ...payoutPagination,
        total: response.data.payoutTotal || 0
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load seller performance data');
      console.error('Error fetching seller performance:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch data on component mount and when pagination changes
  useEffect(() => {
    fetchSellerPerformance();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    topSellersPagination.page,
    topSellersPagination.limit,
    ratingsPagination.page,
    ratingsPagination.limit,
    payoutPagination.page,
    payoutPagination.limit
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

  // Top Sellers columns
  const topSellersColumns = [
    {
      id: 'seller',
      label: 'Seller',
      sortable: false,
      render: (row) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar
            src={row.logo}
            alt={row.businessName}
            sx={{ width: 48, height: 48 }}
          >
            <StoreIcon />
          </Avatar>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {row.businessName}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {row.ownerName}
            </Typography>
          </Box>
        </Box>
      )
    },
    {
      id: 'totalRevenue',
      label: 'Total Revenue',
      sortable: true,
      align: 'right',
      render: (row) => formatCurrency(row.totalRevenue || 0)
    },
    {
      id: 'totalOrders',
      label: 'Total Orders',
      sortable: true,
      align: 'right',
      render: (row) => formatNumber(row.totalOrders || 0)
    },
    {
      id: 'productsSold',
      label: 'Products Sold',
      sortable: true,
      align: 'right',
      render: (row) => formatNumber(row.productsSold || 0)
    },
    {
      id: 'averageRating',
      label: 'Rating',
      sortable: true,
      align: 'center',
      render: (row) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Rating value={row.averageRating || 0} readOnly size="small" precision={0.1} />
          <Typography variant="caption" color="text.secondary">
            ({row.averageRating?.toFixed(1) || '0.0'})
          </Typography>
        </Box>
      )
    }
  ];

  // Seller Ratings columns
  const sellerRatingsColumns = [
    {
      id: 'seller',
      label: 'Seller',
      sortable: false,
      render: (row) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar
            src={row.logo}
            alt={row.businessName}
            sx={{ width: 48, height: 48 }}
          >
            <StoreIcon />
          </Avatar>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {row.businessName}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {row.ownerName}
            </Typography>
          </Box>
        </Box>
      )
    },
    {
      id: 'averageRating',
      label: 'Average Rating',
      sortable: true,
      align: 'center',
      render: (row) => (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Rating value={row.averageRating || 0} readOnly size="small" precision={0.1} />
          <Typography variant="caption" color="text.secondary">
            {row.averageRating?.toFixed(1) || '0.0'} / 5.0
          </Typography>
        </Box>
      )
    },
    {
      id: 'totalReviews',
      label: 'Total Reviews',
      sortable: true,
      align: 'right',
      render: (row) => formatNumber(row.totalReviews || 0)
    },
    {
      id: 'positiveReviews',
      label: 'Positive Reviews',
      sortable: true,
      align: 'right',
      render: (row) => {
        const percentage = row.totalReviews > 0 
          ? ((row.positiveReviews / row.totalReviews) * 100).toFixed(1)
          : 0;
        return (
          <Box>
            <Typography variant="body2">
              {formatNumber(row.positiveReviews || 0)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              ({percentage}%)
            </Typography>
          </Box>
        );
      }
    },
    {
      id: 'status',
      label: 'Status',
      sortable: true,
      align: 'center',
      render: (row) => (
        <Chip
          label={row.status === 'active' ? 'Active' : 'Inactive'}
          color={row.status === 'active' ? 'success' : 'default'}
          size="small"
        />
      )
    }
  ];

  // Payout History columns
  const payoutHistoryColumns = [
    {
      id: 'seller',
      label: 'Seller',
      sortable: false,
      render: (row) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar
            src={row.logo}
            alt={row.businessName}
            sx={{ width: 48, height: 48 }}
          >
            <StoreIcon />
          </Avatar>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {row.businessName}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {row.ownerName}
            </Typography>
          </Box>
        </Box>
      )
    },
    {
      id: 'payoutDate',
      label: 'Payout Date',
      sortable: true,
      render: (row) => formatDate(row.payoutDate)
    },
    {
      id: 'amount',
      label: 'Amount',
      sortable: true,
      align: 'right',
      render: (row) => formatCurrency(row.amount || 0)
    },
    {
      id: 'commission',
      label: 'Commission',
      sortable: true,
      align: 'right',
      render: (row) => (
        <Box>
          <Typography variant="body2">
            {formatCurrency(row.commission || 0)}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            ({row.commissionRate || 0}%)
          </Typography>
        </Box>
      )
    },
    {
      id: 'netAmount',
      label: 'Net Amount',
      sortable: true,
      align: 'right',
      render: (row) => formatCurrency(row.netAmount || 0)
    },
    {
      id: 'status',
      label: 'Status',
      sortable: true,
      align: 'center',
      render: (row) => (
        <Chip
          label={row.status}
          color={
            row.status === 'completed' ? 'success' :
            row.status === 'pending' ? 'warning' :
            row.status === 'failed' ? 'error' : 'default'
          }
          size="small"
        />
      )
    }
  ];

  // Handle pagination changes
  const handleTopSellersPageChange = (newPage) => {
    setTopSellersPagination({ ...topSellersPagination, page: newPage });
  };

  const handleTopSellersRowsPerPageChange = (newLimit) => {
    setTopSellersPagination({ ...topSellersPagination, page: 1, limit: newLimit });
  };

  const handleRatingsPageChange = (newPage) => {
    setRatingsPagination({ ...ratingsPagination, page: newPage });
  };

  const handleRatingsRowsPerPageChange = (newLimit) => {
    setRatingsPagination({ ...ratingsPagination, page: 1, limit: newLimit });
  };

  const handlePayoutPageChange = (newPage) => {
    setPayoutPagination({ ...payoutPagination, page: newPage });
  };

  const handlePayoutRowsPerPageChange = (newLimit) => {
    setPayoutPagination({ ...payoutPagination, page: 1, limit: newLimit });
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
            <Grid item xs={12} sm={6} md={3}>
              <StatsCard
                title="Total Sellers"
                value={formatNumber(reportData.totalSellers || 0)}
                icon={StoreIcon}
                color="primary"
                subtitle="Active sellers"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatsCard
                title="Total Revenue"
                value={formatCurrency(reportData.totalRevenue || 0)}
                icon={AttachMoneyIcon}
                color="success"
                subtitle="All sellers combined"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatsCard
                title="Total Commission"
                value={formatCurrency(reportData.totalCommission || 0)}
                icon={TrendingUpIcon}
                color="warning"
                subtitle="Platform earnings"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatsCard
                title="Pending Payouts"
                value={formatCurrency(reportData.pendingPayouts || 0)}
                icon={AccountBalanceIcon}
                color="info"
                subtitle="Awaiting processing"
              />
            </Grid>
          </Grid>

          {/* Top Sellers by Revenue */}
          <Paper sx={{ mb: 3 }}>
            <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="h6" gutterBottom>
                  Top Sellers by Revenue
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Sellers with highest revenue generation
                </Typography>
              </Box>
              <ExportButtons
                data={topSellers}
                filename="top-sellers-by-revenue"
                columns={topSellersColumns}
                formats={['excel', 'csv']}
                disabled={loading || topSellers.length === 0}
              />
            </Box>
            <DataTable
              columns={topSellersColumns}
              data={topSellers}
              loading={loading}
              pagination={topSellersPagination}
              onPageChange={handleTopSellersPageChange}
              onRowsPerPageChange={handleTopSellersRowsPerPageChange}
              emptyMessage="No top sellers data available"
            />
          </Paper>

          {/* Seller Ratings */}
          <Paper sx={{ mb: 3 }}>
            <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="h6" gutterBottom>
                  Seller Ratings
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Customer satisfaction ratings for all sellers
                </Typography>
              </Box>
              <ExportButtons
                data={sellerRatings}
                filename="seller-ratings"
                columns={sellerRatingsColumns}
                formats={['excel', 'csv']}
                disabled={loading || sellerRatings.length === 0}
              />
            </Box>
            <DataTable
              columns={sellerRatingsColumns}
              data={sellerRatings}
              loading={loading}
              pagination={ratingsPagination}
              onPageChange={handleRatingsPageChange}
              onRowsPerPageChange={handleRatingsRowsPerPageChange}
              emptyMessage="No seller ratings data available"
            />
          </Paper>

          {/* Payout History */}
          <Paper>
            <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="h6" gutterBottom>
                  Payout History
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Commission earned and payout transactions
                </Typography>
              </Box>
              <ExportButtons
                data={payoutHistory}
                filename="payout-history"
                columns={payoutHistoryColumns}
                formats={['excel', 'csv']}
                disabled={loading || payoutHistory.length === 0}
              />
            </Box>
            <DataTable
              columns={payoutHistoryColumns}
              data={payoutHistory}
              loading={loading}
              pagination={payoutPagination}
              onPageChange={handlePayoutPageChange}
              onRowsPerPageChange={handlePayoutRowsPerPageChange}
              emptyMessage="No payout history available"
            />
          </Paper>
        </>
      ) : null}
    </Box>
  );
};

export default SellerPerformance;
