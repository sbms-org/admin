import React, { useState } from 'react';
import { Box, Tabs, Tab } from '@mui/material';
import PageTitle from '../../components/common/PageTitle';
import TransactionList from '../../components/payments/TransactionList';
import PaymentLogs from '../../components/payments/PaymentLogs';
import ChapaConfig from '../../components/payments/ChapaConfig';

const Payments = () => {
  const [activeTab, setActiveTab] = useState(0);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  return (
    <Box>
      <PageTitle title="Payment Management" />
      
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange}>
          <Tab label="Transactions" />
          <Tab label="Payment Logs" />
          <Tab label="Chapa Configuration" />
        </Tabs>
      </Box>

      {activeTab === 0 && <TransactionList />}
      {activeTab === 1 && <PaymentLogs />}
      {activeTab === 2 && <ChapaConfig />}
    </Box>
  );
};

export default Payments;
