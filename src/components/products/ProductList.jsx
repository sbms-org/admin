import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  IconButton,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Chip,
  ToggleButtonGroup,
  ToggleButton,
  Menu,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress
} from '@mui/material';
import {
  GridView as GridViewIcon,
  ViewList as ViewListIcon,
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Star as StarIcon,
  StarBorder as StarBorderIcon,
  BarChart as BarChartIcon,
  Block as BlockIcon
} from '@mui/icons-material';
import { fetchProducts, fetchBrands, setFilters, clearFilters, deleteProduct, rejectProduct } from '../../store/productSlice';
import { fetchCategories } from '../../store/categorySlice';
import LoadingSpinner from '../common/LoadingSpinner';
import StatusBadge from '../common/StatusBadge';
import ConfirmationModal from '../common/ConfirmationModal';
import DataTable from '../common/DataTable';
import OptimizedImage from '../common/OptimizedImage';
import { formatCurrency } from '../../utils/formatters';
import { useDebounce } from '../../hooks/useDebounce';
import toast from 'react-hot-toast';

const ProductList = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { products, filters, loading, pagination } = useSelector((state) => state.products);
  const { categories } = useSelector((state) => state.categories);
  const { brands } = useSelector((state) => state.products);

  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [searchTerm, setSearchTerm] = useState('');
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [productToReject, setProductToReject] = useState(null);
  const [isSubmittingReject, setIsSubmittingReject] = useState(false);
  const debouncedSearch = useDebounce(searchTerm, 500);

  // Fetch initial data
  useEffect(() => {
    dispatch(fetchProducts());
    dispatch(fetchCategories());
    dispatch(fetchBrands());
  }, [dispatch]);

  // Fetch products when filters or search changes
  useEffect(() => {
    const params = {
      ...filters,
      search: debouncedSearch || undefined
    };
    dispatch(fetchProducts(params));
  }, [dispatch, filters, debouncedSearch]);

  const handleViewModeChange = (event, newMode) => {
    if (newMode !== null) {
      setViewMode(newMode);
    }
  };

  const handleFilterChange = (filterName, value) => {
    dispatch(setFilters({ [filterName]: value }));
  };

  const handleClearFilters = () => {
    dispatch(clearFilters());
    setSearchTerm('');
  };

  const handleMenuOpen = (event, product) => {
    setAnchorEl(event.currentTarget);
    setSelectedProduct(product);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedProduct(null);
  };

  const handleDeleteClick = (product) => {
    setSelectedProduct(product);
    setDeleteModalOpen(true);
    handleMenuClose();
  };

  const handleDeleteConfirm = async () => {
    try {
      await dispatch(deleteProduct(selectedProduct.id)).unwrap();
      toast.success('Product deleted successfully');
      setDeleteModalOpen(false);
      setSelectedProduct(null);
    } catch (error) {
      toast.error(error || 'Failed to delete product');
    }
  };

  const handleDeleteCancel = () => {
    setDeleteModalOpen(false);
    setSelectedProduct(null);
  };

  const handleRejectClick = (product) => {
    setProductToReject(product);
    setRejectReason('');
    setRejectModalOpen(true);
    handleMenuClose();
  };

  const handleRejectConfirm = async () => {
    if (!rejectReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    if (productToReject && rejectReason) {
      setIsSubmittingReject(true);
      try {
        await dispatch(rejectProduct({ id: productToReject.id, reason: rejectReason })).unwrap();
        toast.success(`Product "${productToReject.name}" rejected`);
        setRejectModalOpen(false);
        setRejectReason('');
        setProductToReject(null);
      } catch (error) {
        toast.error(error || 'Failed to reject product');
      } finally {
        setIsSubmittingReject(false);
      }
    }
  };

  const handleRejectCancel = () => {
    if (isSubmittingReject) return;
    setRejectModalOpen(false);
    setRejectReason('');
    setProductToReject(null);
  };

  const handleEdit = (product) => {
    setSelectedProduct(product);
    setProductFormMode('edit');
    setProductFormOpen(true);
    handleMenuClose();
  };

  const handleViewAnalytics = (product) => {
    navigate(`/products/${product.id}/analytics`);
    handleMenuClose();
  };

  // Flatten categories for dropdown
  const flattenCategories = (cats, level = 0) => {
    let result = [];
    cats.forEach((cat) => {
      result.push({ ...cat, level });
      if (cat.children && cat.children.length > 0) {
        result = result.concat(flattenCategories(cat.children, level + 1));
      }
    });
    return result;
  };

  const flatCategories = flattenCategories(categories);

  // Active filters count
  const activeFiltersCount = Object.values(filters).filter(v => v !== null).length;

  if (loading && products.length === 0) {
    return <LoadingSpinner />;
  }

  return (
    <Box>
      <Typography variant="h5" component="h2" sx={{ mb: 3 }}>
        Products
      </Typography>

      {/* Filters Section */}
      <Box sx={{ mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          {/* Search */}
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Search products"
            />
          </Grid>

          {/* Category Filter */}
          <Grid item xs={12} sm={6} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Category</InputLabel>
              <Select
                value={filters.category || ''}
                onChange={(e) => handleFilterChange('category', e.target.value || null)}
                label="Category"
              >
                <MenuItem value="">All Categories</MenuItem>
                {flatCategories.map((cat) => (
                  <MenuItem key={cat.id} value={cat.id}>
                    {'—'.repeat(cat.level)} {cat.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Brand Filter */}
          {/* <Grid item xs={12} sm={6} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Brand</InputLabel>
              <Select
                value={filters.brand || ''}
                onChange={(e) => handleFilterChange('brand', e.target.value || null)}
                label="Brand"
              >
                <MenuItem value="">All Brands</MenuItem>
                {brands.map((brand) => (
                  <MenuItem key={brand.id} value={brand.id}>
                    {brand.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid> */}

          {/* Status Filter */}
          {/* <Grid item xs={12} sm={6} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Status</InputLabel>
              <Select
                value={filters.status || ''}
                onChange={(e) => handleFilterChange('status', e.target.value || null)}
                label="Status"
              >
                <MenuItem value="">All Status</MenuItem>
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="inactive">Inactive</MenuItem>
                <MenuItem value="out_of_stock">Out of Stock</MenuItem>
              </Select>
            </FormControl>
          </Grid> */}

          {/* Featured Filter */}
          <Grid item xs={12} sm={6} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>Featured</InputLabel>
              <Select
                value={filters.featured === null ? '' : filters.featured.toString()}
                onChange={(e) => handleFilterChange('featured', e.target.value === '' ? null : e.target.value === 'true')}
                label="Featured"
              >
                <MenuItem value="">All Products</MenuItem>
                <MenuItem value="true">Featured Only</MenuItem>
                <MenuItem value="false">Non-Featured</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* View Toggle */}
          <Grid item xs={12} md={1}>
            <ToggleButtonGroup
              value={viewMode}
              exclusive
              onChange={handleViewModeChange}
              aria-label="view mode"
              size="small"
              fullWidth
            >
              <ToggleButton value="grid" aria-label="grid view">
                <Tooltip title="Grid View">
                  <GridViewIcon />
                </Tooltip>
              </ToggleButton>
              <ToggleButton value="list" aria-label="list view">
                <Tooltip title="List View">
                  <ViewListIcon />
                </Tooltip>
              </ToggleButton>
            </ToggleButtonGroup>
          </Grid>
        </Grid>

        {/* Active Filters Chips */}
        {activeFiltersCount > 0 && (
          <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Active Filters:
            </Typography>
            {filters.category && (
              <Chip
                label={`Category: ${flatCategories.find(c => c.id === filters.category)?.name}`}
                onDelete={() => handleFilterChange('category', null)}
                size="small"
              />
            )}
            {filters.brand && (
              <Chip
                label={`Brand: ${brands.find(b => b.id === filters.brand)?.name}`}
                onDelete={() => handleFilterChange('brand', null)}
                size="small"
              />
            )}
            {filters.status && (
              <Chip
                label={`Status: ${filters.status}`}
                onDelete={() => handleFilterChange('status', null)}
                size="small"
              />
            )}
            {filters.featured !== null && (
              <Chip
                label={`Featured: ${filters.featured ? 'Yes' : 'No'}`}
                onDelete={() => handleFilterChange('featured', null)}
                size="small"
              />
            )}
            <Chip
              label="Clear All"
              onClick={handleClearFilters}
              size="small"
              color="primary"
              variant="outlined"
            />
          </Box>
        )}
      </Box>

      {/* Products Display */}
      {viewMode === 'grid' ? (
        <Grid container spacing={3}>
          {products.length === 0 ? (
            <Grid item xs={12}>
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <Typography variant="h6" color="text.secondary">
                  No products found
                </Typography>
              </Box>
            </Grid>
          ) : (
            products.map((product) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={product.id}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <Box sx={{ position: 'relative' }}>
                    {(() => {
                      let imagePath = '/placeholder-product.png';
                      try {
                        const imgs = typeof product.images === 'string' ? JSON.parse(product.images) : product.images;
                        if (Array.isArray(imgs) && imgs.length > 0) {
                          imagePath = imgs[0];
                        } else if (typeof imgs === 'string' && imgs.length > 0) {
                          imagePath = imgs;
                        }
                      } catch (e) {
                        console.error('Error parsing images for product:', product.id, e);
                      }
                      return (
                        <OptimizedImage
                          src={imagePath}
                          alt={product.name}
                          width="100%"
                          height={200}
                          objectFit="cover"
                        />
                      );
                    })()}
                    {product.featured && (
                      <Chip
                        icon={<StarIcon />}
                        label="Featured"
                        color="warning"
                        size="small"
                        sx={{ position: 'absolute', top: 8, left: 8 }}
                      />
                    )}
                    <IconButton
                      sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'background.paper' }}
                      size="small"
                      onClick={(e) => handleMenuOpen(e, product)}
                      aria-label="product actions"
                    >
                      <MoreVertIcon />
                    </IconButton>
                  </Box>
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Typography variant="h6" gutterBottom noWrap>
                      {product.name}
                    </Typography>
                    {/* <Typography variant="body2" color="text.secondary" gutterBottom>
                      SKU: {product.sku}
                    </Typography> */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography variant="h6" color="primary">
                        {formatCurrency(product.price)}
                      </Typography>
                      <StatusBadge status={product.approval_status} />
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                      Stock: {product.quantity || 0} units
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                      Seller: {product.sellers?.store_name || 'N/A'}
                    </Typography>
                    {product.approval_status !== 'rejected' && (
                      <Box sx={{ mt: 1.5, display: 'flex', justifyContent: 'flex-end' }}>
                        <Button
                          size="small"
                          color="error"
                          variant="outlined"
                          startIcon={<BlockIcon fontSize="small" />}
                          onClick={() => handleRejectClick(product)}
                        >
                          Reject
                        </Button>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))
          )}
        </Grid>
      ) : (
        <DataTable
          columns={[
            {
              id: 'image',
              label: 'Image',
              width: 70,
              render: (row) => (
                <Box>
                  {(() => {
                    let imagePath = '/placeholder-product.png';
                    try {
                      const imgs = typeof row.images === 'string' ? JSON.parse(row.images) : row.images;
                      if (Array.isArray(imgs) && imgs.length > 0) {
                        imagePath = imgs[0];
                      } else if (typeof imgs === 'string' && imgs.length > 0) {
                        imagePath = imgs;
                      }
                    } catch (e) {
                      console.error('Error parsing images for product:', row.id, e);
                    }
                    return (
                      <OptimizedImage
                        src={imagePath}
                        alt={row.name}
                        width={40}
                        height={40}
                        objectFit="cover"
                        sx={{ 
                          borderRadius: '50%',
                          border: '1px solid',
                          borderColor: 'divider'
                        }}
                      />
                    );
                  })()}
                </Box>
              )
            },
            { id: 'name', label: 'Name', flex: 1 },
            // { id: 'sku', label: 'SKU', width: 120 },
            {
              id: 'price',
              label: 'Price',
              width: 120,
              render: (row) => formatCurrency(row.price)
            },
            {
              id: 'seller',
              label: 'Seller',
              width: 150,
              render: (row) => row.sellers?.store_name || 'N/A'
            },
            {
              id: 'stock',
              label: 'Stock',
              width: 100,
              render: (row) => `${row.quantity || 0} units`
            },
            {
              id: 'status',
              label: 'Status',
              width: 120,
              render: (row) => <StatusBadge status={row.approval_status} />
            },
            {
              id: 'featured',
              label: 'Featured',
              width: 100,
              render: (row) => row.featured ? <StarIcon color="warning" /> : <StarBorderIcon />
            },
            {
              id: 'actions',
              label: 'Actions',
              width: 120,
              render: (row) => (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  {row.approval_status !== 'rejected' && (
                    <Tooltip title="Reject Product">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleRejectClick(row)}
                        aria-label="reject product"
                      >
                        <BlockIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                  <IconButton
                    size="small"
                    onClick={(e) => handleMenuOpen(e, row)}
                    aria-label="product actions"
                  >
                    <MoreVertIcon fontSize="small" />
                  </IconButton>
                </Box>
              )
            }
          ]}
          data={products}
          loading={loading}
          pagination={pagination}
          onPageChange={(page) => dispatch(fetchProducts({ ...filters, page }))}
          onRowsPerPageChange={(limit) => dispatch(fetchProducts({ ...filters, limit, page: 1 }))}
        />
      )}

      {/* Actions Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => handleEdit(selectedProduct)}>
          <ListItemIcon>
            <EditIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Edit</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => handleViewAnalytics(selectedProduct)}>
          <ListItemIcon>
            <BarChartIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>View Analytics</ListItemText>
        </MenuItem>
        {selectedProduct?.approval_status !== 'rejected' && (
          <MenuItem onClick={() => handleRejectClick(selectedProduct)}>
            <ListItemIcon>
              <BlockIcon fontSize="small" color="error" />
            </ListItemIcon>
            <ListItemText sx={{ color: 'error.main' }}>Reject Product</ListItemText>
          </MenuItem>
        )}
        <MenuItem onClick={() => handleDeleteClick(selectedProduct)}>
          <ListItemIcon>
            <DeleteIcon fontSize="small" color="error" />
          </ListItemIcon>
          <ListItemText sx={{ color: 'error.main' }}>Delete</ListItemText>
        </MenuItem>
      </Menu>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        open={deleteModalOpen}
        title="Delete Product"
        message={`Are you sure you want to delete "${selectedProduct?.name}"? This action cannot be undone.`}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        confirmText="Delete"
        cancelText="Cancel"
        severity="error"
      />

      {/* Reject Product Modal */}
      <Dialog
        open={rejectModalOpen}
        onClose={handleRejectCancel}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 1 }}>
          <BlockIcon color="error" /> Reject Product
        </DialogTitle>
        <DialogContent dividers>
          {productToReject && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle1" fontWeight="600">
                {productToReject.name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Seller: {productToReject.sellers?.store_name || 'N/A'}
              </Typography>
            </Box>
          )}
          <TextField
            autoFocus
            margin="dense"
            label="Reason for Rejection"
            placeholder="Provide a detailed reason for rejecting this product to notify the seller..."
            type="text"
            fullWidth
            multiline
            rows={4}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            required
            disabled={isSubmittingReject}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={handleRejectCancel} disabled={isSubmittingReject}>
            Cancel
          </Button>
          <Button
            onClick={handleRejectConfirm}
            color="error"
            variant="contained"
            disabled={!rejectReason.trim() || isSubmittingReject}
            startIcon={isSubmittingReject ? <CircularProgress size={20} color="inherit" /> : <BlockIcon />}
          >
            {isSubmittingReject ? 'Rejecting...' : 'Reject Product'}
          </Button>
        </DialogActions>
      </Dialog>

    </Box>
  );
};

export default ProductList;
