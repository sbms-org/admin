import PropTypes from 'prop-types';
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
  TableSortLabel,
  Checkbox,
  IconButton,
  Menu,
  MenuItem,
  Typography,
  CircularProgress,
  Toolbar,
  Tooltip,
  alpha
} from '@mui/material';
import {
  MoreVert as MoreVertIcon,
  FileDownload as FileDownloadIcon
} from '@mui/icons-material';
import { useState, memo } from 'react';

/**
 * Reusable DataTable component with sorting, pagination, selection, and actions
 * 
 * @component
 * @example
 * const columns = [
 *   { id: 'name', label: 'Name', sortable: true },
 *   { id: 'email', label: 'Email', sortable: true },
 *   { id: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> }
 * ];
 * 
 * const actions = [
 *   { label: 'Edit', icon: <EditIcon />, onClick: (row) => handleEdit(row) },
 *   { label: 'Delete', icon: <DeleteIcon />, onClick: (row) => handleDelete(row), color: 'error' }
 * ];
 * 
 * <DataTable
 *   columns={columns}
 *   data={users}
 *   loading={false}
 *   pagination={{ page: 1, limit: 10, total: 100 }}
 *   onPageChange={(page) => setPage(page)}
 *   onRowsPerPageChange={(limit) => setLimit(limit)}
 *   actions={actions}
 * />
 */
