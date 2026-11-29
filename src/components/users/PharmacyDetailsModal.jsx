import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  Typography,
  Box,
  Divider,
  Avatar,
  Chip,
  IconButton
} from '@mui/material';
import {
  Close as CloseIcon,
  Store as StoreIcon,
  Business as BusinessIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  AccountBalance as BankIcon,
  Description as DocIcon,
  LocationOn as LocationIcon
} from '@mui/icons-material';
import { formatDate } from '../../utils/formatters';

const PharmacyDetailsModal = ({ open, onClose, pharmacy }) => {
  if (!pharmacy) return null;

  const profile = pharmacy.profile || {};

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <StoreIcon color="primary" sx={{ mr: 1 }} />
          <Typography variant="h6">Pharmacy Details</Typography>
        </Box>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <Grid container spacing={3}>
          {/* Header Info */}
          <Grid item xs={12} sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Avatar
              src={pharmacy.store_logo}
              sx={{ width: 64, height: 64, mr: 2, bgcolor: 'primary.light' }}
            >
              <StoreIcon fontSize="large" />
            </Avatar>
            <Box>
              <Typography variant="h5" fontWeight={600}>
                {pharmacy.store_name}
              </Typography>
              <Chip label="Pending Review" color="warning" size="small" sx={{ mt: 0.5 }} />
            </Box>
          </Grid>

          {/* Pharmacist Info */}
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle1" fontWeight={600} gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <BusinessIcon fontSize="small" sx={{ mr: 1 }} /> General Information
            </Typography>
            <Box sx={{ pl: 4 }}>
              <Typography variant="body2" color="text.secondary">Pharmacist Name:</Typography>
              <Typography variant="body1" gutterBottom>{profile.first_name} {profile.last_name}</Typography>
              
              <Typography variant="body2" color="text.secondary">Business Email:</Typography>
              <Typography variant="body1" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <EmailIcon fontSize="inherit" sx={{ mr: 1 }} /> {pharmacy.business_email || profile.email}
              </Typography>

              <Typography variant="body2" color="text.secondary">Business Phone:</Typography>
              <Typography variant="body1" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <PhoneIcon fontSize="inherit" sx={{ mr: 1 }} /> {pharmacy.business_phone || 'N/A'}
              </Typography>

              <Typography variant="body2" color="text.secondary">Registered Date:</Typography>
              <Typography variant="body1">{formatDate(pharmacy.created_at)}</Typography>
            </Box>
          </Grid>

          {/* Location & License */}
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle1" fontWeight={600} gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <DocIcon fontSize="small" sx={{ mr: 1 }} /> Business & Location
            </Typography>
            <Box sx={{ pl: 4 }}>
              <Typography variant="body2" color="text.secondary">License Number:</Typography>
              <Typography variant="body1" gutterBottom>{pharmacy.business_registration || 'N/A'}</Typography>

              <Typography variant="body2" color="text.secondary">Address:</Typography>
              <Typography variant="body1" gutterBottom sx={{ display: 'flex', alignItems: 'start' }}>
                <LocationIcon fontSize="inherit" sx={{ mr: 1, mt: 0.5 }} /> {pharmacy.business_address || 'N/A'}
              </Typography>

              {pharmacy.latitude && (
                <Typography variant="caption" color="text.secondary">
                  Coordinates: {pharmacy.latitude.toFixed(4)}, {pharmacy.longitude.toFixed(4)}
                </Typography>
              )}
            </Box>
          </Grid>

          <Grid item xs={12}>
            <Divider />
          </Grid>

          {/* Bank Info */}
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle1" fontWeight={600} gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <BankIcon fontSize="small" sx={{ mr: 1 }} /> Financial Information
            </Typography>
            <Box sx={{ pl: 4 }}>
              <Typography variant="body2" color="text.secondary">Bank Name:</Typography>
              <Typography variant="body1" gutterBottom>{pharmacy.bank_name || 'N/A'}</Typography>

              <Typography variant="body2" color="text.secondary">Account Name:</Typography>
              <Typography variant="body1" gutterBottom>{pharmacy.bank_account_name || 'N/A'}</Typography>

              <Typography variant="body2" color="text.secondary">Account Number:</Typography>
              <Typography variant="body1">{pharmacy.bank_account_number || 'N/A'}</Typography>
            </Box>
          </Grid>

          {/* Description */}
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle1" fontWeight={600} gutterBottom>
              Description
            </Typography>
            <Box sx={{ pl: 1 }}>
              <Typography variant="body2" sx={{ fontStyle: 'italic' }}>
                {pharmacy.store_description || 'No description provided.'}
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} variant="outlined">Close</Button>
        <Box sx={{ flexGrow: 1 }} />
      </DialogActions>
    </Dialog>
  );
};

export default PharmacyDetailsModal;
