import { useEffect, useState, memo } from "react";
import PropTypes from "prop-types";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Grid,
  Chip,
  Divider,
  IconButton,
  CircularProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tabs,
  Tab,
} from "@mui/material";
import {
  Close as CloseIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  CalendarToday as CalendarIcon,
  ShoppingBag as ShoppingBagIcon,
  Store as StoreIcon,
} from "@mui/icons-material";
import { userService } from "../../services/users";
import StatusBadge from "../common/StatusBadge";
import { formatDate, formatCurrency } from "../../utils/formatters";
import { showError } from "../../utils/toast";

const UserDetailsModal = ({ open, userId, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    if (open && userId) {
      fetchUserDetails();
    }
  }, [open, userId]);

  const fetchUserDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await userService.getUserById(userId);
      setUser(response.data?.user || response.user || response);
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to fetch user details";
      setError(errorMessage);
      showError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setUser(null);
    setError(null);
    setActiveTab(0);
    onClose();
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case "admin":
        return "error";
      case "seller":
        return "warning";
      case "customer":
        return "default";
      default:
        return "default";
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      aria-labelledby="user-details-dialog-title"
    >
      <DialogTitle id="user-details-dialog-title">
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Typography variant="h6">User Details</Typography>
          <IconButton onClick={handleClose} size="small" aria-label="close">
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent dividers>
        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        ) : user ? (
          <>
            {/* User Basic Information */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Basic Information
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                    <Typography
                      variant="subtitle2"
                      color="text.secondary"
                      sx={{ minWidth: 100 }}
                    >
                      Full Name:
                    </Typography>
                    <Typography variant="body1">
                      {user.first_name || user.last_name
                        ? `${user.first_name || ""} ${user.last_name || ""}`.trim()
                        : "N/A"}
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                    <Typography
                      variant="subtitle2"
                      color="text.secondary"
                      sx={{ minWidth: 100 }}
                    >
                      Role:
                    </Typography>
                    <Chip
                      label={user.role}
                      size="small"
                      color={getRoleBadgeColor(user.role)}
                    />
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                    <EmailIcon
                      fontSize="small"
                      sx={{ mr: 1, color: "text.secondary" }}
                    />
                    <Typography
                      variant="subtitle2"
                      color="text.secondary"
                      sx={{ minWidth: 80 }}
                    >
                      Email:
                    </Typography>
                    <Typography variant="body1">{user.email}</Typography>
                  </Box>
                </Grid>

                {user.phone && (
                  <Grid item xs={12} sm={6}>
                    <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                      <PhoneIcon
                        fontSize="small"
                        sx={{ mr: 1, color: "text.secondary" }}
                      />
                      <Typography
                        variant="subtitle2"
                        color="text.secondary"
                        sx={{ minWidth: 80 }}
                      >
                        Phone:
                      </Typography>
                      <Typography variant="body1">{user.phone}</Typography>
                    </Box>
                  </Grid>
                )}

                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                    <Typography
                      variant="subtitle2"
                      color="text.secondary"
                      sx={{ minWidth: 100 }}
                    >
                      Status:
                    </Typography>
                    <StatusBadge
                      status={user.is_active ? "active" : "inactive"}
                    />
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                    <CalendarIcon
                      fontSize="small"
                      sx={{ mr: 1, color: "text.secondary" }}
                    />
                    <Typography
                      variant="subtitle2"
                      color="text.secondary"
                      sx={{ minWidth: 80 }}
                    >
                      Joined:
                    </Typography>
                    <Typography variant="body1">
                      {formatDate(user.created_at)}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </Box>

            <Divider sx={{ my: 3 }} />

            {/* Tabs for Additional Information */}
            <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 2 }}>
              <Tabs
                value={activeTab}
                onChange={handleTabChange}
                aria-label="user details tabs"
              >
                <Tab
                  label="Order History"
                  icon={<ShoppingBagIcon />}
                  iconPosition="start"
                />
                {user.role === "seller" && (
                  <Tab
                    label="Seller Info"
                    icon={<StoreIcon />}
                    iconPosition="start"
                  />
                )}
              </Tabs>
            </Box>

            {/* Order History Tab */}
            {activeTab === 0 && (
              <Box>
                {user.orders && user.orders.length > 0 ? (
                  <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Order #</TableCell>
                          <TableCell>Date</TableCell>
                          <TableCell>Items</TableCell>
                          <TableCell align="right">Total</TableCell>
                          <TableCell>Status</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {user.orders.map((order) => (
                          <TableRow key={order.id} hover>
                            <TableCell>
                              {order.orderNumber || `#${order.id}`}
                            </TableCell>
                            <TableCell>{formatDate(order.createdAt)}</TableCell>
                            <TableCell>
                              {order.itemCount || order.items?.length || 0}
                            </TableCell>
                            <TableCell align="right">
                              {formatCurrency(order.totalAmount || order.total)}
                            </TableCell>
                            <TableCell>
                              <StatusBadge status={order.status} />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                ) : (
                  <Box sx={{ textAlign: "center", py: 4 }}>
                    <ShoppingBagIcon
                      sx={{ fontSize: 48, color: "text.secondary", mb: 1 }}
                    />
                    <Typography variant="body1" color="text.secondary">
                      No orders found
                    </Typography>
                  </Box>
                )}

                {user.orderStats && (
                  <Box sx={{ mt: 2 }}>
                    <Grid container spacing={2}>
                      <Grid item xs={4}>
                        <Paper
                          variant="outlined"
                          sx={{ p: 2, textAlign: "center" }}
                        >
                          <Typography variant="h6" color="primary">
                            {user.orderStats.totalOrders || 0}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Total Orders
                          </Typography>
                        </Paper>
                      </Grid>
                      <Grid item xs={4}>
                        <Paper
                          variant="outlined"
                          sx={{ p: 2, textAlign: "center" }}
                        >
                          <Typography variant="h6" color="success.main">
                            {formatCurrency(user.orderStats.totalSpent || 0)}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Total Spent
                          </Typography>
                        </Paper>
                      </Grid>
                      <Grid item xs={4}>
                        <Paper
                          variant="outlined"
                          sx={{ p: 2, textAlign: "center" }}
                        >
                          <Typography variant="h6" color="warning.main">
                            {formatCurrency(
                              user.orderStats.averageOrderValue || 0,
                            )}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Avg Order Value
                          </Typography>
                        </Paper>
                      </Grid>
                    </Grid>
                  </Box>
                )}
              </Box>
            )}

            {/* Seller Info Tab */}
            {activeTab === 1 && user.role === "seller" && (
              <Box>
                {user.sellers && user.sellers.length > 0 ? (
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <Typography variant="subtitle2" color="text.secondary">
                        Store Name
                      </Typography>
                      <Typography variant="body1" gutterBottom>
                        {user.sellers[0].store_name || "N/A"}
                      </Typography>
                    </Grid>

                    {user.pharmacy[0].business_address && (
                      <Grid item xs={12}>
                        <Typography variant="subtitle2" color="text.secondary">
                          Store Address
                        </Typography>
                        <Typography variant="body1" gutterBottom>
                          {user.pharmacy[0].business_address}
                        </Typography>
                      </Grid>
                    )}

                    {user.pharmacy[0].business_phone && (
                      <Grid item xs={12} sm={6}>
                        <Typography variant="subtitle2" color="text.secondary">
                          Store Phone
                        </Typography>
                        <Typography variant="body1" gutterBottom>
                          {user.pharmacy[0].business_phone}
                        </Typography>
                      </Grid>
                    )}

                    {user.pharmacy[0].business_email && (
                      <Grid item xs={12} sm={6}>
                        <Typography variant="subtitle2" color="text.secondary">
                          Store Email
                        </Typography>
                        <Typography variant="body1" gutterBottom>
                          {user.pharmacy[0].business_email}
                        </Typography>
                      </Grid>
                    )}

                    {user.pharmacy[0].approval_status && (
                      <Grid item xs={12} sm={6}>
                        <Typography variant="subtitle2" color="text.secondary">
                          Approval Status
                        </Typography>
                        <Box sx={{ mt: 0.5 }}>
                          <StatusBadge
                            status={user.pharmacy[0].approval_status}
                          />
                        </Box>
                      </Grid>
                    )}

                    {user.pharmacy[0].approved_at && (
                      <Grid item xs={12} sm={6}>
                        <Typography variant="subtitle2" color="text.secondary">
                          Approved Date
                        </Typography>
                        <Typography variant="body1" gutterBottom>
                          {formatDate(user.pharmacy[0].approved_at)}
                        </Typography>
                      </Grid>
                    )}

                    {user.pharmacy[0].total_orders !== undefined && (
                      <Grid item xs={12} sm={6}>
                        <Typography variant="subtitle2" color="text.secondary">
                          Total Orders
                        </Typography>
                        <Typography variant="body1" gutterBottom>
                          {user.pharmacy[0].total_orders}
                        </Typography>
                      </Grid>
                    )}

                    {user.pharmacy[0].total_revenue !== undefined && (
                      <Grid item xs={12} sm={6}>
                        <Typography variant="subtitle2" color="text.secondary">
                          Total Revenue
                        </Typography>
                        <Typography variant="body1" gutterBottom>
                          {formatCurrency(user.pharmacy[0].total_revenue)}
                        </Typography>
                      </Grid>
                    )}
                  </Grid>
                ) : (
                  <Box sx={{ textAlign: "center", py: 4 }}>
                    <StoreIcon
                      sx={{ fontSize: 48, color: "text.secondary", mb: 1 }}
                    />
                    <Typography variant="body1" color="text.secondary">
                      No seller information available
                    </Typography>
                  </Box>
                )}
              </Box>
            )}
          </>
        ) : (
          <Box sx={{ textAlign: "center", py: 4 }}>
            <Typography variant="body1" color="text.secondary">
              No user data available
            </Typography>
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} variant="outlined" aria-label="Close">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

UserDetailsModal.propTypes = {
  open: PropTypes.bool.isRequired,
  userId: PropTypes.number,
  onClose: PropTypes.func.isRequired,
};

// Memoize UserDetailsModal to prevent re-renders when props haven't changed
export default memo(UserDetailsModal);
