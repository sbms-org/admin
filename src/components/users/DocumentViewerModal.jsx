import { useState } from 'react';
import PropTypes from 'prop-types';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  IconButton,
  Tabs,
  Tab,
  Alert,
  CircularProgress
} from '@mui/material';
import {
  Close as CloseIcon,
  Download as DownloadIcon,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon
} from '@mui/icons-material';

const DocumentViewerModal = ({ open, onClose, seller }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [zoom, setZoom] = useState(100);
  const [imageLoading, setImageLoading] = useState(true);
  const [imageError, setImageError] = useState(false);

  if (!seller) return null;

  // Extract documents from seller object
  const documents = [];
  
  // Check for business license
  const businessLicense = seller.business_license_url || seller.businessLicense || seller.seller?.businessLicense;
  if (businessLicense) {
    documents.push({
      name: 'Business License',
      url: businessLicense,
      type: getFileType(businessLicense)
    });
  }

  // Check for verification document (Tax Certificate)
  const verificationDoc = seller.verification_doc_url || seller.taxCertificate || seller.seller?.taxCertificate;
  if (verificationDoc) {
    documents.push({
      name: 'Verification Document',
      url: verificationDoc,
      type: getFileType(verificationDoc)
    });
  }

  // Check for ID document
  if (seller.idDocument || seller.seller?.idDocument) {
    documents.push({
      name: 'ID Document',
      url: seller.idDocument || seller.seller?.idDocument,
      type: getFileType(seller.idDocument || seller.seller?.idDocument)
    });
  }

  // Check for additional documents array
  if (seller.documents && Array.isArray(seller.documents)) {
    seller.documents.forEach((doc, index) => {
      documents.push({
        name: doc.name || `Document ${index + 1}`,
        url: doc.url || doc,
        type: getFileType(doc.url || doc)
      });
    });
  }

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    setZoom(100);
    setImageLoading(true);
    setImageError(false);
  };

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev + 25, 200));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(prev - 25, 50));
  };

  const handleDownload = (url, name) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImageLoad = () => {
    setImageLoading(false);
    setImageError(false);
  };

  const handleImageError = () => {
    setImageLoading(false);
    setImageError(true);
  };

  const currentDocument = documents[activeTab];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          height: '90vh',
          maxHeight: '90vh'
        }
      }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h6">
          Seller Documents - {seller.store_name || seller.businessName || (seller.user ? `${seller.user.first_name} ${seller.user.last_name}` : (seller.fullName || 'Seller'))}
        </Typography>
        <IconButton onClick={onClose} size="small" aria-label="Close document viewer">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      {documents.length === 0 ? (
        <DialogContent>
          <Alert severity="info">
            No documents available for this seller application.
          </Alert>
        </DialogContent>
      ) : (
        <>
          <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 3 }}>
            <Tabs
              value={activeTab}
              onChange={handleTabChange}
              variant="scrollable"
              scrollButtons="auto"
            >
              {documents.map((doc, index) => (
                <Tab key={index} label={doc.name} />
              ))}
            </Tabs>
          </Box>

          <DialogContent sx={{ p: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {currentDocument && (
              <>
                {/* Toolbar */}
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    p: 2,
                    borderBottom: 1,
                    borderColor: 'divider',
                    bgcolor: 'background.default'
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    {currentDocument.name} ({currentDocument.type.toUpperCase()})
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    {currentDocument.type === 'image' && (
                      <>
                        <IconButton size="small" onClick={handleZoomOut} disabled={zoom <= 50} aria-label="Zoom out">
                          <ZoomOutIcon />
                        </IconButton>
                        <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', px: 1 }}>
                          {zoom}%
                        </Typography>
                        <IconButton size="small" onClick={handleZoomIn} disabled={zoom >= 200} aria-label="Zoom in">
                          <ZoomInIcon />
                        </IconButton>
                      </>
                    )}
                    <IconButton
                      size="small"
                      onClick={() => handleDownload(currentDocument.url, currentDocument.name)}
                      title="Download"
                      aria-label="Download document"
                    >
                      <DownloadIcon />
                    </IconButton>
                  </Box>
                </Box>

                {/* Document Viewer */}
                <Box
                  sx={{
                    flexGrow: 1,
                    overflow: 'auto',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: 'grey.100',
                    p: 2
                  }}
                >
                  {currentDocument.type === 'image' ? (
                    <Box sx={{ position: 'relative', width: '100%', textAlign: 'center' }}>
                      {imageLoading && (
                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                          <CircularProgress />
                        </Box>
                      )}
                      {imageError ? (
                        <Alert severity="error">
                          Failed to load image. The file may be corrupted or the URL is invalid.
                        </Alert>
                      ) : (
                        <img
                          src={currentDocument.url}
                          alt={currentDocument.name}
                          style={{
                            maxWidth: '100%',
                            height: 'auto',
                            transform: `scale(${zoom / 100})`,
                            transformOrigin: 'center',
                            transition: 'transform 0.2s',
                            display: imageLoading ? 'none' : 'block',
                            margin: '0 auto'
                          }}
                          onLoad={handleImageLoad}
                          onError={handleImageError}
                        />
                      )}
                    </Box>
                  ) : currentDocument.type === 'pdf' ? (
                    <Box sx={{ width: '100%', height: '100%' }}>
                      <iframe
                        src={currentDocument.url}
                        title={currentDocument.name}
                        style={{
                          width: '100%',
                          height: '100%',
                          border: 'none',
                          minHeight: '500px'
                        }}
                      />
                    </Box>
                  ) : (
                    <Alert severity="warning">
                      Preview not available for this file type. Please download to view.
                    </Alert>
                  )}
                </Box>
              </>
            )}
          </DialogContent>
        </>
      )}

      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} variant="outlined" aria-label="Close">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// Helper function to determine file type from URL
function getFileType(url) {
  if (!url) return 'unknown';
  
  const urlLower = url.toLowerCase();
  
  if (urlLower.endsWith('.pdf')) {
    return 'pdf';
  }
  
  if (
    urlLower.endsWith('.jpg') ||
    urlLower.endsWith('.jpeg') ||
    urlLower.endsWith('.png') ||
    urlLower.endsWith('.gif') ||
    urlLower.endsWith('.webp') ||
    urlLower.endsWith('.bmp')
  ) {
    return 'image';
  }
  
  return 'unknown';
}

DocumentViewerModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  seller: PropTypes.shape({
    id: PropTypes.number,
    businessName: PropTypes.string,
    fullName: PropTypes.string,
    businessLicense: PropTypes.string,
    taxCertificate: PropTypes.string,
    idDocument: PropTypes.string,
    documents: PropTypes.array,
    seller: PropTypes.shape({
      businessName: PropTypes.string,
      businessLicense: PropTypes.string,
      taxCertificate: PropTypes.string,
      idDocument: PropTypes.string
    })
  })
};

export default DocumentViewerModal;
