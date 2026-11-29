import { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  Divider
} from '@mui/material';
import { fetchProducts } from '../../store/productSlice';
import LoadingSpinner from '../common/LoadingSpinner';
import StatusBadge from '../common/StatusBadge';
import OptimizedImage from '../common/OptimizedImage';
import { formatCurrency } from '../../utils/formatters';

const CategoryProductList = ({ categoryId, categoryName }) => {
  const dispatch = useDispatch();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (categoryId) {
      const loadProducts = async () => {
        setLoading(true);
        try {
          // Pass the categoryId to the fetchProducts thunk
          const result = await dispatch(fetchProducts({ category: categoryId })).unwrap();
          // The thunk updates the store, but we can also get the data from the unwrap if it returns items
          // However, standard slice might store it. Let's filter from what's in store or just use local state for this specific view.
          // For simplicity and to ensure fresh data for this category, we'll use the result if possible.
          setProducts(result.products || []);
        } catch (error) {
          console.error('Failed to fetch products for category:', error);
        } finally {
          setLoading(false);
        }
      };
      loadProducts();
    }
  }, [dispatch, categoryId]);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!categoryId) {
    return (
      <Box sx={{ p: 3, textAlign: 'center', color: 'text.secondary', bgcolor: 'grey.50', borderRadius: 2 }}>
        <Typography variant="body1">Select a category to view its products</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ mt: 3 }}>
      <Typography variant="h6" gutterBottom>
        Products in "{categoryName}"
      </Typography>
      <Divider sx={{ mb: 2 }} />
      
      {products.length === 0 ? (
        <Box sx={{ p: 3, textAlign: 'center', color: 'text.secondary' }}>
          <Typography variant="body2">No products found in this category</Typography>
        </Box>
      ) : (
        <Grid container spacing={2}>
          {products.map((product) => (
            <Grid item xs={12} sm={6} key={product.id}>
              <Card sx={{ height: '100%', display: 'flex' }}>
                <Box sx={{ width: 100, height: 100, flexShrink: 0 }}>
                  <OptimizedImage
                    src={product.images?.[0] || '/placeholder-product.png'}
                    alt={product.name}
                    width={100}
                    height={100}
                    objectFit="cover"
                  />
                </Box>
                <CardContent sx={{ py: 1, '&:last-child': { pb: 1 } }}>
                  <Typography variant="subtitle2" noWrap sx={{ maxWidth: 200 }}>
                    {product.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block">
                    SKU: {product.sku}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                    <Typography variant="body2" color="primary" fontWeight="bold">
                      {formatCurrency(product.price)}
                    </Typography>
                    <StatusBadge status={product.status} size="small" />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default CategoryProductList;
