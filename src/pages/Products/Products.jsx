import { useState } from 'react';
import { Box, Tabs, Tab } from '@mui/material';
import PageTitle from '../../components/common/PageTitle';
import ProductList from '../../components/products/ProductList';
import Brands from '../../components/products/Brands';
import ProductApproval from '../../components/products/ProductApproval';
import ProductAttributes from '../../components/products/ProductAttributes';

const Products = () => {
  const [activeTab, setActiveTab] = useState(0);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  return (
    <Box>
      <PageTitle title="Product Management" />
      
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs 
          value={activeTab} 
          onChange={handleTabChange}
          aria-label="product management tabs"
        >
          <Tab label="All Products" id="product-tab-0" aria-controls="product-tabpanel-0" />
          <Tab label="Pending Approval" id="product-tab-1" aria-controls="product-tabpanel-1" />
          {/* <Tab label="Brands" id="product-tab-2" aria-controls="product-tabpanel-2" /> */}
          {/* <Tab label="Attributes" id="product-tab-3" aria-controls="product-tabpanel-3" /> */}
        </Tabs>
      </Box>

      {/* Tab Panels */}
      <Box role="tabpanel" hidden={activeTab !== 0} id="product-tabpanel-0" aria-labelledby="product-tab-0">
        {activeTab === 0 && (
          <Box>
            <ProductList />
          </Box>
        )}
      </Box>

      <Box role="tabpanel" hidden={activeTab !== 1} id="product-tabpanel-1" aria-labelledby="product-tab-1">
        {activeTab === 1 && (
          <Box>
            <ProductApproval />
          </Box>
        )}
      </Box>

      {/* <Box role="tabpanel" hidden={activeTab !== 2} id="product-tabpanel-2" aria-labelledby="product-tab-2">
        {activeTab === 2 && (
          <Box>
            <Brands />
          </Box>
        )}
      </Box> */}

      {/* <Box role="tabpanel" hidden={activeTab !== 3} id="product-tabpanel-3" aria-labelledby="product-tab-3">
        {activeTab === 3 && (
          <Box>
            <ProductAttributes />
          </Box>
        )}
      </Box> */}
    </Box>
  );
};

export default Products;
