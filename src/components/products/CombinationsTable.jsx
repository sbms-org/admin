import { useState, useCallback, useMemo } from 'react';
import PropTypes from 'prop-types';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Checkbox,
  TextField,
  IconButton,
  Switch,
  Button,
  Toolbar,
  Typography,
  Tooltip,
  Chip,
  alpha,
  InputAdornment
} from '@mui/material';
import {
  Delete as DeleteIcon,
  CloudUpload as CloudUploadIcon,
  Image as ImageIcon,
  Warning as WarningIcon,
  Info as InfoIcon
} from '@mui/icons-material';
import ConfirmationModal from '../common/ConfirmationModal';
import { showToast } from '../../utils/toast';

/**
 * CombinationsTable Component
 * 
 * Displays and manages variant combinations with inline editing capabilities.
 * 
 * Features:
 * - Editable cells for SKU, price, and stock
 * - Image upload control per combination
 * - Active/inactive toggle
 * - Inline validation
 * - Low stock warnings (threshold: 5)
 * - Bulk actions (activate/deactivate multiple)
 * - Delete confirmation
 * 
 * Requirements: 5.6, 5.7, 5.8, 5.9, 8.7, 8.9
 */
const CombinationsTable = ({
  combinations = [],
  onUpdate,
  onDelete,
  onImageUpload,
  onBulkActivate,
  onBulkDeactivate
}) => {
  const [selected, setSelected] = useState([]);
  const [editingCell, setEditingCell] = useState(null);
  const [editValues, setEditValues] = useState({});
  const [validationErrors, setValidationErrors] = useState({});
  const [deleteConfirmation, setDeleteConfirmation] = useState({ open: false, id: null });

  // Validation rules
  // Character limits
  const SKU_MAX_LENGTH = 100;

  const validateSKU = (sku) => {
    if (!sku || sku.length === 0) {
      return 'SKU is required';
    }
    if (sku.length > SKU_MAX_LENGTH) {
      return `SKU must be ${SKU_MAX_LENGTH} characters or less`;
    }
    if (!/^[a-zA-Z0-9-]+$/.test(sku)) {
      return 'SKU must contain only alphanumeric characters and hyphens';
    }
    return null;
  };

  const validatePrice = (price) => {
    const numPrice = parseFloat(price);
    if (isNaN(numPrice)) {
      return 'Price must be a valid number';
    }
    if (numPrice <= 0) {
      return 'Price must be positive';
    }
    if (!/^\d+(\.\d{1,2})?$/.test(price.toString())) {
      return 'Price must have at most 2 decimal places';
    }
    return null;
  };

  const validateStock = (stock) => {
    const stockStr = stock.toString();
    const numStock = parseInt(stock, 10);
    if (isNaN(numStock)) {
      return 'Stock must be a valid number';
    }
    if (numStock < 0) {
      return 'Stock must be non-negative';
    }
    if (stockStr.includes('.')) {
      return 'Stock must be an integer';
    }
    return null;
  };

  // Get variant description (e.g., "Small / Red")
  const getVariantDescription = useCallback((combination) => {
    if (combination.variant_values && Array.isArray(combination.variant_values) && combination.variant_values.length > 0) {
      return combination.variant_values
        .map(v => v.value_name || v.valueName)
        .join(' / ');
    }
    return 'N/A';
  }, []);

  // Handle cell edit start
  const handleCellEdit = (combinationId, field, currentValue) => {
    setEditingCell({ id: combinationId, field });
    setEditValues({ ...editValues, [`${combinationId}-${field}`]: currentValue });
    // Clear any existing validation error for this field
    const errorKey = `${combinationId}-${field}`;
    if (validationErrors[errorKey]) {
      const newErrors = { ...validationErrors };
      delete newErrors[errorKey];
      setValidationErrors(newErrors);
    }
  };

  // Handle cell value change
  const handleCellChange = (combinationId, field, value) => {
    setEditValues({ ...editValues, [`${combinationId}-${field}`]: value });
  };

  // Handle cell edit save
  const handleCellSave = (combinationId, field) => {
    const key = `${combinationId}-${field}`;
    const value = editValues[key];

    // Validate based on field type
    let error = null;
    if (field === 'sku') {
      error = validateSKU(value);
    } else if (field === 'price') {
      error = validatePrice(value);
    } else if (field === 'stock_quantity') {
      error = validateStock(value);
    }

    if (error) {
      setValidationErrors({ ...validationErrors, [key]: error });
      showToast.error(error);
      return;
    }

    // Clear validation error
    const newErrors = { ...validationErrors };
    delete newErrors[key];
    setValidationErrors(newErrors);

    // Update the combination
    if (onUpdate) {
      onUpdate(combinationId, { [field]: value });
    }

    // Clear editing state
    setEditingCell(null);
    const newEditValues = { ...editValues };
    delete newEditValues[key];
    setEditValues(newEditValues);
  };

  // Handle cell edit cancel
  const handleCellCancel = (combinationId, field) => {
    setEditingCell(null);
    const key = `${combinationId}-${field}`;
    const newEditValues = { ...editValues };
    delete newEditValues[key];
    setEditValues(newEditValues);
    
    // Clear validation error
    const newErrors = { ...validationErrors };
    delete newErrors[key];
    setValidationErrors(newErrors);
  };

  // Handle active toggle
  const handleToggleActive = (combinationId, currentStatus) => {
    if (onUpdate) {
      onUpdate(combinationId, { is_active: !currentStatus });
    }
  };

  // Handle image upload
  const handleImageUploadClick = (combinationId) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/jpeg,image/png,image/webp';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        // Validate file size (5MB max)
        if (file.size > 5 * 1024 * 1024) {
          showToast.error('Image size must be less than 5MB');
          return;
        }
        
        // Validate file type
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
          showToast.error('Only JPEG, PNG, and WebP images are allowed');
          return;
        }

        if (onImageUpload) {
          onImageUpload(combinationId, file);
        }
      }
    };
    input.click();
  };

  // Handle delete
  const handleDeleteClick = (combinationId) => {
    setDeleteConfirmation({ open: true, id: combinationId });
  };

  const handleDeleteConfirm = () => {
    if (onDelete && deleteConfirmation.id) {
      onDelete(deleteConfirmation.id);
    }
    setDeleteConfirmation({ open: false, id: null });
  };

  const handleDeleteCancel = () => {
    setDeleteConfirmation({ open: false, id: null });
  };

  // Handle selection
  const handleSelectAll = (event) => {
    if (event.target.checked) {
      setSelected(combinations.map(c => c.id));
    } else {
      setSelected([]);
    }
  };

  const handleSelect = (event, id) => {
    event.stopPropagation();
    if (selected.includes(id)) {
      setSelected(selected.filter(selectedId => selectedId !== id));
    } else {
      setSelected([...selected, id]);
    }
  };

  // Handle bulk actions
  const handleBulkActivate = () => {
    if (onBulkActivate && selected.length > 0) {
      onBulkActivate(selected);
      setSelected([]);
    }
  };

  const handleBulkDeactivate = () => {
    if (onBulkDeactivate && selected.length > 0) {
      onBulkDeactivate(selected);
      setSelected([]);
    }
  };

  // Check if combination has low stock
  const isLowStock = (stockQuantity) => {
    return stockQuantity <= 5 && stockQuantity > 0;
  };

  // Render editable cell with character counter
  const renderEditableCell = (combination, field, value) => {
    const isEditing = editingCell?.id === combination.id && editingCell?.field === field;
    const key = `${combination.id}-${field}`;
    const hasError = !!validationErrors[key];
    const editValue = editValues[key] !== undefined ? editValues[key] : value;

    // Get character limit for the field
    const maxLength = field === 'sku' ? SKU_MAX_LENGTH : undefined;
    const currentLength = editValue ? editValue.toString().length : 0;

    if (isEditing) {
      return (
        <TextField
          size="small"
          value={editValue}
          onChange={(e) => handleCellChange(combination.id, field, e.target.value)}
          onBlur={() => handleCellSave(combination.id, field)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              handleCellSave(combination.id, field);
            } else if (e.key === 'Escape') {
              handleCellCancel(combination.id, field);
            }
          }}
          error={hasError}
          helperText={
            hasError
              ? validationErrors[key]
              : maxLength
              ? `${currentLength}/${maxLength} characters`
              : ''
          }
          autoFocus
          fullWidth
          InputProps={field === 'price' ? {
            startAdornment: <InputAdornment position="start">ETB</InputAdornment>
          } : undefined}
          inputProps={maxLength ? { maxLength } : undefined}
        />
      );
    }

    return (
      <Tooltip title="Click to edit" placement="top">
        <Box
          onClick={() => handleCellEdit(combination.id, field, value)}
          sx={{
            cursor: 'pointer',
            '&:hover': {
              backgroundColor: 'action.hover',
              borderRadius: 1
            },
            p: 1,
            minHeight: 40,
            display: 'flex',
            alignItems: 'center'
          }}
        >
          {field === 'price' ? `ETB ${parseFloat(value).toFixed(2)}` : value}
        </Box>
      </Tooltip>
    );
  };

  const numSelected = selected.length;
  const rowCount = combinations.length;

  return (
    <Paper>
      {/* Bulk actions toolbar */}
      {numSelected > 0 && (
        <Toolbar
          sx={{
            pl: { sm: 2 },
            pr: { xs: 1, sm: 1 },
            bgcolor: (theme) =>
              alpha(theme.palette.primary.main, theme.palette.action.activatedOpacity)
          }}
        >
          <Typography
            sx={{ flex: '1 1 100%' }}
            color="inherit"
            variant="subtitle1"
            component="div"
          >
            {numSelected} selected
          </Typography>
          <Button
            variant="outlined"
            size="small"
            onClick={handleBulkActivate}
            sx={{ mr: 1 }}
          >
            Activate
          </Button>
          <Button
            variant="outlined"
            size="small"
            onClick={handleBulkDeactivate}
          >
            Deactivate
          </Button>
        </Toolbar>
      )}

      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox">
                <Checkbox
                  color="primary"
                  indeterminate={numSelected > 0 && numSelected < rowCount}
                  checked={rowCount > 0 && numSelected === rowCount}
                  onChange={handleSelectAll}
                  inputProps={{ 'aria-label': 'select all combinations' }}
                />
              </TableCell>
              <TableCell>
                <Tooltip title="The combination of variant values (e.g., Small / Red)">
                  <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                    Variant
                    <IconButton size="small" sx={{ p: 0 }}>
                      <InfoIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Tooltip>
              </TableCell>
              <TableCell>
                <Tooltip title="Stock Keeping Unit - unique identifier for this variant. Format: PRODUCT-ATTR1-ATTR2 (e.g., TSHIRT-L-RED)">
                  <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                    SKU
                    <IconButton size="small" sx={{ p: 0 }}>
                      <InfoIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Tooltip>
              </TableCell>
              <TableCell>
                <Tooltip title="Price for this specific variant in Ethiopian Birr (ETB)">
                  <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                    Price
                    <IconButton size="small" sx={{ p: 0 }}>
                      <InfoIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Tooltip>
              </TableCell>
              <TableCell>
                <Tooltip title="Available inventory for this variant. Low stock warning appears when stock ≤ 5">
                  <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                    Stock
                    <IconButton size="small" sx={{ p: 0 }}>
                      <InfoIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Tooltip>
              </TableCell>
              <TableCell>
                <Tooltip title="Upload a unique image for this variant. Supported formats: JPEG, PNG, WebP (max 5MB)">
                  <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                    Image
                    <IconButton size="small" sx={{ p: 0 }}>
                      <InfoIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Tooltip>
              </TableCell>
              <TableCell>
                <Tooltip title="Active variants are visible to customers. Inactive variants are hidden from the store">
                  <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                    Status
                    <IconButton size="small" sx={{ p: 0 }}>
                      <InfoIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Tooltip>
              </TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {combinations.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 8 }}>
                  <Typography variant="body1" color="text.secondary">
                    No variant combinations generated yet
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              combinations.map((combination) => {
                const isItemSelected = selected.includes(combination.id);
                const lowStock = isLowStock(combination.stock_quantity);

                return (
                  <TableRow
                    key={combination.id}
                    hover
                    selected={isItemSelected}
                  >
                    <TableCell padding="checkbox">
                      <Checkbox
                        color="primary"
                        checked={isItemSelected}
                        onChange={(event) => handleSelect(event, combination.id)}
                        inputProps={{ 'aria-label': `select combination ${combination.id}` }}
                      />
                    </TableCell>
                    
                    {/* Variant Description (read-only) */}
                    <TableCell>
                      <Typography variant="body2">
                        {getVariantDescription(combination)}
                      </Typography>
                    </TableCell>

                    {/* SKU (editable) */}
                    <TableCell>
                      {renderEditableCell(combination, 'sku', combination.sku)}
                    </TableCell>

                    {/* Price (editable) */}
                    <TableCell>
                      {renderEditableCell(combination, 'price', combination.price)}
                    </TableCell>

                    {/* Stock (editable with low stock warning) */}
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {renderEditableCell(combination, 'stock_quantity', combination.stock_quantity)}
                        {lowStock && (
                          <Tooltip title="Low stock warning">
                            <WarningIcon color="warning" fontSize="small" />
                          </Tooltip>
                        )}
                      </Box>
                    </TableCell>

                    {/* Image Upload */}
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {combination.image_url ? (
                          <Box
                            component="img"
                            src={combination.image_url}
                            alt="Variant"
                            sx={{
                              width: 40,
                              height: 40,
                              objectFit: 'cover',
                              borderRadius: 1,
                              border: '1px solid',
                              borderColor: 'divider'
                            }}
                          />
                        ) : (
                          <Box
                            sx={{
                              width: 40,
                              height: 40,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              bgcolor: 'action.hover',
                              borderRadius: 1,
                              border: '1px solid',
                              borderColor: 'divider'
                            }}
                          >
                            <ImageIcon fontSize="small" color="disabled" />
                          </Box>
                        )}
                        <Tooltip title="Upload image">
                          <IconButton
                            size="small"
                            onClick={() => handleImageUploadClick(combination.id)}
                            aria-label="upload image"
                          >
                            <CloudUploadIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>

                    {/* Active/Inactive Toggle */}
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Switch
                          checked={combination.is_active}
                          onChange={() => handleToggleActive(combination.id, combination.is_active)}
                          size="small"
                          inputProps={{ 'aria-label': 'toggle active status' }}
                        />
                        <Chip
                          label={combination.is_active ? 'Active' : 'Inactive'}
                          color={combination.is_active ? 'success' : 'default'}
                          size="small"
                        />
                      </Box>
                    </TableCell>

                    {/* Actions */}
                    <TableCell align="right">
                      <Tooltip title="Delete">
                        <IconButton
                          size="small"
                          onClick={() => handleDeleteClick(combination.id)}
                          color="error"
                          aria-label="delete combination"
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        open={deleteConfirmation.open}
        title="Delete Variant Combination"
        message="Are you sure you want to delete this variant combination? This action cannot be undone."
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        confirmText="Delete"
        cancelText="Cancel"
        severity="error"
      />
    </Paper>
  );
};

CombinationsTable.propTypes = {
  /** Array of variant combinations */
  combinations: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      sku: PropTypes.string.isRequired,
      price: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
      stock_quantity: PropTypes.number.isRequired,
      image_url: PropTypes.string,
      is_active: PropTypes.bool.isRequired,
      variant_values: PropTypes.arrayOf(
        PropTypes.shape({
          value_name: PropTypes.string,
          valueName: PropTypes.string
        })
      )
    })
  ),
  /** Callback when a combination is updated */
  onUpdate: PropTypes.func,
  /** Callback when a combination is deleted */
  onDelete: PropTypes.func,
  /** Callback when an image is uploaded */
  onImageUpload: PropTypes.func,
  /** Callback for bulk activate action */
  onBulkActivate: PropTypes.func,
  /** Callback for bulk deactivate action */
  onBulkDeactivate: PropTypes.func
};

export default CombinationsTable;
