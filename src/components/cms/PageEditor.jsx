import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  FormControlLabel,
  Switch,
  Typography,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress
} from '@mui/material';
import {
  Save as SaveIcon,
  Visibility as PreviewIcon,
  Close as CloseIcon
} from '@mui/icons-material';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { cmsService } from '../../services/cms';
import toast from 'react-hot-toast';

const PageEditor = ({ page, onSave }) => {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    metaTitle: '',
    metaDescription: '',
    isPublished: false
  });
  const [loading, setLoading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [errors, setErrors] = useState({});

  // Quill editor modules configuration
  const modules = {
    toolbar: [
      [{ header: [1, 2, 3, 4, 5, 6, false] }],
      [{ font: [] }],
      [{ size: [] }],
      ['bold', 'italic', 'underline', 'strike', 'blockquote'],
      [{ list: 'ordered' }, { list: 'bullet' }, { indent: '-1' }, { indent: '+1' }],
      [{ align: [] }],
      [{ color: [] }, { background: [] }],
      ['link', 'image', 'video'],
      ['clean']
    ]
  };

  const formats = [
    'header',
    'font',
    'size',
    'bold',
    'italic',
    'underline',
    'strike',
    'blockquote',
    'list',
    'bullet',
    'indent',
    'align',
    'color',
    'background',
    'link',
    'image',
    'video'
  ];

  // Load page data when page prop changes
  useEffect(() => {
    if (page) {
      setFormData({
        title: page.title || '',
        content: page.content || '',
        metaTitle: page.metaTitle || '',
        metaDescription: page.metaDescription || '',
        isPublished: page.isPublished || false
      });
      setErrors({});
    }
  }, [page]);

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: null
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }

    if (!formData.content.trim() || formData.content === '<p><br></p>') {
      newErrors.content = 'Content is required';
    }

    if (formData.metaTitle && formData.metaTitle.length > 60) {
      newErrors.metaTitle = 'Meta title should be 60 characters or less';
    }

    if (formData.metaDescription && formData.metaDescription.length > 160) {
      newErrors.metaDescription = 'Meta description should be 160 characters or less';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      toast.error('Please fix the errors before saving');
      return;
    }

    if (!page?.id) {
      toast.error('No page selected');
      return;
    }

    try {
      setLoading(true);
      await cmsService.updatePage(page.id, formData);
      toast.success('Page saved successfully');
      
      if (onSave) {
        onSave();
      }
    } catch (error) {
      console.error('Error saving page:', error);
      toast.error(error.response?.data?.message || 'Failed to save page');
    } finally {
      setLoading(false);
    }
  };

  const handlePreview = () => {
    setPreviewOpen(true);
  };

  const handleClosePreview = () => {
    setPreviewOpen(false);
  };

  if (!page) {
    return (
      <Card>
        <CardContent>
          <Alert severity="info">
            Select a page from the list to start editing
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6">
              Edit Page
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                variant="outlined"
                startIcon={<PreviewIcon />}
                onClick={handlePreview}
                disabled={!formData.content || formData.content === '<p><br></p>'}
              >
                Preview
              </Button>
              <Button
                variant="contained"
                startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
                onClick={handleSave}
                disabled={loading}
              >
                {loading ? 'Saving...' : 'Save Changes'}
              </Button>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Title Field */}
            <TextField
              label="Page Title"
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              error={!!errors.title}
              helperText={errors.title}
              fullWidth
              required
            />

            {/* Content Editor */}
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Content <span style={{ color: 'red' }}>*</span>
              </Typography>
              <Box
                sx={{
                  '& .quill': {
                    backgroundColor: 'background.paper',
                    borderRadius: 1,
                    border: errors.content ? '1px solid' : 'none',
                    borderColor: errors.content ? 'error.main' : 'transparent'
                  },
                  '& .ql-toolbar': {
                    borderTopLeftRadius: 4,
                    borderTopRightRadius: 4,
                    backgroundColor: 'background.default',
                    borderColor: 'divider'
                  },
                  '& .ql-container': {
                    borderBottomLeftRadius: 4,
                    borderBottomRightRadius: 4,
                    minHeight: '300px',
                    fontSize: '16px',
                    borderColor: 'divider'
                  },
                  '& .ql-editor': {
                    minHeight: '300px'
                  }
                }}
              >
                <ReactQuill
                  theme="snow"
                  value={formData.content}
                  onChange={(value) => handleChange('content', value)}
                  modules={modules}
                  formats={formats}
                  placeholder="Write your page content here..."
                />
              </Box>
              {errors.content && (
                <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
                  {errors.content}
                </Typography>
              )}
            </Box>

            {/* SEO Fields Section */}
            <Box sx={{ mt: 2 }}>
              <Typography variant="h6" gutterBottom>
                SEO Settings
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Optimize your page for search engines
              </Typography>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField
                  label="Meta Title"
                  value={formData.metaTitle}
                  onChange={(e) => handleChange('metaTitle', e.target.value)}
                  error={!!errors.metaTitle}
                  helperText={
                    errors.metaTitle || 
                    `${formData.metaTitle.length}/60 characters (recommended)`
                  }
                  fullWidth
                  placeholder="Enter a concise title for search engines"
                />

                <TextField
                  label="Meta Description"
                  value={formData.metaDescription}
                  onChange={(e) => handleChange('metaDescription', e.target.value)}
                  error={!!errors.metaDescription}
                  helperText={
                    errors.metaDescription || 
                    `${formData.metaDescription.length}/160 characters (recommended)`
                  }
                  fullWidth
                  multiline
                  rows={3}
                  placeholder="Enter a brief description for search engines"
                />
              </Box>
            </Box>

            {/* Publish Toggle */}
            <Box sx={{ mt: 2 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isPublished}
                    onChange={(e) => handleChange('isPublished', e.target.checked)}
                    color="primary"
                  />
                }
                label={
                  <Box>
                    <Typography variant="body1">
                      {formData.isPublished ? 'Published' : 'Unpublished'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {formData.isPublished 
                        ? 'This page is visible to the public' 
                        : 'This page is hidden from the public'}
                    </Typography>
                  </Box>
                }
              />
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Preview Dialog */}
      <Dialog
        open={previewOpen}
        onClose={handleClosePreview}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">Preview: {formData.title}</Typography>
          <Button
            onClick={handleClosePreview}
            startIcon={<CloseIcon />}
            size="small"
          >
            Close
          </Button>
        </DialogTitle>
        <DialogContent dividers>
          <Box sx={{ p: 2 }}>
            <Typography variant="h4" gutterBottom>
              {formData.title}
            </Typography>
            <Box
              sx={{
                '& img': {
                  maxWidth: '100%',
                  height: 'auto'
                },
                '& a': {
                  color: 'primary.main',
                  textDecoration: 'underline'
                }
              }}
              dangerouslySetInnerHTML={{ __html: formData.content }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClosePreview} variant="contained">
            Close Preview
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

PageEditor.propTypes = {
  page: PropTypes.shape({
    id: PropTypes.number,
    title: PropTypes.string,
    content: PropTypes.string,
    metaTitle: PropTypes.string,
    metaDescription: PropTypes.string,
    isPublished: PropTypes.bool,
    updatedAt: PropTypes.string
  }),
  onSave: PropTypes.func
};

export default PageEditor;
