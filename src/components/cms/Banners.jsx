import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  Typography,
  CircularProgress,
  Alert
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { cmsService } from '../../services/cms';
import { promotionService } from '../../services/promotions';
import { showToast } from '../../utils/toast';
import BannerCard from './BannerCard';
import BannerFormModal from './BannerFormModal';
import ConfirmationModal from '../common/ConfirmationModal';

const Banners = () => {
  const [banners, setBanners] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reordering, setReordering] = useState(false);
  
  // Form modal state
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [selectedBanner, setSelectedBanner] = useState(null);
  
  // Confirmation modal state
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [bannerToDelete, setBannerToDelete] = useState(null);

  useEffect(() => {
    fetchBanners();
    fetchPromotions();
  }, []);

  const fetchPromotions = async () => {
    try {
      const data = await promotionService.getPromotions({});
      setPromotions(data.promotions || []);
    } catch (err) {
      console.error('Failed to load promotions', err);
    }
  };

  const fetchBanners = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await cmsService.getBanners();
      setBanners(response.data || response || []);
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to load banners';
      setError(errorMessage);
      showToast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (banner) => {
    setSelectedBanner(banner);
    setFormModalOpen(true);
  };

  const handleDelete = (banner) => {
    setBannerToDelete(banner);
    setConfirmModalOpen(true);
  };

  const handleAddBanner = () => {
    setSelectedBanner(null);
    setFormModalOpen(true);
  };

  const handleFormClose = () => {
    setFormModalOpen(false);
    setSelectedBanner(null);
  };

  const handleFormSave = async (formData, bannerId) => {
    try {
      if (bannerId) {
        // Update existing banner
        await cmsService.updateBanner(bannerId, formData);
        showToast.success('Banner updated successfully');
      } else {
        // Create new banner
        await cmsService.createBanner(formData);
        showToast.success('Banner created successfully');
      }
      
      // Refresh the banner list
      await fetchBanners();
      
      // Close the form modal
      setFormModalOpen(false);
      setSelectedBanner(null);
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to save banner';
      showToast.error(errorMessage);
      throw err; // Re-throw to let the form handle it
    }
  };

  const handleConfirmDelete = async () => {
    if (!bannerToDelete) return;

    try {
      await cmsService.deleteBanner(bannerToDelete.id);
      showToast.success('Banner deleted successfully');
      
      // Refresh the banner list
      await fetchBanners();
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to delete banner';
      showToast.error(errorMessage);
    } finally {
      setConfirmModalOpen(false);
      setBannerToDelete(null);
    }
  };

  const handleCancelDelete = () => {
    setConfirmModalOpen(false);
    setBannerToDelete(null);
  };

  const handleDragEnd = async (result) => {
    // Dropped outside the list
    if (!result.destination) {
      return;
    }

    // No position change
    if (result.destination.index === result.source.index) {
      return;
    }

    // Reorder the banners array
    const reorderedBanners = Array.from(banners);
    const [movedBanner] = reorderedBanners.splice(result.source.index, 1);
    reorderedBanners.splice(result.destination.index, 0, movedBanner);

    // Update local state optimistically
    setBanners(reorderedBanners);

    // Send the new order to the backend
    try {
      setReordering(true);
      const order = reorderedBanners.map((banner, index) => ({
        id: banner.id,
        sortOrder: index
      }));

      await cmsService.reorderBanners(order);
      showToast.success('Banner order updated successfully');
    } catch (err) {
      // Revert on error
      setBanners(banners);
      const errorMessage = err.response?.data?.message || 'Failed to update banner order';
      showToast.error(errorMessage);
    } finally {
      setReordering(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 2 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Button variant="contained" onClick={fetchBanners}>
          Retry
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6">
          Banners ({banners.length})
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleAddBanner}
        >
          Add Banner
        </Button>
      </Box>

      {reordering && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Updating banner order...
        </Alert>
      )}

      {banners.length === 0 ? (
        <Card>
          <CardContent>
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="body1" color="text.secondary" gutterBottom>
                No banners found
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Create your first banner to get started
              </Typography>
            </Box>
          </CardContent>
        </Card>
      ) : (
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="banners-list">
            {(provided, snapshot) => (
              <Grid
                container
                spacing={3}
                ref={provided.innerRef}
                {...provided.droppableProps}
                sx={{
                  backgroundColor: snapshot.isDraggingOver ? 'action.hover' : 'transparent',
                  transition: 'background-color 0.2s ease',
                  borderRadius: 1,
                  p: snapshot.isDraggingOver ? 2 : 0
                }}
              >
                {banners.map((banner, index) => (
                  <Draggable
                    key={banner.id}
                    draggableId={String(banner.id)}
                    index={index}
                  >
                    {(provided, snapshot) => (
                      <Grid
                        item
                        xs={12}
                        sm={6}
                        md={4}
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                      >
                        <BannerCard
                          banner={banner}
                          dragHandleProps={provided.dragHandleProps}
                          isDragging={snapshot.isDragging}
                          onEdit={handleEdit}
                          onDelete={handleDelete}
                        />
                      </Grid>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </Grid>
            )}
          </Droppable>
        </DragDropContext>
      )}

      {/* Banner Form Modal */}
      <BannerFormModal
        open={formModalOpen}
        banner={selectedBanner}
        onClose={handleFormClose}
        onSave={handleFormSave}
        promotions={promotions}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        open={confirmModalOpen}
        title="Delete Banner"
        message={`Are you sure you want to delete the banner "${bannerToDelete?.title}"? This action cannot be undone.`}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
        confirmText="Delete"
        cancelText="Cancel"
        severity="error"
      />
    </Box>
  );
};

export default Banners;
