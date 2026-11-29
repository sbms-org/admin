import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  Card,
  CardContent,
  Typography,
  Box,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  IconButton
} from '@mui/material';
import { Close as CloseIcon, Image as ImageIcon } from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { categorySchema } from '../../utils/validators';

const CategoryForm = ({ category, onSave, onCancel }) => {
  const { categories } = useSelector((state) => state.categories);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);

  // Generate slug from name
  const generateSlug = (name) => {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
    watch
  } = useForm({
    resolver: yupResolver(categorySchema),
    defaultValues: {
      name: '',
      slug: '',
      description: '',
      parentId: '',
      status: 'active'
    }
  });

  const nameValue = watch('name');
  const slugValue = watch('slug');

  // Load category data when editing
  useEffect(() => {
    if (category && category.id) {
      reset({
        name: category.name || '',
        slug: category.slug || '',
        description: category.description || '',
        parentId: category.parentId || '',
        status: category.status || 'active'
      });
      if (category.image) {
        setImagePreview(category.image);
      }
    } else if (category && !category.id) {
      // New category - check if parent is pre-filled (for subcategory)
      reset({
        name: '',
        slug: '',
        description: '',
        parentId: category.parentId || '',
        status: 'active'
      });
      setImagePreview(null);
      setImageFile(null);
    }
  }, [category, reset]);

  // Auto-generate slug when name changes
  useEffect(() => {
    if (nameValue && (!category?.id || slugValue === generateSlug(watch('name', '')))) {
      setValue('slug', generateSlug(nameValue));
    }
  }, [nameValue, category, setValue, slugValue, watch]);

  // Handle image upload
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Remove image
  const handleRemoveImage = () => {
    setImagePreview(null);
    setImageFile(null);
  };

  // Get parent categories (exclude current category and its children)
  const getParentCategories = () => {
    if (!category?.id) return categories;
    
    // Filter out current category and its descendants
    const filterDescendants = (cats, excludeId) => {
      return cats
        .filter(cat => cat.id !== excludeId)
        .map(cat => ({
          ...cat,
          children: cat.children ? filterDescendants(cat.children, excludeId) : []
        }));
    };
    
    return filterDescendants([...categories], category.id);
  };

  // Flatten categories for dropdown
  const flattenCategories = (cats, level = 0) => {
    let result = [];
    cats.forEach(cat => {
      result.push({ ...cat, level });
      if (cat.children && cat.children.length > 0) {
        result = result.concat(flattenCategories(cat.children, level + 1));
      }
    });
    return result;
  };

  const parentCategories = flattenCategories(getParentCategories());

  const onSubmit = (data) => {
    const formData = {
      ...data,
      parentId: data.parentId || null,
      image: imageFile
    };
    onSave(formData);
    reset();
    setImagePreview(null);
    setImageFile(null);
  };

  // Don't show form if no category is selected
  if (!category) {
    return (
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Category Form
          </Typography>
          <Box sx={{ mt: 2, textAlign: 'center', py: 4 }}>
            <Typography variant="body2" color="text.secondary">
              Select a category to edit or click "Add Category" to create a new one
            </Typography>
          </Box>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">
            {category.id ? 'Edit Category' : 'Add Category'}
          </Typography>
          <IconButton size="small" onClick={onCancel}>
            <CloseIcon />
          </IconButton>
        </Box>

        <form onSubmit={handleSubmit(onSubmit)}>
          <Controller
            name="name"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label="Name"
                error={!!errors.name}
                helperText={errors.name?.message}
                margin="normal"
                required
              />
            )}
          />

          <Controller
            name="slug"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label="Slug"
                error={!!errors.slug}
                helperText={errors.slug?.message}
                margin="normal"
                required
              />
            )}
          />

          <Controller
            name="description"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label="Description"
                error={!!errors.description}
                helperText={errors.description?.message}
                margin="normal"
                multiline
                rows={3}
              />
            )}
          />

          <Controller
            name="parentId"
            control={control}
            render={({ field }) => (
              <FormControl 
                fullWidth 
                margin="normal"
                error={!!errors.parentId}
              >
                <InputLabel>Parent Category</InputLabel>
                <Select
                  {...field}
                  label="Parent Category"
                >
                  <MenuItem value="">
                    <em>None (Root Category)</em>
                  </MenuItem>
                  {parentCategories.map((cat) => (
                    <MenuItem key={cat.id} value={cat.id}>
                      {'—'.repeat(cat.level)} {cat.name}
                    </MenuItem>
                  ))}
                </Select>
                {errors.parentId && (
                  <FormHelperText>{errors.parentId.message}</FormHelperText>
                )}
              </FormControl>
            )}
          />

          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <FormControl 
                fullWidth 
                margin="normal"
                error={!!errors.status}
              >
                <InputLabel>Status</InputLabel>
                <Select
                  {...field}
                  label="Status"
                >
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="inactive">Inactive</MenuItem>
                </Select>
                {errors.status && (
                  <FormHelperText>{errors.status.message}</FormHelperText>
                )}
              </FormControl>
            )}
          />

          {/* Image Upload */}
          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Category Image
            </Typography>
            
            {imagePreview ? (
              <Box sx={{ position: 'relative', display: 'inline-block' }}>
                <img
                  src={imagePreview}
                  alt="Category preview"
                  style={{
                    width: '100%',
                    maxWidth: 200,
                    height: 150,
                    objectFit: 'cover',
                    borderRadius: 8,
                    border: '1px solid #e0e0e0'
                  }}
                />
                <IconButton
                  size="small"
                  onClick={handleRemoveImage}
                  sx={{
                    position: 'absolute',
                    top: 4,
                    right: 4,
                    bgcolor: 'background.paper',
                    '&:hover': { bgcolor: 'background.paper' }
                  }}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              </Box>
            ) : (
              <Button
                variant="outlined"
                component="label"
                startIcon={<ImageIcon />}
                sx={{ mt: 1 }}
              >
                Upload Image
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={handleImageChange}
                />
              </Button>
            )}
          </Box>

          {/* Action Buttons */}
          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              fullWidth
              disabled={isSubmitting}
            >
              {category.id ? 'Update' : 'Create'}
            </Button>
            <Button
              variant="outlined"
              color="secondary"
              fullWidth
              onClick={onCancel}
            >
              Cancel
            </Button>
          </Box>
        </form>
      </CardContent>
    </Card>
  );
};

export default CategoryForm;
