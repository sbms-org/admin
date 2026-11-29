import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Avatar,
  Typography,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Stack
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import DataTable from '../common/DataTable';
import LoadingSpinner from '../common/LoadingSpinner';
import ConfirmationModal from '../common/ConfirmationModal';
import { fetchBrands, createBrand, updateBrand, deleteBrand } from '../../store/productSlice';
import { showToast } from '../../utils/toast';

/**
 * Brands component - Displays brands list in table format
 * Shows brand logo, name, and product count
 * Implements brand CRUD operations with logo upload
 * 
 * Requirements: US-2.5.5, AC-3.5.4
 */
const Brands = () => {
  const dispatch = useDispatch();
  const { brands, loading } = useSelector((state) => state.products);

  const [formOpen, setFormOpen] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [formData, setFormData] = useState({ name: '', logo: '' });
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [brandToDelete, setBrandToDelete] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    dispatch(fetchBrands());
  }, [dispatch]);

  // Handle add brand
  const handleAdd = () => {
    setSelectedBrand(null);
    setFormData({ name: '', logo: '' });
    setLogoFile(null);
    setLogoPreview('');
    setFormOpen(true);
  };

  // Handle edit brand
  const handleEdit = (brand) => {
    setSelectedBrand(brand);
    setFormData({ name: brand.name, logo: brand.logo || '' });
    setLogoFile(null);
    setLogoPreview(brand.logo || '');
    setFormOpen(true);
  };

  // Handle delete brand
  const handleDelete = (brand) => {
    setBrandToDelete(brand);
    setDeleteModalOpen(true);
  };

  // Handle logo file change
  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        showToast.error('Please select an image file');
        return;
      }

      // Validate file size (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        showToast.error('Image size must be less than 2MB');
        return;
      }

      setLogoFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      showToast.error('Brand name is required');
      return;
    }

    setSubmitting(true);

    try {
      // Prepare form data for multipart/form-data
      const submitData = new FormData();
      submitData.append('name', formData.name.trim());
      
      if (logoFile) {
        submitData.append('logo', logoFile);
      } else if (formData.logo) {
        submitData.append('logo', formData.logo);
      }

      if (selectedBrand) {
        // Update existing brand
        await dispatch(updateBrand({ id: selectedBrand.id, data: submitData })).unwrap();
        showToast.success('Brand updated successfully');
      } else {
        // Create new brand
        await dispatch(createBrand(submitData)).unwrap();
        showToast.success('Brand created successfully');
      }

      setFormOpen(false);
      setFormData({ name: '', logo: '' });
      setLogoFile(null);
      setLogoPreview('');
    } catch (error) {
      showToast.error(error || 'Failed to save brand');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle delete confirmation
  const handleConfirmDelete = async () => {
    if (!brandToDelete) return;

    // Check if brand has products
    if (brandToDelete.productCount > 0) {
      showToast.error(`Cannot delete brand with ${brandToDelete.productCount} associated products`);
      setDeleteModalOpen(false);
      setBrandToDelete(null);
      return;
    }

    try {
      await dispatch(deleteBrand(brandToDelete.id)).unwrap();
      showToast.success('Brand deleted successfully');
      setDeleteModalOpen(false);
      setBrandToDelete(null);
    } catch (error) {
      showToast.error(error || 'Failed to delete brand');
    }
  };

  // Define table columns
  const columns = [
    {
      id: 'logo',
      label: 'Logo',
      sortable: false,
      render: (row) => (
        <Avatar
          src={row.logo}
          alt={row.name}
          sx={{ width: 40, height: 40 }}
        >
          {row.name?.charAt(0).toUpperCase()}
        </Avatar>
      )
    },
    {
      id: 'name',
      label: 'Brand Name',
      sortable: true
    },
    {
      id: 'productCount',
      label: 'Products',
      sortable: true,
      align: 'center',
      render: (row) => (
        <Typography variant="body2">
          {row.productCount || 0}
        </Typography>
      )
    },
    {
      id: 'actions',
      label: 'Actions',
      sortable: false,
      align: 'right',
      render: (row) => (
        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
          <IconButton
            size="small"
            color="primary"
            onClick={() => handleEdit(row)}
            aria-label={`Edit ${row.name}`}
          >
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton
            size="small"
            color="error"
            onClick={() => handleDelete(row)}
            aria-label={`Delete ${row.name}`}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Box>
      )
    }
  ];

  if (loading && brands.length === 0) {
    return <LoadingSpinner />;
  }

  return (
    <Box>
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end' }}>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleAdd}
        >
          Add Brand
        </Button>
      </Box>

      <DataTable
        columns={columns}
        data={brands}
        loading={loading}
        emptyMessage="No brands found"
        sortable={true}
      />

      {/* Brand Form Modal */}
      <Dialog
        open={formOpen}
        onClose={() => !submitting && setFormOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <form onSubmit={handleSubmit}>
          <DialogTitle>
            {selectedBrand ? 'Edit Brand' : 'Add Brand'}
          </DialogTitle>
          <DialogContent>
            <Stack spacing={3} sx={{ mt: 1 }}>
              <TextField
                label="Brand Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                fullWidth
                required
                disabled={submitting}
                autoFocus
              />

              <Box>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  Brand Logo
                </Typography>
                <Button
                  variant="outlined"
                  component="label"
                  disabled={submitting}
                  fullWidth
                >
                  {logoFile ? 'Change Logo' : 'Upload Logo'}
                  <input
                    type="file"
                    hidden
                    accept="image/*"
                    onChange={handleLogoChange}
                  />
                </Button>
                {logoPreview && (
                  <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center' }}>
                    <Avatar
                      src={logoPreview}
                      alt="Logo preview"
                      sx={{ width: 100, height: 100 }}
                    />
                  </Box>
                )}
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                  Recommended: Square image, max 2MB
                </Typography>
              </Box>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setFormOpen(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={submitting}
            >
              {submitting ? 'Saving...' : selectedBrand ? 'Update' : 'Create'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        open={deleteModalOpen}
        title="Delete Brand"
        message={
          brandToDelete?.productCount > 0
            ? `This brand has ${brandToDelete.productCount} associated products. Please remove or reassign these products before deleting the brand.`
            : `Are you sure you want to delete "${brandToDelete?.name}"? This action cannot be undone.`
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setDeleteModalOpen(false);
          setBrandToDelete(null);
        }}
        confirmText="Delete"
        severity={brandToDelete?.productCount > 0 ? 'warning' : 'error'}
      />
    </Box>
  );
};

export default Brands;
