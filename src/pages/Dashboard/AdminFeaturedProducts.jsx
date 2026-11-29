import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
  Stack,
  TextField,
  MenuItem,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Select,
  FormControl,
  InputLabel,
} from '@mui/material';
import { format, differenceInDays } from 'date-fns';
import toast from 'react-hot-toast';
import FeatureProductCard from '../../components/products/FeatureProductCard';
import {
  fetchFeaturedProducts,
  removeFeaturedProduct,
  setFilters,
  clearError,
} from '../../store/featureProductSlice';
import WarningIcon from '@mui/icons-material/Warning';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';

/**
 * AdminFeaturedProducts
 * Admin page to manage all featured products, view analytics, and handle expiries
 */
const AdminFeaturedProducts = () => {
  const dispatch = useDispatch();
  const {
    featured_products,
    loading,
    error,
    filters,
    success,
  } = useSelector((state) => state.featureProduct);
  const [openDetail, setOpenDetail] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [openDeleteConfirm, setOpenDeleteConfirm] = useState(false);
  const [selectedForDelete, setSelectedForDelete] = useState(null);

  useEffect(() => {
    dispatch(fetchFeaturedProducts(filters));
  }, [dispatch, filters]);

  // Show success/error toasts
  useEffect(() => {
    if (success) {
      toast.success('Operation completed successfully!');
    }
  }, [success]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  // Handle filter changes
  const handleFilterChange = (field, value) => {
    dispatch(setFilters({ ...filters, [field]: value, page: 1 }));
  };

  // Handle delete featured product
  const handleDeleteClick = (product) => {
    setSelectedForDelete(product);
    setOpenDeleteConfirm(true);
  };

  const handleConfirmDelete = async () => {
    if (selectedForDelete) {
      dispatch(removeFeaturedProduct(selectedForDelete.id));
      setOpenDeleteConfirm(false);
      setSelectedForDelete(null);
    }
  };

  // Handle view details
  const handleViewDetails = (product) => {
    setSelectedProduct(product);
    setOpenDetail(true);
  };

  // Get products expiring soon
  const expiringProducts = featured_products.filter((fp) => {
    const daysRemaining = differenceInDays(
      new Date(fp.end_date),
      new Date()
    );
    return daysRemaining <= 7 && daysRemaining > 0;
  });

  const expiredProducts = featured_products.filter(
    (fp) => fp.status === 'expired'
  );

  // Get summary stats
  const activeProducts = featured_products.filter(
    (fp) => fp.status === 'active'
  ).length;
  const pendingProducts = featured_products.filter(
    (fp) => fp.status === 'pending'
  ).length;

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>
          Featured Products Management
        </Typography>
        <Typography variant="body2" color="textSecondary">
          Manage all featured products, monitor payments, and track analytics
        </Typography>
      </Box>

      {/* Alerts */}
      {expiringProducts.length > 0 && (
        <Alert
          severity="warning"
          icon={<WarningIcon />}
          sx={{ mb: 2 }}
        >
          {expiringProducts.length} featured product(s) expiring soon!
        </Alert>
      )}

      {expiredProducts.length > 0 && (
        <Alert
          severity="error"
          icon={<WarningIcon />}
          sx={{ mb: 2 }}
        >
          {expiredProducts.length} featured product(s) have expired
        </Alert>
      )}

      {/* Summary Stats */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Total Featured
              </Typography>
              <Typography variant="h5">
                {featured_products.length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Active
              </Typography>
              <Typography variant="h5" sx={{ color: '#2e7d32' }}>
                {activeProducts}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Pending Payment
              </Typography>
              <Typography variant="h5" sx={{ color: '#f57c00' }}>
                {pendingProducts}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Expiring Soon
              </Typography>
              <Typography variant="h5" sx={{ color: '#d32f2f' }}>
                {expiringProducts.length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Card sx={{ mb: 3, p: 2 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Status</InputLabel>
              <Select
                label="Status"
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="expired">Expired</MenuItem>
                <MenuItem value="cancelled">Cancelled</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Sort By</InputLabel>
              <Select
                label="Sort By"
                value={filters.sort}
                onChange={(e) => handleFilterChange('sort', e.target.value)}
              >
                <MenuItem value="created_at">Latest Created</MenuItem>
                <MenuItem value="end_date">Expiry Date</MenuItem>
                <MenuItem value="amount">Amount (High to Low)</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Duration</InputLabel>
              <Select
                label="Duration"
                value={filters.duration}
                onChange={(e) => handleFilterChange('duration', e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="30">30 Days</MenuItem>
                <MenuItem value="90">90 Days</MenuItem>
                <MenuItem value="180">180 Days</MenuItem>
                <MenuItem value="365">365 Days</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              size="small"
              label="Pharmacy Name"
              placeholder="Search..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
            />
          </Grid>
        </Grid>
      </Card>

      {/* Featured Products Table */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
              <TableRow>
                <TableCell>Product</TableCell>
                <TableCell>Pharmacy</TableCell>
                <TableCell>Duration</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Start Date</TableCell>
                <TableCell>End Date</TableCell>
                <TableCell>Days Left</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {featured_products.length > 0 ? (
                featured_products.map((product) => {
                  const daysRemaining = differenceInDays(
                    new Date(product.end_date),
                    new Date()
                  );
                  const isExpiring =
                    daysRemaining <= 7 && daysRemaining > 0;

                  return (
                    <TableRow key={product.id}>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {product.product?.name}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {product.pharmacy?.store_name}
                      </TableCell>
                      <TableCell>
                        {product.duration_days} days
                      </TableCell>
                      <TableCell>{product.amount} ETB</TableCell>
                      <TableCell>
                        <Chip
                          label={product.status}
                          size="small"
                          color={
                            product.status === 'active'
                              ? 'success'
                              : product.status === 'pending'
                              ? 'warning'
                              : 'error'
                          }
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        {format(
                          new Date(product.start_date),
                          'MMM dd, yyyy'
                        )}
                      </TableCell>
                      <TableCell>
                        {format(
                          new Date(product.end_date),
                          'MMM dd, yyyy'
                        )}
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 500,
                            color: isExpiring
                              ? '#d32f2f'
                              : daysRemaining <= 0
                              ? '#9e9e9e'
                              : 'inherit',
                          }}
                        >
                          {daysRemaining > 0
                            ? `${daysRemaining}d`
                            : 'Expired'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Stack
                          direction="row"
                          spacing={0.5}
                          sx={{
                            display: 'flex',
                            gap: 1,
                          }}
                        >
                          <Button
                            size="small"
                            startIcon={<VisibilityIcon />}
                            onClick={() => handleViewDetails(product)}
                            sx={{ minWidth: 'auto' }}
                          >
                            View
                          </Button>
                          <Button
                            size="small"
                            color="error"
                            startIcon={<DeleteIcon />}
                            onClick={() => handleDeleteClick(product)}
                            sx={{ minWidth: 'auto' }}
                          >
                            Delete
                          </Button>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 3 }}>
                    <Typography color="textSecondary">
                      No featured products found
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Detail Dialog */}
      <Dialog open={openDetail} onClose={() => setOpenDetail(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Featured Product Details</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          {selectedProduct && (
            <Stack spacing={2}>
              <Box>
                <Typography variant="caption" color="textSecondary">
                  Product
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {selectedProduct.product?.name}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="textSecondary">
                  Pharmacy
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {selectedProduct.pharmacy?.store_name}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="textSecondary">
                  Amount Paid
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {selectedProduct.amount} ETB
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="textSecondary">
                  Featured Period
                </Typography>
                <Typography variant="body2">
                  {format(
                    new Date(selectedProduct.start_date),
                    'MMM dd, yyyy'
                  )}{' '}
                  -{' '}
                  {format(
                    new Date(selectedProduct.end_date),
                    'MMM dd, yyyy'
                  )}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="textSecondary">
                  Status
                </Typography>
                <Chip
                  label={selectedProduct.status}
                  size="small"
                  color={
                    selectedProduct.status === 'active'
                      ? 'success'
                      : selectedProduct.status === 'pending'
                      ? 'warning'
                      : 'error'
                  }
                  sx={{ mt: 0.5 }}
                />
              </Box>
              {selectedProduct.auto_renew && (
                <Chip
                  label="Auto-Renew Enabled"
                  size="small"
                  variant="outlined"
                />
              )}
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDetail(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={openDeleteConfirm}
        onClose={() => setOpenDeleteConfirm(false)}
      >
        <DialogTitle>Remove Featured Product</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to remove the featured status for "
            {selectedForDelete?.product?.name}"? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteConfirm(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirmDelete}
            color="error"
            variant="contained"
            loading={loading}
          >
            Remove
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AdminFeaturedProducts;