const DataTable = ({
  columns,
  data,
  loading = false,
  pagination,
  onPageChange,
  onRowsPerPageChange,
  onRowClick,
  actions = [],
  selectable = false,
  onSelectionChange,
  sortable = true,
  onSortChange,
  emptyMessage = 'No data available',
  rowsPerPageOptions = [5, 10, 25, 50],
  stickyHeader = false,
  dense = false,
  exportable = false,
  onExport
}) => {
  const [orderBy, setOrderBy] = useState('');
  const [order, setOrder] = useState('asc');
  const [selected, setSelected] = useState([]);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);

  // Handle sort
  const handleSort = (columnId) => {
    if (!sortable) return;

    const isAsc = orderBy === columnId && order === 'asc';
    const newOrder = isAsc ? 'desc' : 'asc';
    
    setOrder(newOrder);
    setOrderBy(columnId);

    if (onSortChange) {
      onSortChange(columnId, newOrder);
    }
  };

  // Handle select all
  const handleSelectAll = (event) => {
    if (event.target.checked) {
      const newSelected = (Array.isArray(data) ? data : []).map((row) => row.id);
      setSelected(newSelected);
      if (onSelectionChange) {
        onSelectionChange(newSelected);
      }
      return;
    }
    setSelected([]);
    if (onSelectionChange) {
      onSelectionChange([]);
    }
  };

  // Handle select one
  const handleSelect = (event, id) => {
    event.stopPropagation();
    const selectedIndex = selected.indexOf(id);
    let newSelected = [];

    if (selectedIndex === -1) {
      newSelected = [...selected, id];
    } else {
      newSelected = selected.filter((selectedId) => selectedId !== id);
    }

    setSelected(newSelected);
    if (onSelectionChange) {
      onSelectionChange(newSelected);
    }
  };

  // Handle row click
  const handleRowClick = (row) => {
    if (onRowClick) {
      onRowClick(row);
    }
  };

  // Handle actions menu
  const handleMenuOpen = (event, row) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    setSelectedRow(row);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedRow(null);
  };

  const handleActionClick = (action) => {
    if (action.onClick && selectedRow) {
      action.onClick(selectedRow);
    }
    handleMenuClose();
  };

  // Handle pagination
  const handlePageChange = (event, newPage) => {
    if (onPageChange) {
      onPageChange(newPage + 1); // Convert to 1-based index
    }
  };

  const handleRowsPerPageChange = (event) => {
    if (onRowsPerPageChange) {
      onRowsPerPageChange(parseInt(event.target.value, 10));
    }
  };

  // Handle export
  const handleExport = () => {
    if (onExport) {
      onExport(selected.length > 0 ? data.filter(row => selected.includes(row.id)) : data);
    }
  };

  const isSelected = (id) => selected.indexOf(id) !== -1;
  const numSelected = selected.length;
  const rowCount = Array.isArray(data) ? data.length : 0;

  return (
    <Paper>
      {/* Toolbar for bulk actions */}
      {selectable && numSelected > 0 && (
        <Toolbar
          sx={{
            pl: { sm: 2 },
            pr: { xs: 1, sm: 1 },
            bgcolor: (theme) =>
              alpha(theme.palette.primary.main, theme.palette.action.activatedOpacity)
          }}
        >
          <Typography
            sx={{ flex: '1 1 100%' }}
            color="inherit"
            variant="subtitle1"
            component="div"
          >
            {numSelected} selected
          </Typography>
          {exportable && (
            <Tooltip title="Export selected">
              <IconButton onClick={handleExport}>
                <FileDownloadIcon />
              </IconButton>
            </Tooltip>
          )}
        </Toolbar>
      )}

      <TableContainer>
        <Table stickyHeader={stickyHeader} size={dense ? 'small' : 'medium'}>
          <TableHead>
            <TableRow>
              {selectable && (
                <TableCell padding="checkbox">
                  <Checkbox
                    color="primary"
                    indeterminate={numSelected > 0 && numSelected < rowCount}
                    checked={rowCount > 0 && numSelected === rowCount}
                    onChange={handleSelectAll}
                    inputProps={{
                      'aria-label': 'select all rows'
                    }}
                  />
                </TableCell>
              )}
              {columns.map((column) => (
                <TableCell
                  key={column.id}
                  align={column.align || 'left'}
                  style={{ minWidth: column.minWidth }}
                  sortDirection={orderBy === column.id ? order : false}
                >
                  {column.sortable !== false && sortable ? (
                    <TableSortLabel
                      active={orderBy === column.id}
                      direction={orderBy === column.id ? order : 'asc'}
                      onClick={() => handleSort(column.id)}
                    >
                      {column.label}
                    </TableSortLabel>
                  ) : (
                    column.label
                  )}
                </TableCell>
              ))}
              {actions.length > 0 && (
                <TableCell align="right">Actions</TableCell>
              )}
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length + (selectable ? 1 : 0) + (actions.length > 0 ? 1 : 0)}
                  align="center"
                  sx={{ py: 8 }}
                >
                  <CircularProgress />
                </TableCell>
              </TableRow>
            ) : (!Array.isArray(data) || data.length === 0) ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length + (selectable ? 1 : 0) + (actions.length > 0 ? 1 : 0)}
                  align="center"
                  sx={{ py: 8 }}
                >
                  <Typography variant="body1" color="text.secondary">
                    {emptyMessage}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              data.map((row) => {
                const isItemSelected = isSelected(row.id);
                return (
                  <TableRow
                    key={row.id}
                    hover
                    onClick={() => handleRowClick(row)}
                    role={onRowClick ? 'button' : undefined}
                    aria-checked={isItemSelected}
                    tabIndex={-1}
                    selected={isItemSelected}
                    sx={{
                      cursor: onRowClick ? 'pointer' : 'default'
                    }}
                  >
                    {selectable && (
                      <TableCell padding="checkbox">
                        <Checkbox
                          color="primary"
                          checked={isItemSelected}
                          onChange={(event) => handleSelect(event, row.id)}
                          inputProps={{
                            'aria-labelledby': `table-checkbox-${row.id}`
                          }}
                        />
                      </TableCell>
                    )}
                    {columns.map((column) => (
                      <TableCell key={column.id} align={column.align || 'left'}>
                        {column.render ? column.render(row) : row[column.id]}
                      </TableCell>
                    ))}
                    {actions.length > 0 && (
                      <TableCell align="right">
                        <IconButton
                          size="small"
                          onClick={(e) => handleMenuOpen(e, row)}
                          aria-label="row actions"
                        >
                          <MoreVertIcon />
                        </IconButton>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination */}
      {pagination && (
        <TablePagination
          component="div"
          count={pagination.total}
          page={(pagination.page || 1) - 1} // Convert to 0-based index
          onPageChange={handlePageChange}
          rowsPerPage={pagination.limit}
          onRowsPerPageChange={handleRowsPerPageChange}
          rowsPerPageOptions={rowsPerPageOptions}
        />
      )}

      {/* Actions Menu */}
      {actions.length > 0 && (
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          {actions.map((action, index) => (
            <MenuItem
              key={index}
              onClick={() => handleActionClick(action)}
              sx={{ color: action.color ? `${action.color}.main` : 'inherit' }}
            >
              {action.icon && (
                <Box component="span" sx={{ mr: 1, display: 'flex', alignItems: 'center' }}>
                  {action.icon}
                </Box>
              )}
              {action.label}
            </MenuItem>
          ))}
        </Menu>
      )}
    </Paper>
  );
};

DataTable.propTypes = {
  /** Array of column definitions */
  columns: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      align: PropTypes.oneOf(['left', 'center', 'right']),
      minWidth: PropTypes.number,
      sortable: PropTypes.bool,
      render: PropTypes.func
    })
  ).isRequired,
  /** Array of data rows */
  data: PropTypes.array.isRequired,
  /** Loading state */
  loading: PropTypes.bool,
  /** Pagination configuration */
  pagination: PropTypes.shape({
    page: PropTypes.number.isRequired,
    limit: PropTypes.number.isRequired,
    total: PropTypes.number.isRequired
  }),
  /** Callback when page changes */
  onPageChange: PropTypes.func,
  /** Callback when rows per page changes */
  onRowsPerPageChange: PropTypes.func,
  /** Callback when row is clicked */
  onRowClick: PropTypes.func,
  /** Array of action definitions */
  actions: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      icon: PropTypes.node,
      onClick: PropTypes.func.isRequired,
      color: PropTypes.string
    })
  ),
  /** Enable row selection */
  selectable: PropTypes.bool,
  /** Callback when selection changes */
  onSelectionChange: PropTypes.func,
  /** Enable sorting */
  sortable: PropTypes.bool,
  /** Callback when sort changes */
  onSortChange: PropTypes.func,
  /** Message to display when no data */
  emptyMessage: PropTypes.string,
  /** Rows per page options */
  rowsPerPageOptions: PropTypes.arrayOf(PropTypes.number),
  /** Enable sticky header */
  stickyHeader: PropTypes.bool,
  /** Enable dense padding */
  dense: PropTypes.bool,
  /** Enable export functionality */
  exportable: PropTypes.bool,
  /** Callback for export */
  onExport: PropTypes.func
};

// Memoize DataTable to prevent unnecessary re-renders
// This is an expensive component with complex table rendering
export default memo(DataTable);
