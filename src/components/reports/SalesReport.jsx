import { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Grid,
  Card,
  CardContent,
  Typography,
  TextField,
  CircularProgress,
  Alert
} from '@mui/material';
import { startOfMonth, endOfMonth, format as formatDateFns } from 'date-fns';
import { reportService } from '../../services/reports';
import { formatCurrency, formatDate, formatNumber } from '../../utils/formatters';
import DataTable from '../common/DataTable';
import RevenueChart from '../dashboard/RevenueChart';
import ExportButtons from '../common/ExportButtons';
import {
  TrendingUp as TrendingUpIcon,
  ShoppingCart as ShoppingCartIcon,
  AttachMoney as AttachMoneyIcon
} from '@mui/icons-material';

/**
 * SalesReport Component
 * Displays comprehensive sales report with date range selector, stats, chart, and data table
 * Requirements: US-2.9.1, AC-3.9.1, AC-3.9.2
 */
const SalesReport = () => {
  // State for date range
  const [startDate, setStartDate] = useState(startOfMonth(new Date()));
  const [endDate, setEndDate] = useState(endOfMonth(new Date()));
  
  // State for report data
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [reportData, setReportData] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [tableData, setTableData] = useState([]);
  
  // State for pagination
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0
  });

  // Fetch sales report data
  const fetchSalesReport = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const params = {
        startDate: formatDate(startDate, 'yyyy-MM-dd'),
        endDate: formatDate(endDate, 'yyyy-MM-dd'),
        page: pagination.page,
        limit: pagination.limit
      };
      
      const response = await reportService.getSalesReport(params);
      
      setReportData(response.data);
      setChartData(response.data.chartData || []);
      setTableData(response.data.salesData || []);
      setPagination({
        ...pagination,
        total: response.data.total || 0
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load sales report');
      console.error('Error fetching sales report:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch data when date range or pagination changes
  useEffect(() => {
    if (startDate && endDate) {
      fetchSalesReport();
    }
  }, [startDate, endDate, pagination.page, pagination.limit]);

  // Handle page change
  const handlePageChange = (newPage) => {
    setPagination({ ...pagination, page: newPage });
  };

  // Handle rows per page change
  const handleRowsPerPageChange = (newLimit) => {
    setPagination({ ...pagination, page: 1, limit: newLimit });
  };

  // Stats card component
  const StatsCard = ({ title, value, icon: Icon, color = 'primary' }) => (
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

  // Table columns configuration
  const columns = [
    {
      id: 'date',
      label: 'Date',
      sortable: true,
      render: (row) => formatDate(row.date)
    },
    {
      id: 'orderCount',
      label: 'Orders',
      sortable: true,
      align: 'right',
      render: (row) => formatNumber(row.orderCount)
    },
    {
      id: 'totalSales',
      label: 'Total Sales',
      sortable: true,
      align: 'right',
      render: (row) => formatCurrency(row.totalSales)
    },
    {
      id: 'averageOrderValue',
      label: 'Avg Order Value',
      sortable: true,
      align: 'right',
      render: (row) => formatCurrency(row.averageOrderValue)
    },
    {
      id: 'itemsSold',
      label: 'Items Sold',
      sortable: true,
      align: 'right',
      render: (row) => formatNumber(row.itemsSold)
    }
  ];

  return (
    <Box>
      {/* Date Range Selector */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">
            Select Date Range
          </Typography>
          <ExportButtons
            data={tableData}
            filename="sales-report"
            columns={columns}
            formats={['excel', 'pdf', 'csv']}
            pdfOptions={{
              title: `Sales Report (${formatDate(startDate)} - ${formatDate(endDate)})`,
              orientation: 'landscape'
            }}
            disabled={loading || !reportData}
          />
        </Box>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              label="Start Date"
              type="date"
              value={formatDateFns(startDate, 'yyyy-MM-dd')}
              onChange={(e) => setStartDate(new Date(e.target.value))}
              fullWidth
              InputLabelProps={{ shrink: true }}
              inputProps={{
                max: formatDateFns(endDate, 'yyyy-MM-dd')
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              label="End Date"
              type="date"
              value={formatDateFns(endDate, 'yyyy-MM-dd')}
              onChange={(e) => setEndDate(new Date(e.target.value))}
              fullWidth
              InputLabelProps={{ shrink: true }}
              inputProps={{
                min: formatDateFns(startDate, 'yyyy-MM-dd'),
                max: formatDateFns(new Date(), 'yyyy-MM-dd')
              }}
            />
          </Grid>
        </Grid>
      </Paper>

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
                title="Total Sales"
                value={formatCurrency(reportData.totalSales || 0)}
                icon={AttachMoneyIcon}
                color="success"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <StatsCard
                title="Total Orders"
                value={formatNumber(reportData.totalOrders || 0)}
                icon={ShoppingCartIcon}
                color="primary"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <StatsCard
                title="Average Order Value"
                value={formatCurrency(reportData.averageOrderValue || 0)}
                icon={TrendingUpIcon}
                color="warning"
              />
            </Grid>
          </Grid>

          {/* Revenue Chart */}
          <Box sx={{ mb: 3 }}>
            <RevenueChart
              data={chartData}
              period="daily"
              loading={loading}
            />
          </Box>

          {/* Sales Data Table */}
          <Paper>
            <Box sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Sales Details
              </Typography>
            </Box>
            <DataTable
              columns={columns}
              data={tableData}
              loading={loading}
              pagination={pagination}
              onPageChange={handlePageChange}
              onRowsPerPageChange={handleRowsPerPageChange}
              emptyMessage="No sales data available for the selected date range"
            />
          </Paper>
        </>
      ) : null}
    </Box>
  );
};

export default SalesReport;
