import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Grid,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Button,
  InputAdornment,
  Paper,
  Stack,
  Chip,
  Typography
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterListIcon,
  Clear as ClearIcon
} from '@mui/icons-material';
import { setFilters } from '../../store/orderSlice';
import { useDebounce } from '../../hooks/useDebounce';
import { format } from 'date-fns';
import { formatDate } from '../../utils/formatters';

const OrderFilters = () => {
  const dispatch = useDispatch();
  const { filters } = useSelector((state) => state.orders);

  // Local state for search and date inputs
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState(filters.dateRange.start || '');
  const [endDate, setEndDate] = useState(filters.dateRange.end || '');

  // Debounce search term
  const debouncedSearch = useDebounce(searchTerm, 500);

  // Update filters when debounced search changes
  useEffect(() => {
    if (debouncedSearch !== undefined) {
      dispatch(setFilters({ search: debouncedSearch || null }));
    }
  }, [debouncedSearch, dispatch]);

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleStatusChange = (event) => {
    dispatch(setFilters({ status: event.target.value || null }));
  };

  const handlePaymentMethodChange = (event) => {
    dispatch(setFilters({ paymentMethod: event.target.value || null }));
  };

  const handleStartDateChange = (event) => {
    const value = event.target.value;
    setStartDate(value);
    dispatch(setFilters({ 
      dateRange: { 
        ...filters.dateRange, 
        start: value ? new Date(value).toISOString() : null 
      } 
    }));
  };

  const handleEndDateChange = (event) => {
    const value = event.target.value;
    setEndDate(value);
    dispatch(setFilters({ 
      dateRange: { 
        ...filters.dateRange, 
        end: value ? new Date(value).toISOString() : null 
      } 
    }));
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setStartDate('');
    setEndDate('');
    dispatch(setFilters({
      status: null,
      dateRange: { start: null, end: null },
      paymentMethod: null,
      search: null
    }));
  };

  // Count active filters
  const activeFiltersCount = [
    filters.status,
    filters.paymentMethod,
    filters.dateRange.start,
    filters.dateRange.end,
    searchTerm
  ].filter(Boolean).length;

  // Format date for display
  const formatDateForInput = (dateString) => {
    if (!dateString) return '';
    try {
      return format(new Date(dateString), 'yyyy-MM-dd');
    } catch {
      return '';
    }
  };

  return (
    <Paper sx={{ p: 3, mb: 3 }}>
      <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <FilterListIcon color="action" />
          <Typography variant="h6">Filters</Typography>
          {activeFiltersCount > 0 && (
            <Chip 
              label={`${activeFiltersCount} active`} 
              size="small" 
              color="primary" 
            />
          )}
        </Box>
        {activeFiltersCount > 0 && (
          <Button
            startIcon={<ClearIcon />}
            onClick={handleClearFilters}
            size="small"
            variant="outlined"
          >
            Clear All
          </Button>
        )}
      </Box>

      <Grid container spacing={2}>
        {/* Search by Order Number */}
        <Grid item xs={12} md={3}>
          <TextField
            fullWidth
            size="small"
            label="Search Order Number"
            placeholder="Enter order number..."
            value={searchTerm}
            onChange={handleSearchChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              )
            }}
          />
        </Grid>

        {/* Status Filter */}
        <Grid item xs={12} sm={6} md={2}>
          <FormControl fullWidth size="small">
            <InputLabel>Status</InputLabel>
            <Select
              value={filters.status || ''}
              onChange={handleStatusChange}
              label="Status"
            >
              <MenuItem value="">All Status</MenuItem>
              <MenuItem value="pending">Pending</MenuItem>
              <MenuItem value="confirmed">Confirmed</MenuItem>
              <MenuItem value="processing">Processing</MenuItem>
              <MenuItem value="shipped">Shipped</MenuItem>
              <MenuItem value="delivered">Delivered</MenuItem>
              <MenuItem value="cancelled">Cancelled</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        {/* Payment Method Filter */}
        <Grid item xs={12} sm={6} md={2}>
          <FormControl fullWidth size="small">
            <InputLabel>Payment Method</InputLabel>
            <Select
              value={filters.paymentMethod || ''}
              onChange={handlePaymentMethodChange}
              label="Payment Method"
            >
              <MenuItem value="">All Methods</MenuItem>
              <MenuItem value="chapa">Chapa</MenuItem>
              <MenuItem value="cash_on_delivery">Cash on Delivery</MenuItem>
              <MenuItem value="bank_transfer">Bank Transfer</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        {/* Start Date */}
        <Grid item xs={12} sm={6} md={2.5}>
          <TextField
            fullWidth
            size="small"
            type="date"
            label="Start Date"
            value={startDate || formatDateForInput(filters.dateRange.start)}
            onChange={handleStartDateChange}
            InputLabelProps={{
              shrink: true
            }}
            inputProps={{
              max: endDate || formatDateForInput(filters.dateRange.end) || undefined
            }}
          />
        </Grid>

        {/* End Date */}
        <Grid item xs={12} sm={6} md={2.5}>
          <TextField
            fullWidth
            size="small"
            type="date"
            label="End Date"
            value={endDate || formatDateForInput(filters.dateRange.end)}
            onChange={handleEndDateChange}
            InputLabelProps={{
              shrink: true
            }}
            inputProps={{
              min: startDate || formatDateForInput(filters.dateRange.start) || undefined
            }}
          />
        </Grid>
      </Grid>

      {/* Active Filters Display */}
      {activeFiltersCount > 0 && (
        <Box sx={{ mt: 2 }}>
          <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
            {searchTerm && (
              <Chip
                label={`Order: ${searchTerm}`}
                onDelete={() => setSearchTerm('')}
                size="small"
                color="primary"
                variant="outlined"
              />
            )}
            {filters.status && (
              <Chip
                label={`Status: ${filters.status}`}
                onDelete={() => dispatch(setFilters({ status: null }))}
                size="small"
                color="primary"
                variant="outlined"
              />
            )}
            {filters.paymentMethod && (
              <Chip
                label={`Payment: ${filters.paymentMethod.replace('_', ' ')}`}
                onDelete={() => dispatch(setFilters({ paymentMethod: null }))}
                size="small"
                color="primary"
                variant="outlined"
              />
            )}
            {filters.dateRange.start && (
              <Chip
                label={`From: ${formatDate(filters.dateRange.start)}`}
                onDelete={() => {
                  setStartDate('');
                  dispatch(setFilters({ 
                    dateRange: { ...filters.dateRange, start: null } 
                  }));
                }}
                size="small"
                color="primary"
                variant="outlined"
              />
            )}
            {filters.dateRange.end && (
              <Chip
                label={`To: ${formatDate(filters.dateRange.end)}`}
                onDelete={() => {
                  setEndDate('');
                  dispatch(setFilters({ 
                    dateRange: { ...filters.dateRange, end: null } 
                  }));
                }}
                size="small"
                color="primary"
                variant="outlined"
              />
            )}
          </Stack>
        </Box>
      )}
    </Paper>
  );
};

export default OrderFilters;
