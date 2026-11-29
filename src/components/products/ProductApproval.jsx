import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  CircularProgress
} from '@mui/material';
import {
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon
} from '@mui/icons-material';
import { fetchPendingProducts, approveProduct, rejectProduct } from '../../store/productSlice';
import LoadingSpinner from '../common/LoadingSpinner';
import StatusBadge from '../common/StatusBadge';
import ConfirmationModal from '../common/ConfirmationModal';
import OptimizedImage from '../common/OptimizedImage';
import { formatCurrency, formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

const ProductApproval = () => {
  const dispatch = useDispatch();
  const { pendingProducts, loading } = useSelector((state) => state.products);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [currentImageIndices, setCurrentImageIndices] = useState({});
  const [approveModalOpen, setApproveModalOpen] = useState(false);
  const [productToApprove, setProductToApprove] = useState(null);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [productToReject, setProductToReject] = useState(null);

  // Fetch pending products on mount
  useEffect(() => {
    dispatch(fetchPendingProducts());
  }, [dispatch]);

  const handleImageNext = (productId, totalImages) => {
    setCurrentImageIndices((prev) => ({
      ...prev,
      [productId]: ((prev[productId] || 0) + 1) % totalImages
    }));
  };

  const handleImagePrev = (productId, totalImages) => {
    setCurrentImageIndices((prev) => ({
      ...prev,
      [productId]: ((prev[productId] || 0) - 1 + totalImages) % totalImages
    }));
  };

  const handleApproveClick = (product) => {
    setProductToApprove(product);
    setApproveModalOpen(true);
  };

  const handleApproveConfirm = async () => {
    if (productToApprove) {
      try {
        await dispatch(approveProduct(productToApprove.id)).unwrap();
        toast.success(`Product "${productToApprove.name}" approved successfully`);
        setApproveModalOpen(false);
        setProductToApprove(null);
      } catch (error) {
        toast.error(error || 'Failed to approve product');
      }
    }
  };

  const handleApproveCancel = () => {
    setApproveModalOpen(false);
    setProductToApprove(null);
  };

  const handleRejectClick = (product) => {
    setProductToReject(product);
    setRejectModalOpen(true);
  };

  const handleRejectConfirm = async () => {
    if (!rejectReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    if (productToReject && rejectReason) {
      try {
        await dispatch(rejectProduct({ id: productToReject.id, reason: rejectReason })).unwrap();
        toast.success(`Product "${productToReject.name}" rejected`);
        setRejectModalOpen(false);
        setRejectReason('');
        setProductToReject(null);
      } catch (error) {
        toast.error(error || 'Failed to reject product');
      }
    }
  };

  const handleRejectCancel = () => {
    setRejectModalOpen(false);
    setRejectReason('');
    setProductToReject(null);
  };

  if (loading && pendingProducts.length === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h5" fontWeight="bold">
          Pending Approvals
        </Typography>
        <Chip 
          label={`${pendingProducts.length} Products Pending`} 
          color="warning" 
          variant="outlined" 
        />
      </Box>

      {pendingProducts.length === 0 ? (
        <Card sx={{ p: 4, textAlign: 'center', bgcolor: 'grey.50' }}>
          <Typography variant="h6" color="text.secondary">
            No products pending approval
          </Typography>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {pendingProducts.map((product) => {
            const images = product.images || [];
            const currentIndex = currentImageIndices[product.id] || 0;
            const currentImage = images[currentIndex] || '/placeholder-product.png';

            return (
              <Grid item xs={12} md={6} lg={4} key={product.id}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  {/* Image Carousel */}
                  <Box sx={{ position: 'relative', bgcolor: 'grey.100' }}>
                    <OptimizedImage
                      src={currentImage}
                      alt={product.name}
                      width="100%"
                      height={300}
                      loading="eager"
                      objectFit="cover"
                      fallbackSrc="/placeholder-product.png"
                      showSkeleton={true}
                    />
                    
                    {/* Image Navigation */}
                    {images.length > 1 && (
                      <>
                        <IconButton
                          sx={{
                            position: 'absolute',
                            left: 8,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            bgcolor: 'rgba(255, 255, 255, 0.8)',
                            '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.95)' }
                          }}
                          onClick={() => handleImagePrev(product.id, images.length)}
                          size="small"
                          aria-label="previous image"
                        >
                          <ChevronLeftIcon />
                        </IconButton>
                        <IconButton
                          sx={{
                            position: 'absolute',
                            right: 8,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            bgcolor: 'rgba(255, 255, 255, 0.8)',
                            '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.95)' }
                          }}
                          onClick={() => handleImageNext(product.id, images.length)}
                          size="small"
                          aria-label="next image"
                        >
                          <ChevronRightIcon />
                        </IconButton>
                        
                        {/* Image Indicator */}
                        <Box
                          sx={{
                            position: 'absolute',
                            bottom: 8,
                            left: '50%',
                            transform: 'translateX(-50%)',
                            bgcolor: 'rgba(0, 0, 0, 0.6)',
                            color: 'white',
                            px: 1.5,
                            py: 0.5,
                            borderRadius: 1,
                            fontSize: '0.75rem'
                          }}
                        >
                          {currentIndex + 1} / {images.length}
                        </Box>
                      </>
                    )}
                  
                  {/* Status Badge */}
                  <Box sx={{ position: 'absolute', top: 8, left: 8 }}>
                    <StatusBadge status={product.status} />
                  </Box>
                  </Box>

                {/* Product Details */}
                <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                  {/* Product Name */}
                  <Typography variant="h6" gutterBottom>
                    {product.name}
                  </Typography>

                  {/* Category */}
                  <Box sx={{ mb: 2 }}>
                    {/* <Typography variant="body2" color="text.secondary">
                      SKU: {product.sku}
                    </Typography> */}
                    {product.category && (
                      <Typography variant="body2" color="text.secondary">
                        Category: {product.category.name || product.category}
                      </Typography>
                    )}
                    {/* {product.brand && (
                      <Typography variant="body2" color="text.secondary">
                        Brand: {product.brand.name || product.brand}
                      </Typography>
                    )} */}
                  </Box>

                  {/* Description */}
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      mb: 2,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical'
                    }}
                  >
                    {product.description}
                  </Typography>

                  <Divider sx={{ my: 2 }} />

                  {/* Price and Stock */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Price
                      </Typography>
                      <Typography variant="h6" color="primary">
                        {formatCurrency(product.price)}
                      </Typography>
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
                      <Typography variant="body2" color="text.secondary">
                        Stock
                      </Typography>
                      <Typography variant="h6">
                        {product.quantity || 0}
                      </Typography>
                    </Box>
                  </Box>

                  {/* Seller Information */}
                  {product.seller && (
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" color="text.secondary">
                        Seller: {product.seller.businessName || product.seller.name || 'Unknown'}
                      </Typography>
                    </Box>
                  )}

                  {/* Submitted Date */}
                  <Typography variant="caption" color="text.secondary" sx={{ mb: 2 }}>
                    Submitted: {formatDate(product.createdAt || new Date())}
                  </Typography>

                  {/* Action Buttons */}
                  <Box sx={{ display: 'flex', gap: 1, mt: 'auto' }}>
                    <Button
                      variant="contained"
                      color="success"
                      startIcon={<CheckCircleIcon />}
                      onClick={() => handleApproveClick(product)}
                      fullWidth
                      aria-label={`Approve ${product.name}`}
                    >
                      Approve
                    </Button>
                    <Button
                      variant="outlined"
                      color="error"
                      startIcon={<CancelIcon />}
                      onClick={() => handleRejectClick(product)}
                      fullWidth
                      aria-label={`Reject ${product.name}`}
                    >
                      Reject
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>
      )}

      {/* Approve Confirmation Modal */}
      <ConfirmationModal
        open={approveModalOpen}
        title="Approve Product"
        message={`Are you sure you want to approve "${productToApprove?.name}"? The product will be made active and visible to customers. The seller will be notified of the approval.`}
        onConfirm={handleApproveConfirm}
        onCancel={handleApproveCancel}
        confirmText="Approve"
        cancelText="Cancel"
        severity="info"
      />

      {/* Reject Reason Modal */}
      <Dialog
        open={rejectModalOpen}
        onClose={handleRejectCancel}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Reject Product</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Please provide a reason for rejecting "{productToReject?.name}". This will be sent to the seller.
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Rejection Reason"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Enter the reason for rejection..."
            required
            aria-label="Rejection reason"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleRejectCancel}>Cancel</Button>
          <Button
            onClick={handleRejectConfirm}
            variant="contained"
            color="error"
            disabled={!rejectReason.trim()}
          >
            Reject Product
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ProductApproval;
