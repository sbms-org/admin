import React, { useState } from 'react';
import { Box, Tabs, Tab, Paper } from '@mui/material';
import PageTitle from '../../components/common/PageTitle';
import GeneralSettings from '../../components/settings/GeneralSettings';
import PaymentSettings from '../../components/settings/PaymentSettings';
import EmailSettings from '../../components/settings/EmailSettings';
import SubscriptionSettings from '../../components/settings/SubscriptionSettings';
import FeaturedProductSettings from '../../components/settings/FeaturedProductSettings';
import PlatformFeesSettings from '../../components/settings/PlatformFeesSettings';
import SecuritySettings from '../../components/settings/SecuritySettings';
import NotificationSettings from '../../components/settings/NotificationSettings';

const Settings = () => {
  const [activeTab, setActiveTab] = useState(0);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  return (
    <Box>
      <PageTitle title="Settings" subtitle="Manage platform configuration and preferences" />
      
      <Paper sx={{ display: 'flex', minHeight: '600px' }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          orientation="vertical"
          sx={{
            borderRight: 1,
            borderColor: 'divider',
            minWidth: 200,
            pt: 2
          }}
        >
          <Tab label="General" sx={{ alignItems: 'flex-start', textAlign: 'left', px: 3 }} />
          <Tab label="Payment" sx={{ alignItems: 'flex-start', textAlign: 'left', px: 3 }} />
          <Tab label="Email" sx={{ alignItems: 'flex-start', textAlign: 'left', px: 3 }} />
          <Tab label="Subscription" sx={{ alignItems: 'flex-start', textAlign: 'left', px: 3 }} />
          <Tab label="Featured Products" sx={{ alignItems: 'flex-start', textAlign: 'left', px: 3 }} />
          <Tab label="Fees & Limits" sx={{ alignItems: 'flex-start', textAlign: 'left', px: 3 }} />
          <Tab label="Security" sx={{ alignItems: 'flex-start', textAlign: 'left', px: 3 }} />
          <Tab label="Notifications" sx={{ alignItems: 'flex-start', textAlign: 'left', px: 3 }} />
        </Tabs>
        
        <Box sx={{ flexGrow: 1, p: 3 }}>
          {activeTab === 0 && <GeneralSettings />}
          {activeTab === 1 && <PaymentSettings />}
          {activeTab === 2 && <EmailSettings />}
          {activeTab === 3 && <SubscriptionSettings />}
          {activeTab === 4 && <FeaturedProductSettings />}
          {activeTab === 5 && <PlatformFeesSettings />}
          {activeTab === 6 && <SecuritySettings />}
          {activeTab === 7 && <NotificationSettings />}
        </Box>
      </Paper>
    </Box>
  );
};

export default Settings;
