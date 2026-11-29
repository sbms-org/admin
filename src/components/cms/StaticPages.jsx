import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
  CircularProgress,
  Alert,
  Grid
} from '@mui/material';
import { cmsService } from '../../services/cms';
import { formatDateTime } from '../../utils/formatters';
import PageEditor from './PageEditor';

const StaticPages = () => {
  const [pages, setPages] = useState([]);
  const [selectedPage, setSelectedPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPages();
  }, []);

  const fetchPages = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await cmsService.getPages();
      setPages(response.data || response);
      
      // Auto-select first page if available
      if ((response.data || response).length > 0) {
        setSelectedPage((response.data || response)[0]);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load pages');
      console.error('Error fetching pages:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePageSelect = (page) => {
    setSelectedPage(page);
  };

  const handlePageSave = () => {
    // Refresh pages list after save
    fetchPages();
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        {error}
      </Alert>
    );
  }

  return (
    <Grid container spacing={3}>
      <Grid item xs={12} md={4}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Static Pages
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Manage static content pages for your platform
            </Typography>

            {pages.length === 0 ? (
              <Alert severity="info">
                No static pages found. Pages will appear here once created.
              </Alert>
            ) : (
              <List>
                {pages.map((page) => (
                  <ListItem key={page.id} disablePadding>
                    <ListItemButton
                      selected={selectedPage?.id === page.id}
                      onClick={() => handlePageSelect(page)}
                      sx={{
                        borderRadius: 1,
                        mb: 1,
                        '&.Mui-selected': {
                          backgroundColor: 'primary.light',
                          color: 'primary.contrastText',
                          '&:hover': {
                            backgroundColor: 'primary.main',
                          }
                        }
                      }}
                    >
                      <ListItemText
                        primary={page.title}
                        secondary={
                          page.updatedAt
                            ? `Last updated: ${formatDateTime(page.updatedAt)}`
                            : 'Not yet updated'
                        }
                        secondaryTypographyProps={{
                          sx: {
                            color: selectedPage?.id === page.id 
                              ? 'rgba(255, 255, 255, 0.7)' 
                              : 'text.secondary'
                          }
                        }}
                      />
                    </ListItemButton>
                  </ListItem>
                ))}
              </List>
            )}
          </CardContent>
        </Card>
      </Grid>
      
      <Grid item xs={12} md={8}>
        <PageEditor page={selectedPage} onSave={handlePageSave} />
      </Grid>
    </Grid>
  );
};

export default StaticPages;
