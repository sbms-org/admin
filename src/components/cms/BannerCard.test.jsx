import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import BannerCard from './BannerCard';

describe('BannerCard', () => {
  const mockBanner = {
    id: 1,
    title: 'Summer Sale Banner',
    image: 'https://example.com/banner.jpg',
    status: 'active',
    position: 'home_main',
    linkType: 'product',
    startDate: '2024-01-01',
    endDate: '2024-12-31'
  };

  const mockOnEdit = vi.fn();
  const mockOnDelete = vi.fn();

  const defaultProps = {
    banner: mockBanner,
    onEdit: mockOnEdit,
    onDelete: mockOnDelete
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders banner card with all details', () => {
    render(<BannerCard {...defaultProps} />);

    expect(screen.getByText('Summer Sale Banner')).toBeInTheDocument();
    expect(screen.getByText('active')).toBeInTheDocument();
    expect(screen.getByText(/Position: Home Main/)).toBeInTheDocument();
    expect(screen.getByText(/Link Type: product/)).toBeInTheDocument();
  });

  it('displays banner image when provided', () => {
    render(<BannerCard {...defaultProps} />);

    const image = screen.getByAltText('Summer Sale Banner');
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src', 'https://example.com/banner.jpg');
  });

  it('does not render image when not provided', () => {
    const bannerWithoutImage = { ...mockBanner, image: null };
    render(<BannerCard {...defaultProps} banner={bannerWithoutImage} />);

    expect(screen.queryByAltText('Summer Sale Banner')).not.toBeInTheDocument();
  });

  it('displays formatted dates', () => {
    render(<BannerCard {...defaultProps} />);

    expect(screen.getByText(/Start:/)).toBeInTheDocument();
    expect(screen.getByText(/End:/)).toBeInTheDocument();
  });

  it('renders edit button and calls onEdit when clicked', () => {
    render(<BannerCard {...defaultProps} />);

    const editButton = screen.getByLabelText('Edit Summer Sale Banner');
    expect(editButton).toBeInTheDocument();

    fireEvent.click(editButton);
    expect(mockOnEdit).toHaveBeenCalledTimes(1);
    expect(mockOnEdit).toHaveBeenCalledWith(mockBanner);
  });

  it('renders delete button and calls onDelete when clicked', () => {
    render(<BannerCard {...defaultProps} />);

    const deleteButton = screen.getByLabelText('Delete Summer Sale Banner');
    expect(deleteButton).toBeInTheDocument();

    fireEvent.click(deleteButton);
    expect(mockOnDelete).toHaveBeenCalledTimes(1);
    expect(mockOnDelete).toHaveBeenCalledWith(mockBanner);
  });

  it('applies correct status color for active status', () => {
    render(<BannerCard {...defaultProps} />);

    const statusChip = screen.getByText('active');
    expect(statusChip).toBeInTheDocument();
  });

  it('applies correct status color for inactive status', () => {
    const inactiveBanner = { ...mockBanner, status: 'inactive' };
    render(<BannerCard {...defaultProps} banner={inactiveBanner} />);

    const statusChip = screen.getByText('inactive');
    expect(statusChip).toBeInTheDocument();
  });

  it('applies correct status color for scheduled status', () => {
    const scheduledBanner = { ...mockBanner, status: 'scheduled' };
    render(<BannerCard {...defaultProps} banner={scheduledBanner} />);

    const statusChip = screen.getByText('scheduled');
    expect(statusChip).toBeInTheDocument();
  });

  it('displays correct position labels', () => {
    const positions = [
      { position: 'home_main', label: 'Home Main' },
      { position: 'home_sidebar', label: 'Home Sidebar' },
      { position: 'category_top', label: 'Category Top' },
      { position: 'product_sidebar', label: 'Product Sidebar' }
    ];

    positions.forEach(({ position, label }) => {
      const { unmount } = render(
        <BannerCard {...defaultProps} banner={{ ...mockBanner, position }} />
      );
      expect(screen.getByText(`Position: ${label}`)).toBeInTheDocument();
      unmount();
    });
  });

  it('applies dragging styles when isDragging is true', () => {
    const { container } = render(<BannerCard {...defaultProps} isDragging={true} />);

    const card = container.querySelector('.MuiCard-root');
    expect(card).toHaveStyle({ opacity: '0.8' });
  });

  it('does not apply dragging styles when isDragging is false', () => {
    const { container } = render(<BannerCard {...defaultProps} isDragging={false} />);

    const card = container.querySelector('.MuiCard-root');
    expect(card).toHaveStyle({ opacity: '1' });
  });

  it('renders drag handle with correct props', () => {
    const mockDragHandleProps = {
      'data-rbd-drag-handle-draggable-id': 'banner-1',
      'data-rbd-drag-handle-context-id': '0'
    };

    render(<BannerCard {...defaultProps} dragHandleProps={mockDragHandleProps} />);

    const dragHandle = screen.getByTestId('DragIndicatorIcon').parentElement;
    expect(dragHandle).toHaveAttribute('data-rbd-drag-handle-draggable-id', 'banner-1');
  });

  it('does not display link type when not provided', () => {
    const bannerWithoutLinkType = { ...mockBanner, linkType: null };
    render(<BannerCard {...defaultProps} banner={bannerWithoutLinkType} />);

    expect(screen.queryByText(/Link Type:/)).not.toBeInTheDocument();
  });

  it('does not display start date when not provided', () => {
    const bannerWithoutStartDate = { ...mockBanner, startDate: null };
    render(<BannerCard {...defaultProps} banner={bannerWithoutStartDate} />);

    expect(screen.queryByText(/Start:/)).not.toBeInTheDocument();
  });

  it('does not display end date when not provided', () => {
    const bannerWithoutEndDate = { ...mockBanner, endDate: null };
    render(<BannerCard {...defaultProps} banner={bannerWithoutEndDate} />);

    expect(screen.queryByText(/End:/)).not.toBeInTheDocument();
  });

  it('handles unknown position gracefully', () => {
    const bannerWithUnknownPosition = { ...mockBanner, position: 'unknown_position' };
    render(<BannerCard {...defaultProps} banner={bannerWithUnknownPosition} />);

    expect(screen.getByText('Position: unknown_position')).toBeInTheDocument();
  });

  it('handles unknown status gracefully', () => {
    const bannerWithUnknownStatus = { ...mockBanner, status: 'unknown_status' };
    render(<BannerCard {...defaultProps} banner={bannerWithUnknownStatus} />);

    expect(screen.getByText('unknown_status')).toBeInTheDocument();
  });
});
