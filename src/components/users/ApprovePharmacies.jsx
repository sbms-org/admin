import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Chip,
  Avatar,
  Divider,
  Link
} from '@mui/material';
import {
  LocalPharmacy as PharmacyIcon,
  Person as PersonIcon,
  Description as DocumentIcon,
  CalendarToday as CalendarIcon
} from '@mui/icons-material';
import { fetchPendingPharmacies, approvePharmacy, rejectPharmacy } from '../../store/userSlice';
import LoadingSpinner from '../common/LoadingSpinner';
import ConfirmationModal from '../common/ConfirmationModal';
import DocumentViewerModal from './DocumentViewerModal';
import RejectionModal from './RejectionModal';
import PharmacyDetailsModal from './PharmacyDetailsModal';
import { formatDate } from '../../utils/formatters';
import { showSuccess, showError } from '../../utils/toast';

const ApprovePharmacies = () => {
  const dispatch = useDispatch();
  const { pendingPharmacies, loading, error } = useSelector((state) => state.users);
  const [documentModalOpen, setDocumentModalOpen] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedPharmacy, setSelectedPharmacy] = useState(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    dispatch(fetchPendingPharmacies());
  }, [dispatch]);

  const handleViewDocuments = (pharmacy) => {
    setSelectedPharmacy(pharmacy);
    setDocumentModalOpen(true);
  };

  const handleViewDetails = (pharmacy) => {
    setSelectedPharmacy(pharmacy);
    setDetailsModalOpen(true);
  };

  const handleCloseDocumentModal = () => {
    setDocumentModalOpen(false);
    setSelectedPharmacy(null);
  };

  const handleCloseDetailsModal = () => {
    setDetailsModalOpen(false);
    setSelectedPharmacy(null);
  };

  const handleApprove = (pharmacy) => {
    setSelectedPharmacy(pharmacy);
    setConfirmModalOpen(true);
  };

  const handleConfirmApprove = async () => {
    if (!selectedPharmacy) return;

    setProcessing(true);
    try {
      await dispatch(approvePharmacy({
        id: selectedPharmacy.id,
        data: {}
      })).unwrap();
      
      showSuccess(`Pharmacy "${selectedPharmacy.store_name || 'application'}" has been approved successfully`);
      setConfirmModalOpen(false);
      setSelectedPharmacy(null);
    } catch (error) {
      showError(error || 'Failed to approve pharmacy');
    } finally {
      setProcessing(false);
    }
  };

  const handleCancelApprove = () => {
    setConfirmModalOpen(false);
    setSelectedPharmacy(null);
  };

  const handleReject = (pharmacy) => {
    setSelectedPharmacy(pharmacy);
    setRejectModalOpen(true);
  };

  const handleConfirmReject = async (reason) => {
    if (!selectedPharmacy) return;

    setProcessing(true);
    try {
      await dispatch(rejectPharmacy({
        id: selectedPharmacy.id,
        reason
      })).unwrap();
      
      showSuccess(`Pharmacy "${selectedPharmacy.store_name || 'application'}" has been rejected`);
      setRejectModalOpen(false);
      setSelectedPharmacy(null);
    } catch (error) {
      showError(error || 'Failed to reject pharmacy');
    } finally {
      setProcessing(false);
    }
  };

  const handleCloseRejectModal = () => {
    setRejectModalOpen(false);
    setSelectedPharmacy(null);
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  if (!pendingPharmacies || pendingPharmacies.length === 0) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h6" color="text.secondary">
          No pending pharmacy applications
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          All pharmacy applications have been reviewed
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {pendingPharmacies.length} pending pharmacy application{pendingPharmacies.length !== 1 ? 's' : ''}
      </Typography>

      <Grid container spacing={3}>
        {pendingPharmacies.map((pharmacy) => (
          <Grid item xs={12} md={6} lg={4} key={pharmacy.id}>
            <Card
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 4
                }
              }}
            >
              <CardContent sx={{ flexGrow: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar
                    sx={{
                      bgcolor: 'primary.main',
                      width: 48,
                      height: 48,
                      mr: 2
                    }}
                  >
                    <PharmacyIcon />
                  </Avatar>
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="h6" component="div" noWrap>
                      {pharmacy.store_name || 'N/A'}
                    </Typography>
                    <Chip
                      label="Pending"
                      color="warning"
                      size="small"
                      sx={{ mt: 0.5 }}
                    />
                  </Box>
                </Box>

                <Divider sx={{ my: 2 }} />

                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                  <PersonIcon sx={{ color: 'text.secondary', mr: 1, fontSize: 20 }} />
                  <Typography variant="body2" color="text.secondary">
                    Applicant:
                  </Typography>
                  <Typography variant="body2" sx={{ ml: 1, fontWeight: 500 }}>
                    {pharmacy.profile ? `${pharmacy.profile.first_name || ''} ${pharmacy.profile.last_name || ''}`.trim() : 'N/A'}
                  </Typography>
                </Box>

                <Box sx={{ mb: 1.5 }}>
                  <Typography variant="body2" color="text.secondary">
                    License: <Box component="span" sx={{ color: 'text.primary', fontWeight: 500 }}>{pharmacy.business_registration || 'N/A'}</Box>
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Biz Email: <Box component="span" sx={{ color: 'text.primary', fontWeight: 500 }}>{pharmacy.business_email || 'N/A'}</Box>
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5, flexWrap: 'wrap', gap: 1 }}>
                  <DocumentIcon sx={{ color: 'text.secondary', mr: 1, fontSize: 20 }} />
                  <Typography variant="body2" color="text.secondary">
                    Review:
                  </Typography>
                  <Link
                    component="button"
                    variant="body2"
                    onClick={() => handleViewDetails(pharmacy)}
                  >
                    Details
                  </Link>
                  <Typography variant="body2" color="text.disabled">|</Typography>
                  <Link
                    component="button"
                    variant="body2"
                    onClick={() => handleViewDocuments(pharmacy)}
                  >
                    Licenses
                  </Link>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <CalendarIcon sx={{ color: 'text.secondary', mr: 1, fontSize: 20 }} />
                  <Typography variant="body2" color="text.secondary">
                    Registered:
                  </Typography>
                  <Typography variant="body2" sx={{ ml: 1 }}>
                    {formatDate(pharmacy.created_at)}
                  </Typography>
                </Box>
              </CardContent>

              <Divider />

              <CardActions sx={{ p: 2, justifyContent: 'space-between' }}>
                <Button
                  variant="outlined"
                  color="error"
                  size="small"
                  onClick={() => handleReject(pharmacy)}
                >
                  Reject
                </Button>
                <Button
                  variant="contained"
                  color="success"
                  size="small"
                  onClick={() => handleApprove(pharmacy)}
                >
                  Approve
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      <DocumentViewerModal
        open={documentModalOpen}
        onClose={handleCloseDocumentModal}
        seller={selectedPharmacy}
      />

      <ConfirmationModal
        open={confirmModalOpen}
        title="Approve Pharmacy Application"
        message={`Are you sure you want to approve the pharmacy application for "${selectedPharmacy?.store_name || 'this pharmacy'}"? The pharmacist will be granted access to the pharmacy dashboard.`}
        onConfirm={handleConfirmApprove}
        onCancel={handleCancelApprove}
        confirmText={processing ? 'Approving...' : 'Approve'}
        cancelText="Cancel"
        severity="info"
      />

      <RejectionModal
        open={rejectModalOpen}
        onClose={handleCloseRejectModal}
        onConfirm={handleConfirmReject}
        sellerName={selectedPharmacy?.store_name || 'this pharmacy'}
        loading={processing}
      />

      <PharmacyDetailsModal
        open={detailsModalOpen}
        onClose={handleCloseDetailsModal}
        pharmacy={selectedPharmacy}
      />
    </Box>
  );
};

export default ApprovePharmacies;
