import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Grid, Button } from '@mui/material';
import PageTitle from '../../components/common/PageTitle';
import CategoryTree from '../../components/categories/CategoryTree';
import CategoryForm from '../../components/categories/CategoryForm';
import CategoryProductList from '../../components/categories/CategoryProductList';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import { fetchCategories, deleteCategory, setSelectedCategory, reorderCategories, createCategory, updateCategory } from '../../store/categorySlice';
import { showToast } from '../../utils/toast';

const Categories = () => {
  const dispatch = useDispatch();
  const { categories, loading, error, selectedCategory } = useSelector((state) => state.categories);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      showToast.error(error);
    }
  }, [error]);

  const handleReorder = async (reorderData) => {
    try {
      await dispatch(reorderCategories(reorderData)).unwrap();
      showToast.success('Categories reordered successfully');
      dispatch(fetchCategories());
    } catch (error) {
      showToast.error(error || 'Failed to reorder categories');
    }
  };

  const handleEdit = (category) => {
    dispatch(setSelectedCategory(category));
  };

  const handleDelete = (categoryId) => {
    // Find the category to get its name for the confirmation message
    const findCategory = (cats, id) => {
      for (const cat of cats) {
        if (cat.id === id) return cat;
        if (cat.children) {
          const found = findCategory(cat.children, id);
          if (found) return found;
        }
      }
      return null;
    };

    const category = findCategory(categories, categoryId);
    setCategoryToDelete({ id: categoryId, name: category?.name || 'this category' });
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!categoryToDelete) return;

    try {
      await dispatch(deleteCategory(categoryToDelete.id)).unwrap();
      showToast.success('Category deleted successfully');
      dispatch(fetchCategories());
      setDeleteModalOpen(false);
      setCategoryToDelete(null);
    } catch (error) {
      // Check if error contains product count information
      if (error?.hasProducts) {
        showToast.error(error.message || `Cannot delete category with ${error.productsCount} associated products`);
      } else if (error?.hasChildren) {
        showToast.error(error.message || 'Cannot delete category with subcategories');
      } else {
        showToast.error(error?.message || 'Failed to delete category');
      }
      setDeleteModalOpen(false);
      setCategoryToDelete(null);
    }
  };

  const handleCancelDelete = () => {
    setDeleteModalOpen(false);
    setCategoryToDelete(null);
  };

  const handleSave = async (categoryData) => {
    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('name', categoryData.name);
      formData.append('slug', categoryData.slug);
      formData.append('description', categoryData.description || '');
      formData.append('status', categoryData.status);
      
      // Only add parentId if it's not empty (for root categories, parentId should be null)
      if (categoryData.parentId) {
        formData.append('parentId', categoryData.parentId);
      }
      
      // Add image if provided
      if (categoryData.image) {
        formData.append('image', categoryData.image);
      }

      // Check if we're editing or creating
      if (selectedCategory?.id) {
        // Update existing category
        await dispatch(updateCategory({ id: selectedCategory.id, data: formData })).unwrap();
        showToast.success('Category updated successfully');
      } else {
        // Create new category
        await dispatch(createCategory(formData)).unwrap();
        showToast.success('Category created successfully');
      }
      
      // Refresh the category tree
      dispatch(fetchCategories());
      
      // Clear the selected category to close the form
      dispatch(setSelectedCategory(null));
    } catch (error) {
      showToast.error(error || `Failed to ${selectedCategory?.id ? 'update' : 'create'} category`);
    }
  };

  const handleCancel = () => {
    dispatch(setSelectedCategory(null));
  };

  const handleAddCategory = () => {
    dispatch(setSelectedCategory({}));
  };

  const handleAddSubcategory = (parentId) => {
    // Create a new category object with the parent pre-filled
    dispatch(setSelectedCategory({ parentId }));
  };

  if (loading && categories.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <Box>
      <PageTitle 
        title="Category Management"
        actions={
          <Button 
            variant="contained" 
            color="primary"
            onClick={handleAddCategory}
            aria-label="Add new category"
          >
            Add Category
          </Button>
        }
      />
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <CategoryTree 
            categories={categories}
            onReorder={handleReorder}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onAddSubcategory={handleAddSubcategory}
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <CategoryForm 
            category={selectedCategory}
            onSave={handleSave}
            onCancel={handleCancel}
          />
          
          {selectedCategory && selectedCategory.id && (
            <CategoryProductList 
              categoryId={selectedCategory.id} 
              categoryName={selectedCategory.name} 
            />
          )}
        </Grid>
      </Grid>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        open={deleteModalOpen}
        title="Delete Category"
        message={`Are you sure you want to delete "${categoryToDelete?.name}"? This action cannot be undone.`}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
        confirmText="Delete"
        cancelText="Cancel"
        severity="error"
      />
    </Box>
  );
};

export default Categories;
