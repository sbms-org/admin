import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Chip,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, Close as CloseIcon } from '@mui/icons-material';
import DataTable from '../common/DataTable';
import LoadingSpinner from '../common/LoadingSpinner';
import ConfirmationModal from '../common/ConfirmationModal';
import { fetchAttributes, createAttribute, updateAttribute, deleteAttribute } from '../../store/productSlice';
import { showToast } from '../../utils/toast';

/**
 * ProductAttributes component - Displays attributes list with values
 * Shows attribute name and associated values
 * Implements attribute CRUD operations with value management
 * 
 * Requirements: US-2.5.5, AC-3.5.4
 * Task: 6.4.1, 6.4.2
 */
const ProductAttributes = () => {
  const dispatch = useDispatch();
  const { attributes, loading } = useSelector((state) => state.products);

  const [formOpen, setFormOpen] = useState(false);
  const [selectedAttribute, setSelectedAttribute] = useState(null);
  const [formData, setFormData] = useState({ name: '', values: [] });
  const [currentValue, setCurrentValue] = useState('');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [attributeToDelete, setAttributeToDelete] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    dispatch(fetchAttributes());
  }, [dispatch]);

  // Handle add attribute
  const handleAdd = () => {
    setSelectedAttribute(null);
    setFormData({ name: '', values: [] });
    setCurrentValue('');
    setFormOpen(true);
  };

  // Handle edit attribute
  const handleEdit = (attribute) => {
    setSelectedAttribute(attribute);
    setFormData({ 
      name: attribute.name, 
      values: Array.isArray(attribute.values) 
        ? attribute.values.map(v => typeof v === 'object' ? v.value : v) 
        : [] 
    });
    setCurrentValue('');
    setFormOpen(true);
  };

  // Handle delete attribute
  const handleDelete = (attribute) => {
    setAttributeToDelete(attribute);
    setDeleteModalOpen(true);
  };

  // Handle add value to attribute
  const handleAddValue = () => {
    const trimmedValue = currentValue.trim();
    
    if (!trimmedValue) {
      showToast.error('Value cannot be empty');
      return;
    }

    if (formData.values.includes(trimmedValue)) {
      showToast.error('This value already exists');
      return;
    }

    setFormData({
      ...formData,
      values: [...formData.values, trimmedValue]
    });
    setCurrentValue('');
  };

  // Handle remove value from attribute
  const handleRemoveValue = (valueToRemove) => {
    setFormData({
      ...formData,
      values: formData.values.filter(v => v !== valueToRemove)
    });
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      showToast.error('Attribute name is required');
      return;
    }

    if (formData.values.length === 0) {
      showToast.error('At least one value is required');
      return;
    }

    setSubmitting(true);

    try {
      const submitData = {
        name: formData.name.trim(),
        values: formData.values
      };

      if (selectedAttribute) {
        // Update existing attribute
        await dispatch(updateAttribute({ id: selectedAttribute.id, data: submitData })).unwrap();
        showToast.success('Attribute updated successfully');
      } else {
        // Create new attribute
        await dispatch(createAttribute(submitData)).unwrap();
        showToast.success('Attribute created successfully');
      }

      setFormOpen(false);
      setFormData({ name: '', values: [] });
      setCurrentValue('');
    } catch (error) {
      showToast.error(error || 'Failed to save attribute');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle delete confirmation
  const handleConfirmDelete = async () => {
    if (!attributeToDelete) return;

    // Check if attribute is in use
    if (attributeToDelete.productCount > 0) {
      showToast.error(`Cannot delete attribute with ${attributeToDelete.productCount} associated products`);
      setDeleteModalOpen(false);
      setAttributeToDelete(null);
      return;
    }

    try {
      await dispatch(deleteAttribute(attributeToDelete.id)).unwrap();
      showToast.success('Attribute deleted successfully');
      setDeleteModalOpen(false);
      setAttributeToDelete(null);
    } catch (error) {
      showToast.error(error || 'Failed to delete attribute');
    }
  };

  // Define table columns
  const columns = [
    {
      id: 'name',
      label: 'Attribute Name',
      sortable: true,
      render: (row) => (
        <Typography variant="body2" fontWeight={500}>
          {row.name}
        </Typography>
      )
    },
    {
      id: 'values',
      label: 'Values',
      sortable: false,
      render: (row) => (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
          {row.values && row.values.length > 0 ? (
            row.values.map((value, index) => (
              <Chip
                key={index}
                label={typeof value === 'object' ? value.value : value}
                size="small"
                variant="outlined"
                sx={{ fontSize: '0.75rem' }}
              />
            ))
          ) : (
            <Typography variant="body2" color="text.secondary">
              No values
            </Typography>
          )}
        </Box>
      )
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

  if (loading && attributes.length === 0) {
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
          Add Attribute
        </Button>
      </Box>

      <DataTable
        columns={columns}
        data={attributes}
        loading={loading}
        emptyMessage="No attributes found"
        sortable={true}
      />

      {/* Attribute Form Modal */}
      <Dialog
        open={formOpen}
        onClose={() => !submitting && setFormOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <form onSubmit={handleSubmit}>
          <DialogTitle>
            {selectedAttribute ? 'Edit Attribute' : 'Add Attribute'}
          </DialogTitle>
          <DialogContent>
            <Stack spacing={3} sx={{ mt: 1 }}>
              <TextField
                label="Attribute Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                fullWidth
                required
                disabled={submitting}
                autoFocus
                placeholder="e.g., Color, Size, Material"
              />

              <Box>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  Attribute Values
                </Typography>
                <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                  <TextField
                    label="Add Value"
                    value={currentValue}
                    onChange={(e) => setCurrentValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddValue();
                      }
                    }}
                    fullWidth
                    disabled={submitting}
                    placeholder="e.g., Red, Blue, Small, Large"
                    size="small"
                  />
                  <Button
                    variant="outlined"
                    onClick={handleAddValue}
                    disabled={submitting || !currentValue.trim()}
                    sx={{ minWidth: '100px' }}
                  >
                    Add
                  </Button>
                </Stack>

                {formData.values.length > 0 ? (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {formData.values.map((value, index) => (
                      <Chip
                        key={index}
                        label={typeof value === 'object' ? value.value : value}
                        onDelete={() => handleRemoveValue(value)}
                        deleteIcon={<CloseIcon />}
                        disabled={submitting}
                        color="primary"
                        variant="outlined"
                      />
                    ))}
                  </Box>
                ) : (
                  <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                    No values added yet. Add at least one value.
                  </Typography>
                )}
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
              disabled={submitting || formData.values.length === 0}
            >
              {submitting ? 'Saving...' : selectedAttribute ? 'Update' : 'Create'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        open={deleteModalOpen}
        title="Delete Attribute"
        message={
          attributeToDelete?.productCount > 0
            ? `This attribute has ${attributeToDelete.productCount} associated products. Please remove or reassign these products before deleting the attribute.`
            : `Are you sure you want to delete "${attributeToDelete?.name}"? This action cannot be undone.`
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setDeleteModalOpen(false);
          setAttributeToDelete(null);
        }}
        confirmText="Delete"
        severity={attributeToDelete?.productCount > 0 ? 'warning' : 'error'}
      />
    </Box>
  );
};

export default ProductAttributes;
