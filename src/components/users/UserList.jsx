import { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TextField,
  InputAdornment,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  Typography,
  CircularProgress
} from '@mui/material';
import {
  Search as SearchIcon,
  MoreVert as MoreVertIcon,
  Visibility as VisibilityIcon,
  Edit as EditIcon,
  Block as BlockIcon,
  CheckCircle as CheckCircleIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';
import { fetchUsers, setFilters, setPagination, updateUserStatus, deleteUser, updateUserStatusOptimistic, revertUserStatusUpdate } from '../../store/userSlice';
import StatusBadge from '../common/StatusBadge';
import ConfirmationModal from '../common/ConfirmationModal';
import UserDetailsModal from './UserDetailsModal';
import UserEditDialog from './UserEditDialog';
import { formatDate } from '../../utils/formatters';
import { useDebounce } from '../../hooks/useDebounce';
import { showSuccess, showError, showInfo } from '../../utils/toast';

const UserList = () => {
  const dispatch = useDispatch();
  const { users, filters, pagination, loading } = useSelector(state => state.users);

  const [searchTerm, setSearchTerm] = useState(filters.search);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [confirmStatusOpen, setConfirmStatusOpen] = useState(false);
  const [viewDetailsOpen, setViewDetailsOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Debounce search term
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  // Update filters when debounced search term changes
  useEffect(() => {
    dispatch(setFilters({ search: debouncedSearchTerm }));
  }, [debouncedSearchTerm, dispatch]);

  // Fetch users when filters or pagination change
  useEffect(() => {
    dispatch(fetchUsers({
      page: pagination.page,
      limit: pagination.limit,
      search: filters.search,
      role: filters.role,
      is_active: filters.status === 'active' ? true : (filters.status === 'inactive' || filters.status === 'suspended' ? false : null)
    }));
  }, [dispatch, pagination.page, pagination.limit, filters]);

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleFilterChange = (filterType, value) => {
    dispatch(setFilters({ [filterType]: value }));
  };

  const handlePageChange = (event, newPage) => {
    dispatch(setPagination({ page: newPage + 1 }));
  };

  const handleRowsPerPageChange = (event) => {
    dispatch(setPagination({
      limit: parseInt(event.target.value, 10),
      page: 1
    }));
  };

  const handleMenuOpen = (event, user) => {
    setAnchorEl(event.currentTarget);
    setSelectedUser(user);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    // Don't clear selectedUser here as modals need it
  };

  const handleViewDetails = () => {
    setViewDetailsOpen(true);
    handleMenuClose();
  };

  const handleEdit = () => {
    setEditDialogOpen(true);
    handleMenuClose();
  };

  const handleToggleStatus = () => {
    setConfirmStatusOpen(true);
    handleMenuClose();
  };

  const handleConfirmStatusChange = async () => {
    if (!selectedUser) return;

    const newIsActive = !selectedUser.is_active;
    const previousIsActive = selectedUser.is_active;

    // Optimistic update
    dispatch(updateUserStatusOptimistic({
      id: selectedUser.id,
      is_active: newIsActive
    }));

    setActionLoading(true);
    setConfirmStatusOpen(false);

    try {
      await dispatch(updateUserStatus({
        id: selectedUser.id,
        status: newIsActive ? 'active' : 'suspended'
      })).unwrap();

      showSuccess(`User ${newIsActive ? 'activated' : 'suspended'} successfully`);
      setSelectedUser(null);
    } catch (error) {
      // Revert optimistic update on error
      dispatch(revertUserStatusUpdate({
        id: selectedUser.id,
        previousIsActive
      }));
      showError(error || 'Failed to update user status');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = () => {
    setConfirmDeleteOpen(true);
    handleMenuClose();
  };

  const handleConfirmDelete = async () => {
    if (!selectedUser) return;

    setActionLoading(true);
    try {
      await dispatch(deleteUser(selectedUser.id)).unwrap();
      showSuccess('User deleted successfully');
      setConfirmDeleteOpen(false);
      setSelectedUser(null);
    } catch (error) {
      showError(error || 'Failed to delete user');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCloseViewDetails = () => {
    setViewDetailsOpen(false);
    setSelectedUser(null);
  };

  const activeFilters = useMemo(() => {
    const active = [];
    if (filters.role) active.push({ type: 'role', value: filters.role });
    if (filters.status) active.push({ type: 'status', value: filters.status });
    return active;
  }, [filters]);

  const handleRemoveFilter = (filterType) => {
    dispatch(setFilters({ [filterType]: null }));
  };

  return (
    <Box>
      {/* Search and Filters */}
      <Box sx={{ mb: 3 }}>
        <TextField
          fullWidth
          placeholder="Search users by name or email..."
          value={searchTerm}
          onChange={handleSearchChange}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            )
          }}
          sx={{ mb: 2 }}
        />

        {/* Filter Chips */}
        <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
          <Chip
            label="All Roles"
            onClick={() => handleFilterChange('role', null)}
            color={!filters.role ? 'primary' : 'default'}
            variant={!filters.role ? 'filled' : 'outlined'}
            aria-label="Filter by all roles"
            aria-pressed={!filters.role}
          />
          <Chip
            label="Customer"
            onClick={() => handleFilterChange('role', 'customer')}
            color={filters.role === 'customer' ? 'primary' : 'default'}
            variant={filters.role === 'customer' ? 'filled' : 'outlined'}
            aria-label="Filter by customer role"
            aria-pressed={filters.role === 'customer'}
          />
          <Chip
            label="Seller"
            onClick={() => handleFilterChange('role', 'seller')}
            color={filters.role === 'seller' ? 'primary' : 'default'}
            variant={filters.role === 'seller' ? 'filled' : 'outlined'}
            aria-label="Filter by seller role"
            aria-pressed={filters.role === 'seller'}
          />
          <Chip
            label="Admin"
            onClick={() => handleFilterChange('role', 'admin')}
            color={filters.role === 'admin' ? 'primary' : 'default'}
            variant={filters.role === 'admin' ? 'filled' : 'outlined'}
            aria-label="Filter by admin role"
            aria-pressed={filters.role === 'admin'}
          />
        </Stack>

        <Stack direction="row" spacing={1} flexWrap="wrap" gap={1} sx={{ mt: 1 }}>
          <Chip
            label="All Status"
            onClick={() => handleFilterChange('status', null)}
            color={!filters.status ? 'primary' : 'default'}
            variant={!filters.status ? 'filled' : 'outlined'}
            aria-label="Filter by all statuses"
            aria-pressed={!filters.status}
          />
          <Chip
            label="Active"
            onClick={() => handleFilterChange('status', 'active')}
            color={filters.status === 'active' ? 'primary' : 'default'}
            variant={filters.status === 'active' ? 'filled' : 'outlined'}
            aria-label="Filter by active status"
            aria-pressed={filters.status === 'active'}
          />
          <Chip
            label="Inactive"
            onClick={() => handleFilterChange('status', 'inactive')}
            color={filters.status === 'inactive' ? 'primary' : 'default'}
            variant={filters.status === 'inactive' ? 'filled' : 'outlined'}
            aria-label="Filter by inactive status"
            aria-pressed={filters.status === 'inactive'}
          />
          <Chip
            label="Suspended"
            onClick={() => handleFilterChange('status', 'suspended')}
            color={filters.status === 'suspended' ? 'primary' : 'default'}
            variant={filters.status === 'suspended' ? 'filled' : 'outlined'}
            aria-label="Filter by suspended status"
            aria-pressed={filters.status === 'suspended'}
          />
        </Stack>

        {/* Active Filters Display */}
        {activeFilters.length > 0 && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Active Filters:
            </Typography>
            <Stack direction="row" spacing={1}>
              {activeFilters.map((filter) => (
                <Chip
                  key={filter.type}
                  label={`${filter.type}: ${filter.value}`}
                  onDelete={() => handleRemoveFilter(filter.type)}
                  size="small"
                  color="primary"
                />
              ))}
            </Stack>
          </Box>
        )}
      </Box>

      {/* Users Table */}
      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Registered Date</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                    <CircularProgress />
                  </TableCell>
                </TableRow>
              ) : users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                    <Typography variant="body1" color="text.secondary">
                      No users found
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                users.map((user) => (
                  <TableRow key={user.id} hover>
                    <TableCell>{user.first_name || user.last_name ? `${user.first_name || ''} ${user.last_name || ''}`.trim() : "N/A"}</TableCell>
                    <TableCell>{user.email || 'N/A'}</TableCell>
                    <TableCell>
                      <Chip
                        label={user.role}
                        size="small"
                        color={
                          user.role === 'admin' ? 'error' :
                            user.role === 'seller' ? 'warning' :
                              'default'
                        }
                      />
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={user.is_active ? "active" : "inactive"} />
                    </TableCell>
                    <TableCell>
                      {formatDate(user.created_at)}
                    </TableCell>
                    <TableCell align="right">
                      <IconButton
                        size="small"
                        onClick={(e) => handleMenuOpen(e, user)}
                        aria-label="user actions"
                      >
                        <MoreVertIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={pagination.total}
          page={pagination.page - 1}
          onPageChange={handlePageChange}
          rowsPerPage={pagination.limit}
          onRowsPerPageChange={handleRowsPerPageChange}
          rowsPerPageOptions={[5, 10, 25, 50]}
        />
      </Paper>

      {/* Actions Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleViewDetails} aria-label="View user details">
          <VisibilityIcon fontSize="small" sx={{ mr: 1 }} />
          View Details
        </MenuItem>
        <MenuItem onClick={handleEdit} aria-label="Edit user">
          <EditIcon fontSize="small" sx={{ mr: 1 }} />
          Edit
        </MenuItem>
        <MenuItem onClick={handleToggleStatus} aria-label={selectedUser?.is_active ? 'Suspend user' : 'Activate user'}>
          {selectedUser?.is_active ? (
            <>
              <BlockIcon fontSize="small" sx={{ mr: 1 }} />
              Suspend
            </>
          ) : (
            <>
              <CheckCircleIcon fontSize="small" sx={{ mr: 1 }} />
              Activate
            </>
          )}
        </MenuItem>
        <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }} aria-label="Delete user">
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>

      {/* View Details Modal */}
      <UserDetailsModal
        open={viewDetailsOpen}
        userId={selectedUser?.id}
        onClose={() => setViewDetailsOpen(false)}
      />

      {/* Edit User Dialog */}
      <UserEditDialog
        open={editDialogOpen}
        user={selectedUser}
        onClose={() => setEditDialogOpen(false)}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        open={confirmDeleteOpen}
        title="Delete User"
        message={`Are you sure you want to delete ${selectedUser?.first_name ? selectedUser.first_name + ' ' + (selectedUser.last_name || '') : selectedUser?.email}? This action cannot be undone.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setConfirmDeleteOpen(false);
          setSelectedUser(null);
        }}
        confirmText={actionLoading ? 'Deleting...' : 'Delete'}
        cancelText="Cancel"
        severity="error"
      />

      {/* Status Change Confirmation Modal */}
      <ConfirmationModal
        open={confirmStatusOpen}
        title={selectedUser?.is_active ? 'Suspend User' : 'Activate User'}
        message={
          selectedUser?.is_active
            ? `Are you sure you want to suspend ${selectedUser?.first_name || 'this user'}? They will not be able to access their account.`
            : `Are you sure you want to activate ${selectedUser?.first_name || 'this user'}? They will regain access to their account.`
        }
        onConfirm={handleConfirmStatusChange}
        onCancel={() => {
          setConfirmStatusOpen(false);
          setSelectedUser(null);
        }}
        confirmText={actionLoading ? 'Processing...' : 'Confirm'}
        cancelText="Cancel"
        severity="warning"
      />
    </Box>
  );
};

export default UserList;
