import { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import {
  Box,
  Typography,
  Button,
  Alert,
  TextField,
  Tooltip,
  IconButton,
  CircularProgress,
  Collapse
} from '@mui/material';
import {
  Info as InfoIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import LoadingSpinner from '../common/LoadingSpinner';
import { showToast } from '../../utils/toast';

/**
 * VariantManager Component
 * Main interface for managing product variants
 * 
 * Features:
 * - Category template selection
 * - Variant options and values management
 * - Combination generation and preview
 * - Combination editing
 * - Inline validation error display
 * - Toast notifications for API errors
 * - Loading states for async operations
 * - Retry functionality for failed requests
 * - Helpful tooltips and examples
 * - Character count indicators for text fields
 * 
 * Requirements: 5.9
 */
const VariantManager = ({ productId, categoryId, onSave, initialData }) => {
  const [options, setOptions] = useState(initialData?.options || []);
  const [combinations, setCombinations] = useState(initialData?.combinations || []);
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  // Character limits
  const OPTION_NAME_MAX_LENGTH = 50;
  const VALUE_NAME_MAX_LENGTH = 100;
  const SKU_MAX_LENGTH = 100;

  // Load category template on mount or when categoryId changes
  useEffect(() => {
    if (categoryId) {
      loadCategoryTemplate();
    }
  }, [categoryId]);

  // Notify parent of changes
  useEffect(() => {
    if (onSave) {
      onSave({ options, combinations });
    }
  }, [options, combinations, onSave]);

  /**
   * Load category template with error handling and retry
   */
  const loadCategoryTemplate = useCallback(async () => {
    setIsLoading(true);
    setApiError(null);

    try {
      // TODO: Implement actual API call in task 16
      // const response = await fetch(`/api/categories/${categoryId}/template`);
      // if (!response.ok) throw new Error('Failed to load category template');
      // const data = await response.json();
      // Apply template data to options
      
      showToast.info('Category template loading will be implemented in task 16');
    } catch (error) {
      console.error('Error loading category template:', error);
      setApiError({
        message: 'Failed to load category template',
        action: 'loadTemplate',
        error
      });
      showToast.error('Failed to load category template. Click retry to try again.');
    } finally {
      setIsLoading(false);
    }
  }, [categoryId]);

  /**
   * Retry failed API operation with exponential backoff
   */
  const handleRetry = useCallback(async () => {
    if (!apiError) return;

    const backoffDelay = Math.min(1000 * Math.pow(2, retryCount), 10000);
    setRetryCount(prev => prev + 1);

    showToast.info(`Retrying in ${backoffDelay / 1000} seconds...`);
    
    await new Promise(resolve => setTimeout(resolve, backoffDelay));

    if (apiError.action === 'loadTemplate') {
      await loadCategoryTemplate();
    } else if (apiError.action === 'generateCombinations') {
      await handleGenerateCombinations();
    }
  }, [apiError, retryCount, loadCategoryTemplate]);

  /**
   * Validate option name
   */
  const validateOptionName = (name) => {
    if (!name || name.trim().length === 0) {
      return 'Option name is required';
    }
    if (name.length > OPTION_NAME_MAX_LENGTH) {
      return `Option name must be ${OPTION_NAME_MAX_LENGTH} characters or less`;
    }
    return null;
  };

  /**
   * Validate value name
   */
  const validateValueName = (name) => {
    if (!name || name.trim().length === 0) {
      return 'Value name is required';
    }
    if (name.length > VALUE_NAME_MAX_LENGTH) {
      return `Value name must be ${VALUE_NAME_MAX_LENGTH} characters or less`;
    }
    return null;
  };

  /**
   * Handle option name change with validation
   */
  const handleOptionNameChange = (optionId, newName) => {
    const error = validateOptionName(newName);
    const errorKey = `option-${optionId}-name`;

    if (error) {
      setValidationErrors(prev => ({ ...prev, [errorKey]: error }));
    } else {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[errorKey];
        return newErrors;
      });
    }

    setOptions(prev =>
      prev.map(opt =>
        opt.id === optionId ? { ...opt, option_name: newName } : opt
      )
    );
  };

  const handleAddOption = () => {
    if (options.length >= 3) {
      showToast.warning('Maximum 3 variant options allowed per product');
      return;
    }

    const newOption = {
      id: Date.now(),
      option_name: `Option ${options.length + 1}`,
      option_position: options.length + 1,
      values: []
    };
    setOptions([...options, newOption]);
    showToast.success('Option added successfully');
  };

  /**
   * Generate combinations with loading state and error handling
   */
  const handleGenerateCombinations = useCallback(async () => {
    // Validate all options before generating
    const errors = {};
    options.forEach(option => {
      const nameError = validateOptionName(option.option_name);
      if (nameError) {
        errors[`option-${option.id}-name`] = nameError;
      }
      
      if (!option.values || option.values.length === 0) {
        errors[`option-${option.id}-values`] = 'At least one value is required';
      }
    });

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      showToast.error('Please fix validation errors before generating combinations');
      return;
    }

    setIsGenerating(true);
    setApiError(null);

    try {
      // TODO: Implement actual API call in task 16
      // const response = await fetch(`/api/products/${productId}/variants/generate`, {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ options })
      // });
      // if (!response.ok) throw new Error('Failed to generate combinations');
      // const data = await response.json();
      // setCombinations(data.combinations);
      
      showToast.info('Combination generation will be implemented in task 16');
      setRetryCount(0); // Reset retry count on success
    } catch (error) {
      console.error('Error generating combinations:', error);
      setApiError({
        message: 'Failed to generate variant combinations',
        action: 'generateCombinations',
        error
      });
      showToast.error('Failed to generate combinations. Click retry to try again.');
    } finally {
      setIsGenerating(false);
    }
  }, [options, productId]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <Box>
      <Alert severity="info" sx={{ mb: 2 }}>
        <Typography variant="body2">
          <strong>Note:</strong> This is a minimal variant manager implementation for task 18.
          Full variant configuration UI (CategoryTemplateSelector, VariantOptionsEditor, 
          CombinationPreview, and CombinationsTable) will be implemented in task 16.
        </Typography>
      </Alert>

      {/* API Error Alert with Retry */}
      <Collapse in={!!apiError}>
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          action={
            <Button
              color="inherit"
              size="small"
              startIcon={<RefreshIcon />}
              onClick={handleRetry}
            >
              Retry
            </Button>
          }
        >
          {apiError?.message}
        </Alert>
      </Collapse>

      <Box sx={{ mb: 3 }}>
        <Typography variant="subtitle1" gutterBottom>
          Variant Options: {options.length}/3
          <Tooltip title="You can add up to 3 variant options per product. Each option represents a different attribute like Size, Color, or Storage.">
            <IconButton size="small" sx={{ ml: 1 }}>
              <InfoIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Typography>

        {/* Display option name fields with character counters */}
        {options.map((option, index) => (
          <Box key={option.id} sx={{ mb: 2 }}>
            <TextField
              label={`Option ${index + 1} Name`}
              value={option.option_name}
              onChange={(e) => handleOptionNameChange(option.id, e.target.value)}
              error={!!validationErrors[`option-${option.id}-name`]}
              helperText={
                validationErrors[`option-${option.id}-name`] ||
                `${option.option_name.length}/${OPTION_NAME_MAX_LENGTH} characters`
              }
              fullWidth
              size="small"
              placeholder="e.g., Size, Color, Storage"
              inputProps={{ maxLength: OPTION_NAME_MAX_LENGTH }}
            />
            {validationErrors[`option-${option.id}-values`] && (
              <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
                {validationErrors[`option-${option.id}-values`]}
              </Typography>
            )}
          </Box>
        ))}

        <Typography variant="subtitle1" gutterBottom sx={{ mt: 2 }}>
          Variant Combinations: {combinations.length}
          <Tooltip title="Combinations are automatically generated from your variant options. Each combination represents a unique product variant that can be purchased.">
            <IconButton size="small" sx={{ ml: 1 }}>
              <InfoIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
        <Button
          variant="outlined"
          onClick={handleAddOption}
          disabled={options.length >= 3}
        >
          Add Option
        </Button>
        <Button
          variant="contained"
          onClick={handleGenerateCombinations}
          disabled={options.length === 0 || isGenerating}
          startIcon={isGenerating && <CircularProgress size={20} />}
        >
          {isGenerating ? 'Generating...' : 'Generate Combinations'}
        </Button>
        <Tooltip title="SKU format example: PROD-SIZE-COLOR (e.g., TSHIRT-L-RED). SKUs must be unique and contain only letters, numbers, and hyphens.">
          <IconButton size="small">
            <InfoIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );
};

VariantManager.propTypes = {
  productId: PropTypes.number,
  categoryId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  onSave: PropTypes.func,
  initialData: PropTypes.object
};

export default VariantManager;