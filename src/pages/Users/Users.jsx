import { useState } from 'react';
import { Box, Tabs, Tab, Button } from '@mui/material';
import PageTitle from '../../components/common/PageTitle';
import UserList from '../../components/users/UserList';
import ApprovePharmacies from '../../components/users/ApprovePharmacies';

const Users = () => {
  const [activeTab, setActiveTab] = useState(0);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleAddUser = () => {
    // TODO: Implement add user functionality in future task
    console.log('Add user clicked');
  };

  return (
    <Box>
      <PageTitle
        title="User Management"
        actions={
          <Button
            variant="contained"
            color="primary"
            onClick={handleAddUser}
            aria-label="Add new user"
          >
            Add User
          </Button>
        }
      />

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          aria-label="user management tabs"
        >
          <Tab label="All Users" id="user-tab-0" aria-controls="user-tabpanel-0" />
          <Tab label="Pending Pharmacies" id="user-tab-1" aria-controls="user-tabpanel-1" />
        </Tabs>
      </Box>

      <Box role="tabpanel" hidden={activeTab !== 0} id="user-tabpanel-0" aria-labelledby="user-tab-0">
        {activeTab === 0 && <UserList />}
      </Box>

      <Box role="tabpanel" hidden={activeTab !== 1} id="user-tabpanel-1" aria-labelledby="user-tab-1">
        {activeTab === 1 && <ApprovePharmacies />}
      </Box>
    </Box>
  );
};

export default Users;
