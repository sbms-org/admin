import PropTypes from 'prop-types';
import {
  Card,
  CardContent,
  Box,
  Typography,
  Chip,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  DragIndicator as DragIndicatorIcon
} from '@mui/icons-material';
import { formatDate } from '../../utils/formatters';
import OptimizedImage from '../common/OptimizedImage';

/**
 * BannerCard Component
 * Displays a banner preview with details and action buttons
 * 
 * @param {Object} props - Component props
 * @param {Object} props.banner - Banner data object
 * @param {Object} props.dragHandleProps - Props for drag handle (from react-beautiful-dnd)
 * @param {boolean} props.isDragging - Whether the card is currently being dragged
 * @param {Function} props.onEdit - Callback when edit button is clicked
 * @param {Function} props.onDelete - Callback when delete button is clicked
 */
const BannerCard = ({ 
  banner, 
  dragHandleProps, 
  isDragging = false,
  onEdit,
  onDelete 
}) => {
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'active':
        return 'success';
      case 'inactive':
        return 'default';
      case 'scheduled':
        return 'info';
      default:
        return 'default';
    }
  };

  const getPositionLabel = (position) => {
    const labels = {
      home_main: 'Home Main',
      home_sidebar: 'Home Sidebar',
      category_top: 'Category Top',
      product_sidebar: 'Product Sidebar'
    };
    return labels[position] || position;
  };

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        opacity: isDragging ? 0.8 : 1,
        transform: isDragging ? 'rotate(2deg)' : 'none',
        boxShadow: isDragging ? 8 : 1,
        transition: 'box-shadow 0.2s ease'
      }}
    >
      {/* Drag Handle */}
      <Box
        {...dragHandleProps}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'action.hover',
          cursor: 'grab',
          py: 0.5,
          '&:active': {
            cursor: 'grabbing'
          }
        }}
      >
        <DragIndicatorIcon fontSize="small" color="action" />
      </Box>

      {/* Banner Image */}
      {banner.image && (
        <OptimizedImage
          src={banner.image}
          alt={banner.title}
          width="100%"
          height={200}
          loading="lazy"
          objectFit="cover"
          showSkeleton={true}
        />
      )}

      {/* Banner Details */}
      <CardContent sx={{ flexGrow: 1 }}>
        {/* Title and Status */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            {banner.title}
          </Typography>
          <Chip
            label={banner.status}
            color={getStatusColor(banner.status)}
            size="small"
            sx={{ ml: 1 }}
          />
        </Box>

        {/* Position and Link Type */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Position: {getPositionLabel(banner.position)}
          </Typography>
          {banner.linkType && (
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Link Type: {banner.linkType}
            </Typography>
          )}
        </Box>

        {/* Dates */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mb: 2 }}>
          {banner.startDate && (
            <Typography variant="caption" color="text.secondary">
              Start: {formatDate(banner.startDate)}
            </Typography>
          )}
          {banner.endDate && (
            <Typography variant="caption" color="text.secondary">
              End: {formatDate(banner.endDate)}
            </Typography>
          )}
        </Box>

        {/* Action Buttons */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 'auto' }}>
          <Tooltip title="Edit Banner">
            <IconButton
              size="small"
              color="primary"
              onClick={() => onEdit(banner)}
              aria-label={`Edit ${banner.title}`}
            >
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete Banner">
            <IconButton
              size="small"
              color="error"
              onClick={() => onDelete(banner)}
              aria-label={`Delete ${banner.title}`}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </CardContent>
    </Card>
  );
};

BannerCard.propTypes = {
  banner: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    title: PropTypes.string.isRequired,
    image: PropTypes.string,
    status: PropTypes.string.isRequired,
    position: PropTypes.string.isRequired,
    linkType: PropTypes.string,
    startDate: PropTypes.string,
    endDate: PropTypes.string
  }).isRequired,
  dragHandleProps: PropTypes.object,
  isDragging: PropTypes.bool,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired
};

export default BannerCard;
