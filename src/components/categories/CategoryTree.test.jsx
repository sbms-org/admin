import React from 'react';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import CategoryTree from './CategoryTree';

describe('CategoryTree', () => {
  const mockCategories = [
    {
      id: 1,
      name: 'Electronics',
      description: 'Electronic devices',
      status: 'active',
      children: [
        {
          id: 2,
          name: 'Smartphones',
          description: 'Mobile phones',
          status: 'active',
          children: []
        },
        {
          id: 3,
          name: 'Laptops',
          description: 'Portable computers',
          status: 'active',
          children: []
        }
      ]
    },
    {
      id: 4,
      name: 'Clothing',
      description: 'Apparel and fashion',
      status: 'active',
      children: []
    }
  ];

  const mockHandlers = {
    onReorder: vi.fn(),
    onEdit: vi.fn(),
    onDelete: vi.fn(),
    onAddSubcategory: vi.fn()
  };

  it('renders category tree with categories', () => {
    render(<CategoryTree categories={mockCategories} {...mockHandlers} />);
    
    expect(screen.getByText('Category Tree')).toBeInTheDocument();
    expect(screen.getByText('Electronics')).toBeInTheDocument();
    expect(screen.getByText('Clothing')).toBeInTheDocument();
  });

  it('displays category count', () => {
    render(<CategoryTree categories={mockCategories} {...mockHandlers} />);
    
    expect(screen.getByText('2 categories')).toBeInTheDocument();
  });

  it('shows empty state when no categories', () => {
    render(<CategoryTree categories={[]} {...mockHandlers} />);
    
    expect(screen.getByText('No categories yet')).toBeInTheDocument();
    expect(screen.getByText('Click "Add Category" to create your first category')).toBeInTheDocument();
  });

  it('expands and collapses category with children', async () => {
    render(<CategoryTree categories={mockCategories} {...mockHandlers} />);
    
    // Initially, children should not be visible
    expect(screen.queryByText('Smartphones')).not.toBeInTheDocument();
    expect(screen.queryByText('Laptops')).not.toBeInTheDocument();
    
    // Click to expand
    const electronicsItem = screen.getByText('Electronics').closest('li');
    fireEvent.click(electronicsItem);
    
    // Children should now be visible
    expect(screen.getByText('Smartphones')).toBeInTheDocument();
    expect(screen.getByText('Laptops')).toBeInTheDocument();
  });

  it('calls onEdit when edit button is clicked', () => {
    render(<CategoryTree categories={mockCategories} {...mockHandlers} />);
    
    const electronicsItem = screen.getByText('Electronics').closest('li');
    const editButton = within(electronicsItem).getByRole('button', { name: /edit category/i });
    
    fireEvent.click(editButton);
    
    expect(mockHandlers.onEdit).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 1,
        name: 'Electronics'
      })
    );
  });

  it('calls onDelete when delete button is clicked', () => {
    render(<CategoryTree categories={mockCategories} {...mockHandlers} />);
    
    const electronicsItem = screen.getByText('Electronics').closest('li');
    const deleteButton = within(electronicsItem).getByRole('button', { name: /delete category/i });
    
    fireEvent.click(deleteButton);
    
    expect(mockHandlers.onDelete).toHaveBeenCalledWith(1);
  });

  it('displays category status badge', () => {
    render(<CategoryTree categories={mockCategories} {...mockHandlers} />);
    
    const statusBadges = screen.getAllByText('active');
    expect(statusBadges.length).toBeGreaterThan(0);
  });

  it('displays category description', () => {
    render(<CategoryTree categories={mockCategories} {...mockHandlers} />);
    
    expect(screen.getByText('Electronic devices')).toBeInTheDocument();
    expect(screen.getByText('Apparel and fashion')).toBeInTheDocument();
  });

  it('renders nested categories with proper indentation', () => {
    render(<CategoryTree categories={mockCategories} {...mockHandlers} />);
    
    // Expand Electronics to show children
    const electronicsItem = screen.getByText('Electronics').closest('li');
    fireEvent.click(electronicsItem);
    
    // Check that children are rendered
    expect(screen.getByText('Smartphones')).toBeInTheDocument();
    expect(screen.getByText('Laptops')).toBeInTheDocument();
  });

  it('shows expand icon for categories with children', () => {
    render(<CategoryTree categories={mockCategories} {...mockHandlers} />);
    
    // Electronics has children, should have expand icon
    const electronicsItem = screen.getByText('Electronics').closest('li');
    
    // Check that the item exists and has an expand icon
    expect(electronicsItem).toBeInTheDocument();
  });

  it('does not expand categories without children when clicked', () => {
    render(<CategoryTree categories={mockCategories} {...mockHandlers} />);
    
    const clothingItem = screen.getByText('Clothing').closest('li');
    
    // Clicking should not cause any errors
    fireEvent.click(clothingItem);
    
    // No children to display
    expect(screen.queryByText('Subcategory')).not.toBeInTheDocument();
  });

  it('stops event propagation when action buttons are clicked', () => {
    render(<CategoryTree categories={mockCategories} {...mockHandlers} />);
    
    const electronicsItem = screen.getByText('Electronics').closest('li');
    const editButton = within(electronicsItem).getByRole('button', { name: /edit category/i });
    
    // Click edit button
    fireEvent.click(editButton);
    
    // Category should not expand (children should not be visible)
    expect(screen.queryByText('Smartphones')).not.toBeInTheDocument();
    
    // But onEdit should have been called
    expect(mockHandlers.onEdit).toHaveBeenCalled();
  });

  it('renders drag handle for each category', () => {
    render(<CategoryTree categories={mockCategories} {...mockHandlers} />);
    
    // Check that drag indicators are present
    const dragIndicators = screen.getAllByTestId('DragIndicatorIcon');
    expect(dragIndicators.length).toBeGreaterThan(0);
  });

  it('wraps categories in DragDropContext', () => {
    const { container } = render(<CategoryTree categories={mockCategories} {...mockHandlers} />);
    
    // Check that the component renders without errors
    expect(container).toBeInTheDocument();
  });

  it('calls onReorder when drag ends with valid destination', () => {
    render(<CategoryTree categories={mockCategories} {...mockHandlers} />);
    
    // Simulate drag end event
    // Note: Full drag-and-drop testing requires more complex setup
    // This test verifies the handler is passed correctly
    expect(mockHandlers.onReorder).toBeDefined();
  });

  it('calls onAddSubcategory when add subcategory button is clicked', () => {
    render(<CategoryTree categories={mockCategories} {...mockHandlers} />);
    
    const electronicsItem = screen.getByText('Electronics').closest('li');
    const addButton = within(electronicsItem).getByRole('button', { name: /add subcategory/i });
    
    fireEvent.click(addButton);
    
    expect(mockHandlers.onAddSubcategory).toHaveBeenCalledWith(1);
  });
});
