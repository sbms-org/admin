import React, { useState } from 'react';
import { Box, Tabs, Tab } from '@mui/material';
import PageTitle from '../../components/common/PageTitle';
import SalesReport from '../../components/reports/SalesReport';
import ProductPerformance from '../../components/reports/ProductPerformance';
import SellerPerformance from '../../components/reports/SellerPerformance';

const Reports = () => {
  const [activeTab, setActiveTab] = useState(0);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  return (
    <Box>
      <PageTitle title="Reports & Analytics" />
      
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange}>
          <Tab label="Sales Report" />
          <Tab label="Product Performance" />
          <Tab label="Seller Performance" />
        </Tabs>
      </Box>

      {activeTab === 0 && <SalesReport />}
      {activeTab === 1 && <ProductPerformance />}
      {activeTab === 2 && <SellerPerformance />}
    </Box>
  );
};

export default Reports;
