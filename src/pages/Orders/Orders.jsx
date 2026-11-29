import { Box } from '@mui/material';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import PageTitle from '../../components/common/PageTitle';
import OrderFilters from '../../components/orders/OrderFilters';
import OrderList from '../../components/orders/OrderList';
import OrderDetailsModal from '../../components/orders/OrderDetailsModal';
import { fetchOrders, setSelectedOrder, subscribeToOrders } from '../../store/orderSlice';

const Orders = () => {
  const dispatch = useDispatch();
  const { filters, pagination, selectedOrder } = useSelector((state) => state.orders);

  useEffect(() => {
    // Fetch initial orders
    dispatch(fetchOrders({ 
      ...filters, 
      page: pagination.page, 
      limit: pagination.limit 
    }));

    // Subscribe to real-time updates
    const unsubscribe = dispatch(subscribeToOrders());
    
    // Cleanup subscription on unmount
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [dispatch, filters, pagination.page, pagination.limit]);

  const handleCloseModal = () => {
    dispatch(setSelectedOrder(null));
  };

  return (
    <Box>
      <PageTitle title="Order Management" />
      
      {/* Filters Section */}
      <OrderFilters />

      {/* Order List Section */}
      <OrderList />

      {/* Order Details Modal */}
      <OrderDetailsModal
        open={!!selectedOrder}
        orderId={selectedOrder?.id}
        onClose={handleCloseModal}
      />
    </Box>
  );
};

export default Orders;
