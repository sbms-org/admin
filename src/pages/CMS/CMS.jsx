import React from 'react';
import { Box, Tabs, Tab } from '@mui/material';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import PageTitle from '../../components/common/PageTitle';

const CMS = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Determine active tab based on current path
  const getActiveTab = () => {
    if (location.pathname.includes('/cms/pages')) return 1;
    return 0; // Default to banners
  };

  const activeTab = getActiveTab();

  const handleTabChange = (event, newValue) => {
    if (newValue === 0) navigate('/cms/banners');
    else if (newValue === 1) navigate('/cms/pages');
  };

  return (
    <Box>
      <PageTitle title="Content Management" />
      
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange}>
          <Tab label="Banners" />
          <Tab label="Static Pages" />
        </Tabs>
      </Box>

      <Box sx={{ p: 0 }}>
        <Outlet />
      </Box>
    </Box>
  );
};

export default CMS;
