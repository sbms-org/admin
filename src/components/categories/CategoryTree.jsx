import React, { useState, memo } from 'react';
import PropTypes from 'prop-types';
import {
  Card,
  CardContent,
  Typography,
  Box,
  IconButton,
  Collapse,
  List,
  ListItem,
  ListItemText,
  Tooltip,
  Chip
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  ChevronRight as ChevronRightIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Folder as FolderIcon,
  FolderOpen as FolderOpenIcon,
  DragIndicator as DragIndicatorIcon,
  Add as AddIcon
} from '@mui/icons-material';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';

// CategoryNode component for rendering individual category items
const CategoryNode = ({ category, level = 0, index, onEdit, onDelete, onAddSubcategory, parentId = null }) => {
  const [expanded, setExpanded] = useState(false);
  const hasChildren = category.children && category.children.length > 0;

  const handleToggle = () => {
    if (hasChildren) {
      setExpanded(!expanded);
    }
  };

  const handleEdit = (e) => {
    e.stopPropagation();
    onEdit(category);
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    onDelete(category.id);
  };

  const handleAddSubcategory = (e) => {
    e.stopPropagation();
    onAddSubcategory(category.id);
  };

  return (
    <Draggable draggableId={`category-${category.id}`} index={index}>
      {(provided, snapshot) => (
        <>
          <ListItem
            ref={provided.innerRef}
            {...provided.draggableProps}
            sx={{
              pl: level * 3,
              py: 1,
              borderRadius: 1,
              mb: 0.5,
              bgcolor: snapshot.isDragging ? 'action.selected' : 'transparent',
              boxShadow: snapshot.isDragging ? 3 : 0,
              '&:hover': {
                bgcolor: 'action.hover',
                '& .action-buttons': {
                  opacity: 1
                }
              },
              cursor: hasChildren ? 'pointer' : 'default'
            }}
            onClick={handleToggle}
          >
            {/* Drag Handle */}
            <Box
              {...provided.dragHandleProps}
              sx={{
                width: 24,
                mr: 1,
                display: 'flex',
                alignItems: 'center',
                cursor: 'grab',
                color: 'text.secondary',
                '&:active': {
                  cursor: 'grabbing'
                }
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <DragIndicatorIcon fontSize="small" />
            </Box>

            {/* Expand/Collapse Icon */}
            <Box sx={{ width: 24, mr: 1, display: 'flex', alignItems: 'center' }}>
              {hasChildren ? (
                expanded ? (
                  <ExpandMoreIcon fontSize="small" />
                ) : (
                  <ChevronRightIcon fontSize="small" />
                )
              ) : (
                <Box sx={{ width: 24 }} />
              )}
            </Box>

            {/* Folder Icon */}
            <Box sx={{ mr: 1.5, display: 'flex', alignItems: 'center', color: 'primary.main' }}>
              {expanded ? (
                <FolderOpenIcon fontSize="small" />
              ) : (
                <FolderIcon fontSize="small" />
              )}
            </Box>

            {/* Category Name and Details */}
            <ListItemText
              primary={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography variant="body1" sx={{ fontWeight: level === 0 ? 600 : 400 }}>
                    {category.name}
                  </Typography>
                  {category.status && (
                    <Chip
                      label={category.status}
                      size="small"
                      color={category.status === 'active' ? 'success' : 'default'}
                      sx={{ height: 20, fontSize: '0.7rem' }}
                    />
                  )}
                </Box>
              }
              secondary={category.description}
            />

            {/* Action Buttons */}
            <Box
              className="action-buttons"
              sx={{
                display: 'flex',
                gap: 0.5,
                opacity: 0,
                transition: 'opacity 0.2s'
              }}
            >
              <Tooltip title="Add Subcategory">
                <IconButton
                  size="small"
                  onClick={handleAddSubcategory}
                  sx={{
                    '&:hover': {
                      bgcolor: 'success.light',
                      color: 'white'
                    }
                  }}
                >
                  <AddIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Edit Category">
                <IconButton
                  size="small"
                  onClick={handleEdit}
                  sx={{
                    '&:hover': {
                      bgcolor: 'primary.light',
                      color: 'white'
                    }
                  }}
                >
                  <EditIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Delete Category">
                <IconButton
                  size="small"
                  onClick={handleDelete}
                  sx={{
                    '&:hover': {
                      bgcolor: 'error.light',
                      color: 'white'
                    }
                  }}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          </ListItem>

          {/* Render Children */}
          {hasChildren && (
            <Collapse in={expanded} timeout="auto" unmountOnExit>
              <Droppable droppableId={`category-${category.id}-children`} type={`level-${level + 1}`}>
                {(provided) => (
                  <List
                    component="div"
                    disablePadding
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                  >
                    {category.children.map((child, childIndex) => (
                      <CategoryNode
                        key={child.id}
                        category={child}
                        level={level + 1}
                        index={childIndex}
                        onEdit={onEdit}
                        onDelete={onDelete}
                        onAddSubcategory={onAddSubcategory}
                        parentId={category.id}
                      />
                    ))}
                    {provided.placeholder}
                  </List>
                )}
              </Droppable>
            </Collapse>
          )}
        </>
      )}
    </Draggable>
  );
};

CategoryNode.propTypes = {
  category: PropTypes.shape({
    id: PropTypes.number.isRequired,
    name: PropTypes.string.isRequired,
    description: PropTypes.string,
    status: PropTypes.string,
    children: PropTypes.array
  }).isRequired,
  level: PropTypes.number,
  index: PropTypes.number.isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  onAddSubcategory: PropTypes.func.isRequired,
  parentId: PropTypes.number
};

// Main CategoryTree component
const CategoryTree = ({ categories, onReorder, onEdit, onDelete, onAddSubcategory }) => {
  const handleDragEnd = (result) => {
    const { source, destination, draggableId } = result;

    // Dropped outside the list
    if (!destination) {
      return;
    }

    // Dropped in the same position
    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }

    // Extract category ID from draggableId
    const categoryId = parseInt(draggableId.replace('category-', ''));

    // Build the reorder data
    const reorderData = {
      categoryId,
      sourceParentId: source.droppableId === 'root' ? null : parseInt(source.droppableId.replace('category-', '').replace('-children', '')),
      destinationParentId: destination.droppableId === 'root' ? null : parseInt(destination.droppableId.replace('category-', '').replace('-children', '')),
      sourceIndex: source.index,
      destinationIndex: destination.index
    };

    // Call the onReorder callback
    onReorder(reorderData);
  };

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">
            Category Tree
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {categories.length} {categories.length === 1 ? 'category' : 'categories'}
          </Typography>
        </Box>

        {categories.length === 0 ? (
          <Box
            sx={{
              py: 6,
              textAlign: 'center',
              bgcolor: 'background.default',
              borderRadius: 1
            }}
          >
            <FolderIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
            <Typography variant="body1" color="text.secondary">
              No categories yet
            </Typography>
            <Typography variant="body2" color="text.disabled">
              Click "Add Category" to create your first category
            </Typography>
          </Box>
        ) : (
          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="root" type="level-0">
              {(provided) => (
                <List
                  sx={{ width: '100%' }}
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                >
                  {categories.map((category, index) => (
                    <CategoryNode
                      key={category.id}
                      category={category}
                      level={0}
                      index={index}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      onAddSubcategory={onAddSubcategory}
                    />
                  ))}
                  {provided.placeholder}
                </List>
              )}
            </Droppable>
          </DragDropContext>
        )}
      </CardContent>
    </Card>
  );
};

CategoryTree.propTypes = {
  categories: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      name: PropTypes.string.isRequired,
      description: PropTypes.string,
      status: PropTypes.string,
      children: PropTypes.array
    })
  ).isRequired,
  onReorder: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  onAddSubcategory: PropTypes.func.isRequired
};

// Memoize CategoryTree to prevent re-renders when categories haven't changed
// This is especially important for drag-and-drop performance
export default memo(CategoryTree);
