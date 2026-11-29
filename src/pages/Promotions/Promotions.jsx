import { useState, useEffect, useCallback } from 'react';
import {
  Box, Button, Card, CardContent, Typography, Grid,
  Chip, IconButton, Tooltip, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, MenuItem,
  Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Alert, CircularProgress,
  FormControl, InputLabel, Select, Tab, Tabs
} from '@mui/material';
import {
  Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon,
  PlayArrow as PlayIcon, Stop as StopIcon,
  NotificationsActive as NotifyIcon
} from '@mui/icons-material';
import { promotionService } from '../../services/promotions';
import { showToast } from '../../utils/toast';
import PageTitle from '../../components/common/PageTitle';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import { format } from 'date-fns';

const Promotions = () => {
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [editingPromotion, setEditingPromotion] = useState(null);
  const [selectedPromotion, setSelectedPromotion] = useState(null);
  const [offers, setOffers] = useState([]);
  const [offersLoading, setOffersLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '', description: '', start_date: '', end_date: '', status: 'draft'
  });
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchPromotions = useCallback(async () => {
    try {
      setLoading(true);
      const data = await promotionService.getPromotions({});
      setPromotions(data.promotions);
    } catch (err) {
      showToast.error('Failed to load promotions');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPromotions(); }, [fetchPromotions]);

  const fetchOffers = async (promotion) => {
    try {
      setOffersLoading(true);
      setSelectedPromotion(promotion);
      const data = await promotionService.getPromotionOffers(promotion.id);
      setOffers(data);
    } catch (err) {
      showToast.error('Failed to load offers');
    } finally {
      setOffersLoading(false);
    }
  };

  const handleOpenForm = (promotion = null) => {
    if (promotion) {
      setEditingPromotion(promotion);
      setFormData({
        title: promotion.title || '',
        description: promotion.description || '',
        start_date: promotion.start_date ? promotion.start_date.slice(0, 16) : '',
        end_date: promotion.end_date ? promotion.end_date.slice(0, 16) : '',
        status: promotion.status || 'draft'
      });
    } else {
      setEditingPromotion(null);
      setFormData({ title: '', description: '', start_date: '', end_date: '', status: 'draft' });
    }
    setFormOpen(true);
  };

  const handleSave = async () => {
    try {
      const payload = {
        ...formData,
        start_date: new Date(formData.start_date).toISOString(),
        end_date: new Date(formData.end_date).toISOString()
      };

      if (editingPromotion) {
        await promotionService.updatePromotion(editingPromotion.id, payload);
        showToast.success('Promotion updated');
      } else {
        await promotionService.createPromotion(payload);
        showToast.success('Promotion created');
      }
      setFormOpen(false);
      fetchPromotions();
    } catch (err) {
      showToast.error('Failed to save promotion');
    }
  };

  const handleActivate = async (promotion) => {
    try {
      await promotionService.activatePromotion(promotion.id);
      showToast.success('Promotion activated');
      fetchPromotions();
    } catch (err) {
      showToast.error('Failed to activate');
    }
  };

  const handleEnd = async (promotion) => {
    try {
      await promotionService.endPromotion(promotion.id);
      showToast.success('Promotion ended');
      fetchPromotions();
    } catch (err) {
      showToast.error('Failed to end promotion');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await promotionService.deletePromotion(deleteTarget.id);
      showToast.success('Promotion deleted');
      setConfirmOpen(false);
      setDeleteTarget(null);
      fetchPromotions();
    } catch (err) {
      showToast.error('Failed to delete');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'success';
      case 'draft': return 'default';
      case 'ended': return 'warning';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };

  const filteredPromotions = tabValue === 0
    ? promotions
    : promotions.filter(p => p.status === ['active', 'draft', 'ended', 'cancelled'][tabValue - 1]);

  const renderForm = () => (
    <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="sm" fullWidth>
      <DialogTitle>{editingPromotion ? 'Edit Promotion' : 'Create Promotion'}</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
          <TextField label="Title" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} required fullWidth />
          <TextField label="Description" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} multiline rows={3} fullWidth />
          <TextField label="Start Date" type="datetime-local" value={formData.start_date} onChange={e => setFormData({ ...formData, start_date: e.target.value })} required fullWidth InputLabelProps={{ shrink: true }} />
          <TextField label="End Date" type="datetime-local" value={formData.end_date} onChange={e => setFormData({ ...formData, end_date: e.target.value })} required fullWidth InputLabelProps={{ shrink: true }} />
          {!editingPromotion && (
            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })} label="Status">
                <MenuItem value="draft">Draft</MenuItem>
                <MenuItem value="active">Active</MenuItem>
              </Select>
            </FormControl>
          )}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setFormOpen(false)}>Cancel</Button>
        <Button onClick={handleSave} variant="contained" disabled={!formData.title || !formData.start_date || !formData.end_date}>
          {editingPromotion ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  );

  const renderOffersDialog = () => (
    <Dialog open={!!selectedPromotion} onClose={() => setSelectedPromotion(null)} maxWidth="md" fullWidth>
      <DialogTitle>Offers for: {selectedPromotion?.title}</DialogTitle>
      <DialogContent>
        {offersLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress /></Box>
        ) : offers.length === 0 ? (
          <Typography color="text.secondary" sx={{ py: 2 }}>No offers yet from sellers.</Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Pharmacy</TableCell>
                  <TableCell>Product</TableCell>
                  <TableCell>Original</TableCell>
                  <TableCell>Offer</TableCell>
                  <TableCell>Discount</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {offers.map(offer => (
                  <TableRow key={offer.id}>
                    <TableCell>{offer.pharmacy?.store_name || 'N/A'}</TableCell>
                    <TableCell>{offer.product?.name || 'N/A'}</TableCell>
                    <TableCell>Br {parseFloat(offer.original_price).toFixed(2)}</TableCell>
                    <TableCell><strong>Br {parseFloat(offer.offer_price).toFixed(2)}</strong></TableCell>
                    <TableCell>
                      {offer.discount_type === 'percentage'
                        ? `${offer.discount_value}%`
                        : `Br ${parseFloat(offer.discount_value).toFixed(2)}`}
                    </TableCell>
                    <TableCell>
                      <Chip size="small" label={offer.is_active ? 'Active' : 'Inactive'} color={offer.is_active ? 'success' : 'default'} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setSelectedPromotion(null)}>Close</Button>
      </DialogActions>
    </Dialog>
  );

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>;
  }

  return (
    <Box>
      <PageTitle title="Promotions" subtitle="Manage promotion campaigns and view seller offers" />

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 3 }}>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenForm()}>
          Create Promotion
        </Button>
      </Box>

      <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ mb: 3 }}>
        <Tab label="All" />
        <Tab label="Active" />
        <Tab label="Draft" />
        <Tab label="Ended" />
        <Tab label="Cancelled" />
      </Tabs>

      <Grid container spacing={3}>
        {filteredPromotions.length === 0 ? (
          <Grid item xs={12}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 6 }}>
                <Typography color="text.secondary">No promotions found</Typography>
              </CardContent>
            </Card>
          </Grid>
        ) : filteredPromotions.map(promotion => (
          <Grid item xs={12} md={6} lg={4} key={promotion.id}>
            <Card sx={{ position: 'relative' }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="h6">{promotion.title}</Typography>
                  <Chip label={promotion.status} size="small" color={getStatusColor(promotion.status)} />
                </Box>
                {promotion.description && (
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {promotion.description}
                  </Typography>
                )}
                <Typography variant="caption" display="block" color="text.secondary">
                  Start: {promotion.start_date ? format(new Date(promotion.start_date), 'MMM dd, yyyy HH:mm') : 'N/A'}
                </Typography>
                <Typography variant="caption" display="block" color="text.secondary" sx={{ mb: 2 }}>
                  End: {promotion.end_date ? format(new Date(promotion.end_date), 'MMM dd, yyyy HH:mm') : 'N/A'}
                </Typography>
                <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                  <Button size="small" variant="outlined" onClick={() => fetchOffers(promotion)}>
                    View Offers
                  </Button>
                  {promotion.status === 'draft' && (
                    <Button size="small" color="success" variant="contained" startIcon={<PlayIcon />} onClick={() => handleActivate(promotion)}>
                      Activate
                    </Button>
                  )}
                  {promotion.status === 'active' && (
                    <Button size="small" color="warning" variant="contained" startIcon={<StopIcon />} onClick={() => handleEnd(promotion)}>
                      End
                    </Button>
                  )}
                  <Tooltip title="Edit">
                    <IconButton size="small" onClick={() => handleOpenForm(promotion)}><EditIcon fontSize="small" /></IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton size="small" color="error" onClick={() => { setDeleteTarget(promotion); setConfirmOpen(true); }}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {renderForm()}
      {renderOffersDialog()}

      <ConfirmationModal
        open={confirmOpen}
        title="Delete Promotion"
        message={`Delete "${deleteTarget?.title}"? This cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => { setConfirmOpen(false); setDeleteTarget(null); }}
        confirmText="Delete"
        severity="error"
      />
    </Box>
  );
};

export default Promotions;
