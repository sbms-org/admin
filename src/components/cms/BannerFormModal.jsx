import { useState, useCallback, useEffect } from 'react';
import PropTypes from 'prop-types';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Box,
  Typography,
  Switch,
  FormControlLabel,
  Grid,
  Paper,
  IconButton,
  Alert
} from '@mui/material';
import { Close as CloseIcon, CloudUpload as UploadIcon } from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { bannerSchema } from '../../utils/validators';
import { showToast } from '../../utils/toast';

/**
 * BannerFormModal Component
 * Modal form for creating and editing banners with image upload and cropping
 * 
 * @param {Object} props - Component props
 * @param {boolean} props.open - Whether the modal is open
 * @param {Object} props.banner - Banner data for editing (null for creating)
 * @param {Function} props.onClose - Callback when modal is closed
 * @param {Function} props.onSave - Callback when banner is saved
 */
const BannerFormModal = ({ open, banner, onClose, onSave, promotions = [] }) => {
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const isEditMode = Boolean(banner);

  // Form setup with validation
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(bannerSchema),
    defaultValues: {
      title: '',
      promotion_id: '',
      linkType: 'url',
      linkValue: '',
      position: 'home_main',
      sortOrder: 0,
      startDate: new Date().toISOString().split('T')[0],
      endDate: '',
      status: 'active'
    }
  });

  const linkType = watch('linkType');

  // Load banner data when editing
  useEffect(() => {
    if (banner && open) {
      reset({
        title: banner.title || '',
        promotion_id: banner.promotion_id || '',
        linkType: banner.linkType || 'url',
        linkValue: banner.linkValue || '',
        position: banner.position || 'home_main',
        sortOrder: banner.sortOrder || 0,
        startDate: banner.startDate ? new Date(banner.startDate).toISOString().split('T')[0] : '',
        endDate: banner.endDate ? new Date(banner.endDate).toISOString().split('T')[0] : '',
        status: banner.status || 'active'
      });
      setImagePreview(banner.image || null);
      setImageFile(null);
    } else if (!banner && open) {
      reset({
        title: '',
        promotion_id: '',
        linkType: 'url',
        linkValue: '',
        position: 'home_main',
        sortOrder: 0,
        startDate: new Date().toISOString().split('T')[0],
        endDate: '',
        status: 'active'
      });
      setImagePreview(null);
      setImageFile(null);
    }
  }, [banner, open, reset]);

  // Handle image drop
  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        showToast.error('Image size must be less than 5MB');
        return;
      }

      // Validate file type
      if (!file.type.startsWith('image/')) {
        showToast.error('Please upload an image file');
        return;
      }

      setImageFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);

      // Set image in form (for validation)
      setValue('image', file, { shouldValidate: true });
    }
  }, [setValue]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp']
    },
    multiple: false,
    maxSize: 5 * 1024 * 1024
  });

  // Handle form submission
  const onSubmit = async (data) => {
    // Validate image for new banners
    if (!isEditMode && !imageFile) {
      showToast.error('Please upload an image');
      return;
    }

    try {
      setSubmitting(true);

      // Prepare form data
      const formData = new FormData();
      formData.append('title', data.title);
      formData.append('linkType', data.linkType);
      formData.append('linkValue', data.linkValue);
      formData.append('position', data.position);
      formData.append('sortOrder', data.sortOrder);
      formData.append('startDate', data.startDate);
      if (data.endDate) {
        formData.append('endDate', data.endDate);
      }
      formData.append('status', data.status);
      if (data.promotion_id) {
        formData.append('promotion_id', data.promotion_id);
      }

      // Add image if new file is uploaded
      if (imageFile) {
        formData.append('image', imageFile);
      }

      // Call onSave callback
      await onSave(formData, banner?.id);

      // Reset form and close modal
      handleClose();
    } catch (error) {
      console.error('Error saving banner:', error);
      showToast.error(error.message || 'Failed to save banner');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle modal close
  const handleClose = () => {
    if (!submitting) {
      reset();
      setImagePreview(null);
      setImageFile(null);
      onClose();
    }
  };

  // Remove image
  const handleRemoveImage = () => {
    setImagePreview(null);
    setImageFile(null);
    setValue('image', null);
  };

  // Position options
  const positionOptions = [
    { value: 'home_main', label: 'Home Main' },
    { value: 'home_sidebar', label: 'Home Sidebar' },
    { value: 'category_top', label: 'Category Top' },
    { value: 'product_sidebar', label: 'Product Sidebar' }
  ];

  // Link type options
  const linkTypeOptions = [
    { value: 'url', label: 'External URL' },
    { value: 'product', label: 'Product' },
    { value: 'category', label: 'Category' }
  ];

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        component: 'form',
        onSubmit: handleSubmit(onSubmit)
      }}
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">
            {isEditMode ? 'Edit Banner' : 'Add New Banner'}
          </Typography>
          <IconButton
            edge="end"
            color="inherit"
            onClick={handleClose}
            aria-label="close"
            disabled={submitting}
          >
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent dividers>
        <Grid container spacing={3}>
          {/* Title */}
          <Grid item xs={12}>
            <Controller
              name="title"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Banner Title"
                  fullWidth
                  required
                  error={!!errors.title}
                  helperText={errors.title?.message}
                  disabled={submitting}
                />
              )}
            />
          </Grid>

          {/* Image Upload */}
          <Grid item xs={12}>
            <Typography variant="subtitle2" gutterBottom>
              Banner Image {!isEditMode && <span style={{ color: 'red' }}>*</span>}
            </Typography>
            
            {imagePreview ? (
              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  position: 'relative',
                  backgroundColor: 'background.default'
                }}
              >
                <Box
                  component="img"
                  src={imagePreview}
                  alt="Banner preview"
                  sx={{
                    width: '100%',
                    height: 'auto',
                    maxHeight: 300,
                    objectFit: 'contain',
                    borderRadius: 1
                  }}
                />
                <Button
                  variant="outlined"
                  color="error"
                  size="small"
                  onClick={handleRemoveImage}
                  disabled={submitting}
                  sx={{ mt: 2 }}
                >
                  Remove Image
                </Button>
              </Paper>
            ) : (
              <Paper
                {...getRootProps()}
                variant="outlined"
                sx={{
                  p: 4,
                  textAlign: 'center',
                  cursor: 'pointer',
                  backgroundColor: isDragActive ? 'action.hover' : 'background.default',
                  border: isDragActive ? '2px dashed' : '1px dashed',
                  borderColor: isDragActive ? 'primary.main' : 'divider',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    backgroundColor: 'action.hover',
                    borderColor: 'primary.main'
                  }
                }}
              >
                <input {...getInputProps()} />
                <UploadIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                <Typography variant="body1" gutterBottom>
                  {isDragActive ? 'Drop the image here' : 'Drag & drop an image here, or click to select'}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Supported formats: JPEG, PNG, GIF, WebP (Max 5MB)
                </Typography>
              </Paper>
            )}
            {errors.image && (
              <FormHelperText error sx={{ mt: 1 }}>
                {errors.image.message}
              </FormHelperText>
            )}
          </Grid>

          {/* Promotion Assignment */}
          {promotions.length > 0 && (
            <Grid item xs={12}>
              <Controller
                name="promotion_id"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth>
                    <InputLabel>Assign to Promotion (Optional)</InputLabel>
                    <Select {...field} label="Assign to Promotion (Optional)" disabled={submitting}>
                      <MenuItem value="">None</MenuItem>
                      {promotions.filter(p => p.status === 'active' || p.status === 'draft').map(p => (
                        <MenuItem key={p.id} value={p.id}>
                          {p.title} ({p.status})
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              />
            </Grid>
          )}

          {/* Link Type */}
          <Grid item xs={12} sm={6}>
            <Controller
              name="linkType"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth required error={!!errors.linkType}>
                  <InputLabel>Link Type</InputLabel>
                  <Select
                    {...field}
                    label="Link Type"
                    disabled={submitting}
                  >
                    {linkTypeOptions.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.linkType && (
                    <FormHelperText>{errors.linkType.message}</FormHelperText>
                  )}
                </FormControl>
              )}
            />
          </Grid>

          {/* Link Value */}
          <Grid item xs={12} sm={6}>
            <Controller
              name="linkValue"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={
                    linkType === 'url'
                      ? 'URL'
                      : linkType === 'product'
                      ? 'Product ID'
                      : 'Category ID'
                  }
                  fullWidth
                  required
                  error={!!errors.linkValue}
                  helperText={
                    errors.linkValue?.message ||
                    (linkType === 'url'
                      ? 'e.g., https://example.com'
                      : linkType === 'product'
                      ? 'Enter product ID'
                      : 'Enter category ID')
                  }
                  disabled={submitting}
                />
              )}
            />
          </Grid>

          {/* Position */}
          <Grid item xs={12} sm={6}>
            <Controller
              name="position"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth required error={!!errors.position}>
                  <InputLabel>Position</InputLabel>
                  <Select
                    {...field}
                    label="Position"
                    disabled={submitting}
                  >
                    {positionOptions.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.position && (
                    <FormHelperText>{errors.position.message}</FormHelperText>
                  )}
                </FormControl>
              )}
            />
          </Grid>

          {/* Sort Order */}
          <Grid item xs={12} sm={6}>
            <Controller
              name="sortOrder"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Sort Order"
                  type="number"
                  fullWidth
                  required
                  error={!!errors.sortOrder}
                  helperText={errors.sortOrder?.message || 'Lower numbers appear first'}
                  disabled={submitting}
                  inputProps={{ min: 0 }}
                />
              )}
            />
          </Grid>

          {/* Start Date */}
          <Grid item xs={12} sm={6}>
            <Controller
              name="startDate"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Start Date"
                  type="date"
                  fullWidth
                  required
                  error={!!errors.startDate}
                  helperText={errors.startDate?.message}
                  disabled={submitting}
                  InputLabelProps={{ shrink: true }}
                />
              )}
            />
          </Grid>

          {/* End Date */}
          <Grid item xs={12} sm={6}>
            <Controller
              name="endDate"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="End Date (Optional)"
                  type="date"
                  fullWidth
                  error={!!errors.endDate}
                  helperText={errors.endDate?.message || 'Leave empty for no end date'}
                  disabled={submitting}
                  InputLabelProps={{ shrink: true }}
                />
              )}
            />
          </Grid>

          {/* Status */}
          <Grid item xs={12}>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Switch
                      checked={field.value === 'active'}
                      onChange={(e) => field.onChange(e.target.checked ? 'active' : 'inactive')}
                      disabled={submitting}
                    />
                  }
                  label={field.value === 'active' ? 'Active' : 'Inactive'}
                />
              )}
            />
          </Grid>

          {/* Info Alert */}
          <Grid item xs={12}>
            <Alert severity="info">
              The banner will be displayed on the selected position during the specified date range.
              Use drag & drop on the banners list to reorder them.
            </Alert>
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button
          onClick={handleClose}
          disabled={submitting}
          color="inherit"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="contained"
          disabled={submitting}
        >
          {submitting ? 'Saving...' : isEditMode ? 'Update Banner' : 'Create Banner'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

BannerFormModal.propTypes = {
  open: PropTypes.bool.isRequired,
  banner: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    title: PropTypes.string,
    image: PropTypes.string,
    linkType: PropTypes.string,
    linkValue: PropTypes.string,
    position: PropTypes.string,
    sortOrder: PropTypes.number,
    startDate: PropTypes.string,
    endDate: PropTypes.string,
    status: PropTypes.string
  }),
  onClose: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired
};

export default BannerFormModal;
