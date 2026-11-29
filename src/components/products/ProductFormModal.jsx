import React, { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Box,
  Typography,
  Divider,
  Switch,
  FormControlLabel,
  IconButton,
  Chip
} from '@mui/material';
import { Close as CloseIcon, Add as AddIcon, CloudUpload as UploadIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { useSelector, useDispatch } from 'react-redux';
import { useDropzone } from 'react-dropzone';
import { createProduct, updateProduct, fetchProducts } from '../../store/productSlice';
import VariantManager from './VariantManager';
import ConfirmationModal from '../common/ConfirmationModal';
import LoadingSpinner from '../common/LoadingSpinner';
import { showToast } from '../../utils/toast';

/**
 * ProductFormModal Component
 * Modal for creating and editing products with variant support
 * 
 * Features:
 * - Product basic information form
 * - Variant management integration
 * - Add variants to existing products
 * - Form validation
 * - Batch save functionality
 */
const ProductFormModal = ({ open, onClose, product, mode = 'create' }) => {
  const dispatch = useDispatch();
  const { categories } = useSelector((state) => state.categories);
  const { brands } = useSelector((state) => state.products);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category_id: '',
    price: '',
    stock: '',
    expiry_date: '',
    status: 'active',
    featured: false,
    images: [] // Current URLs or previews
  });

  // Image upload state
  const [newImages, setNewImages] = useState([]); // File objects for upload
  const [imagePreviews, setImagePreviews] = useState([]); // Previews for new images

  // Variant state
  const [hasVariants, setHasVariants] = useState(false);
  const [variantData, setVariantData] = useState(null);
  const [showAddVariantsConfirmation, setShowAddVariantsConfirmation] = useState(false);

  // UI state
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize form data when product changes
  useEffect(() => {
    if (product && mode === 'edit') {
      setFormData({
        name: product.name || '',
        description: product.description || '',
        category_id: product.category_id || '',
        price: product.price || '',
        stock: product.quantity || '',
        expiry_date: product.expiry_date ? product.expiry_date.split('T')[0] : '',
        status: product.status || 'active',
        featured: product.featured || false,
        images: product.images || []
      });
      setHasVariants(product.has_variants || false);
    } else {
      // Reset form for create mode
      setFormData({
        name: '',
        description: '',
        category_id: '',
        price: '',
        stock: '',
        expiry_date: '',
        status: 'active',
        featured: false,
        images: []
      });
      setHasVariants(false);
    }
    setVariantData(null);
    setErrors({});
    setNewImages([]);
    setImagePreviews([]);
  }, [product, mode, open]);

  // Handle image drop
  const onDrop = useCallback((acceptedFiles) => {
    const files = acceptedFiles.map(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews(prev => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
      return file;
    });
    setNewImages(prev => [...prev, ...files]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp']
    },
    multiple: true
  });

  const removeImage = (index, isNew = false) => {
    if (isNew) {
      setNewImages(prev => prev.filter((_, i) => i !== index));
      setImagePreviews(prev => prev.filter((_, i) => i !== index));
    } else {
      setFormData(prev => ({
        ...prev,
        images: prev.images.filter((_, i) => i !== index)
      }));
    }
  };

  // Handle form field changes
  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Product name is required';
    }

    if (!formData.category_id) {
      newErrors.category_id = 'Category is required';
    }

    if (!hasVariants) {
      // Validate price and stock only if no variants
      if (!formData.price || parseFloat(formData.price) <= 0) {
        newErrors.price = 'Valid price is required';
      }

      if (!formData.stock || parseInt(formData.stock) < 0) {
        newErrors.stock = 'Valid stock quantity is required';
      }
    }

    if (!formData.sku.trim()) {
      newErrors.sku = 'SKU is required';
    }

    // Validate variants if enabled
    if (hasVariants && variantData) {
      if (!variantData.combinations || variantData.combinations.length === 0) {
        newErrors.variants = 'At least one variant combination is required';
      } else {
        const activeVariants = variantData.combinations.filter(c => c.is_active);
        if (activeVariants.length === 0) {
          newErrors.variants = 'At least one active variant is required';
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle variant data save from VariantManager
  const handleVariantSave = (data) => {
    setVariantData(data);
    // Clear variant errors
    if (errors.variants) {
      setErrors(prev => ({ ...prev, variants: null }));
    }
  };

  // Handle "Add Variants" button click
  const handleAddVariantsClick = () => {
    if (mode === 'edit' && product && !product.has_variants) {
      setShowAddVariantsConfirmation(true);
    } else {
      setHasVariants(true);
    }
  };

  // Confirm adding variants to existing product
  const handleConfirmAddVariants = () => {
    setHasVariants(true);
    setShowAddVariantsConfirmation(false);
    showToast.info('Configure variant options below. The current price and stock will be migrated to the first variant.');
  };

  // Handle form submission
  const handleSubmit = async () => {
    if (!validateForm()) {
      showToast.error('Please fix the errors in the form');
      return;
    }

    setIsSubmitting(true);

    try {
      const submitData = new FormData();
      submitData.append('name', formData.name);
      submitData.append('description', formData.description);
      submitData.append('category_id', formData.category_id);
      if (formData.brand_id) submitData.append('brand_id', formData.brand_id);

      if (!hasVariants) {
        submitData.append('price', formData.price);
        submitData.append('stock', formData.stock);
      }

      if (formData.expiry_date) submitData.append('expiry_date', formData.expiry_date);
      submitData.append('status', formData.status);
      submitData.append('featured', formData.featured);
      submitData.append('has_variants', hasVariants);

      // Add existing images that were kept
      if (formData.images && formData.images.length > 0) {
        submitData.append('existingImages', JSON.stringify(formData.images));
      }

      // Add new images to upload
      newImages.forEach(image => {
        submitData.append('images', image);
      });

      if (hasVariants && variantData) {
        submitData.append('variants', JSON.stringify(variantData));
      }

      if (mode === 'create') {
        await dispatch(createProduct(submitData)).unwrap();
        showToast.success('Product created successfully');
      } else {
        await dispatch(updateProduct({ id: product.id, data: submitData })).unwrap();
        showToast.success('Product updated successfully');
      }

      onClose(true);
    } catch (error) {
      console.error('Error saving product:', error);
      showToast.error(error || `Failed to ${mode === 'create' ? 'create' : 'update'} product`);
    } finally {
      setIsSubmitting(false);
    }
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

  return (
    <>
      <Dialog
        open={open}
        onClose={() => !isSubmitting && onClose(false)}
        maxWidth="lg"
        fullWidth
        aria-labelledby="product-form-dialog-title"
      >
        <DialogTitle id="product-form-dialog-title">
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h6">
              {mode === 'create' ? 'Create New Product' : 'Edit Product'}
            </Typography>
            <IconButton
              edge="end"
              onClick={() => !isSubmitting && onClose(false)}
              aria-label="close"
              disabled={isSubmitting}
            >
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent dividers>
          {isSubmitting ? (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight={400}>
              <LoadingSpinner />
            </Box>
          ) : (
            <Box>
              {mode === 'edit' && product?.sellers?.store_name && (
                <Box sx={{ mb: 2, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Seller
                  </Typography>
                  <Typography variant="body1" fontWeight={500}>
                    {product.sellers.store_name}
                  </Typography>
                </Box>
              )}

              {/* Basic Information Section */}
              <Typography variant="h6" gutterBottom>
                Basic Information
              </Typography>
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Product Name"
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    error={Boolean(errors.name)}
                    helperText={errors.name}
                    required
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Description"
                    value={formData.description}
                    onChange={(e) => handleChange('description', e.target.value)}
                    multiline
                    rows={4}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth error={Boolean(errors.category_id)} required>
                    <InputLabel>Category</InputLabel>
                    <Select
                      value={formData.category_id}
                      onChange={(e) => handleChange('category_id', e.target.value)}
                      label="Category"
                    >
                      {flatCategories.map((cat) => (
                        <MenuItem key={cat.id} value={cat.id}>
                          {'—'.repeat(cat.level)} {cat.name}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.category_id && <FormHelperText>{errors.category_id}</FormHelperText>}
                  </FormControl>
                </Grid>

                {/* <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Brand</InputLabel>
                    <Select
                      value={formData.brand_id}
                      onChange={(e) => handleChange('brand_id', e.target.value)}
                      label="Brand"
                    >
                      <MenuItem value="">None</MenuItem>
                      {brands.map((brand) => (
                        <MenuItem key={brand.id} value={brand.id}>
                          {brand.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid> */}

                {/* <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="SKU"
                    value={formData.sku}
                    onChange={(e) => handleChange('sku', e.target.value)}
                    error={Boolean(errors.sku)}
                    helperText={errors.sku}
                    required
                  />
                </Grid> */}

                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Status</InputLabel>
                    <Select
                      value={formData.status}
                      onChange={(e) => handleChange('status', e.target.value)}
                      label="Status"
                    >
                      <MenuItem value="active">Active</MenuItem>
                      <MenuItem value="inactive">Inactive</MenuItem>
                      <MenuItem value="out_of_stock">Out of Stock</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                {!hasVariants && (
                  <>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Price"
                        type="number"
                        value={formData.price}
                        onChange={(e) => handleChange('price', e.target.value)}
                        error={Boolean(errors.price)}
                        helperText={errors.price}
                        required
                        InputProps={{
                          startAdornment: <Typography sx={{ mr: 1 }}>ETB</Typography>
                        }}
                      />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Stock Quantity"
                        type="number"
                        value={formData.stock}
                        onChange={(e) => handleChange('stock', e.target.value)}
                        error={Boolean(errors.stock)}
                        helperText={errors.stock}
                        required
                      />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Expiry Date"
                        type="date"
                        value={formData.expiry_date}
                        onChange={(e) => handleChange('expiry_date', e.target.value)}
                        InputLabelProps={{
                          shrink: true,
                        }}
                      />
                    </Grid>
                  </>
                )}

                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.featured}
                        onChange={(e) => handleChange('featured', e.target.checked)}
                      />
                    }
                    label="Featured Product"
                  />
                </Grid>
              </Grid>

              {/* Image Section */}
              <Typography variant="h6" gutterBottom>
                Product Images
              </Typography>
              <Box sx={{ mb: 3 }}>
                <Grid container spacing={2}>
                  {/* Existing Images */}
                  {formData.images.map((url, index) => (
                    <Grid item key={`existing-${index}`} xs={6} sm={4} md={2}>
                      <Box sx={{ position: 'relative', pt: '100%' }}>
                        <Box
                          component="img"
                          src={url}
                          sx={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            borderRadius: 1
                          }}
                        />
                        <IconButton
                          size="small"
                          sx={{ position: 'absolute', top: 4, right: 4, bgcolor: 'rgba(255,255,255,0.8)' }}
                          onClick={() => removeImage(index, false)}
                        >
                          <DeleteIcon fontSize="small" color="error" />
                        </IconButton>
                      </Box>
                    </Grid>
                  ))}

                  {/* New Image Previews */}
                  {imagePreviews.map((url, index) => (
                    <Grid item key={`new-${index}`} xs={6} sm={4} md={2}>
                      <Box sx={{ position: 'relative', pt: '100%' }}>
                        <Box
                          component="img"
                          src={url}
                          sx={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            borderRadius: 1,
                            border: '2px solid',
                            borderColor: 'primary.main'
                          }}
                        />
                        <IconButton
                          size="small"
                          sx={{ position: 'absolute', top: 4, right: 4, bgcolor: 'rgba(255,255,255,0.8)' }}
                          onClick={() => removeImage(index, true)}
                        >
                          <DeleteIcon fontSize="small" color="error" />
                        </IconButton>
                      </Box>
                    </Grid>
                  ))}

                  {/* Dropzone */}
                  <Grid item xs={6} sm={4} md={2}>
                    <Box
                      {...getRootProps()}
                      sx={{
                        pt: '100%',
                        position: 'relative',
                        border: '2px dashed',
                        borderColor: isDragActive ? 'primary.main' : 'divider',
                        borderRadius: 1,
                        cursor: 'pointer',
                        bgcolor: isDragActive ? 'action.hover' : 'background.paper',
                        '&:hover': { bgcolor: 'action.hover' }
                      }}
                    >
                      <input {...getInputProps()} />
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: '100%',
                          height: '100%',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <UploadIcon color="action" />
                        <Typography variant="caption">Upload</Typography>
                      </Box>
                    </Box>
                  </Grid>
                </Grid>
              </Box>

              <Divider sx={{ my: 3 }} />

              {/* Variant Section */}
              <Box>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="h6">
                    Product Variants
                  </Typography>
                  {!hasVariants && (
                    <Button
                      variant="outlined"
                      startIcon={<AddIcon />}
                      onClick={handleAddVariantsClick}
                    >
                      Add Variants
                    </Button>
                  )}
                </Box>

                {hasVariants ? (
                  <Box>
                    {mode === 'edit' && product && !product.has_variants && (
                      <Box sx={{ mb: 2, p: 2, bgcolor: 'info.lighter', borderRadius: 1 }}>
                        <Typography variant="body2" color="info.main">
                          <strong>Note:</strong> Adding variants will restructure this product.
                          The current price (ETB {formData.price}) and stock ({formData.quantity} units)
                          will be migrated to the first variant combination.
                        </Typography>
                      </Box>
                    )}

                    <VariantManager
                      productId={product?.id}
                      categoryId={formData.category_id}
                      onSave={handleVariantSave}
                      initialData={product?.variant_data}
                    />

                    {errors.variants && (
                      <Typography color="error" variant="body2" sx={{ mt: 1 }}>
                        {errors.variants}
                      </Typography>
                    )}
                  </Box>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    This product does not have variants. Click "Add Variants" to configure
                    multiple options like size, color, or storage capacity.
                  </Typography>
                )}
              </Box>
            </Box>
          )}
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => onClose(false)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={isSubmitting}
          >
            {mode === 'create' ? 'Create Product' : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Confirmation Dialog for Adding Variants */}
      <ConfirmationModal
        open={showAddVariantsConfirmation}
        title="Add Variants to Product"
        message={
          <Box>
            <Typography gutterBottom>
              Adding variants will restructure this product:
            </Typography>
            <Box component="ul" sx={{ mt: 1, pl: 2 }}>
              <li>
                <Typography variant="body2">
                  Current price (ETB {formData.price}) and stock ({formData.stock} units)
                  will be migrated to the first variant
                </Typography>
              </li>
              <li>
                <Typography variant="body2">
                  You'll be able to configure multiple variant options (size, color, etc.)
                </Typography>
              </li>
              <li>
                <Typography variant="body2">
                  Each variant combination will have its own price and stock
                </Typography>
              </li>
            </Box>
            <Typography variant="body2" sx={{ mt: 2 }}>
              Do you want to continue?
            </Typography>
          </Box>
        }
        onConfirm={handleConfirmAddVariants}
        onCancel={() => setShowAddVariantsConfirmation(false)}
        confirmText="Add Variants"
        cancelText="Cancel"
      />
    </>
  );
};

ProductFormModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  product: PropTypes.object,
  mode: PropTypes.oneOf(['create', 'edit'])
};

export default ProductFormModal;
