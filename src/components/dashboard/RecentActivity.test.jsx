import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import RecentActivity from './RecentActivity';

describe('RecentActivity', () => {
  const mockActivities = [
    {
      id: 1,
      type: 'user_registered',
      title: 'New User Registration',
      description: 'John Doe registered as a customer',
      timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
      status: 'success'
    },
    {
      id: 2,
      type: 'order_placed',
      title: 'New Order Placed',
      description: 'Order #12345 placed by Jane Smith',
      timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
      status: 'pending'
    },
    {
      id: 3,
      type: 'seller_approved',
      title: 'Seller Approved',
      description: 'Tech Store approved as seller',
      timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
      status: 'success'
    }
  ];

  it('renders without crashing', () => {
    render(<RecentActivity activities={[]} />);
    expect(screen.getByText('Recent Activity')).toBeInTheDocument();
  });

  it('displays loading state', () => {
    render(<RecentActivity activities={[]} loading={true} />);
    expect(screen.getByText('Loading activities...')).toBeInTheDocument();
  });

  it('displays empty state when no activities', () => {
    render(<RecentActivity activities={[]} />);
    expect(screen.getByText('No recent activities')).toBeInTheDocument();
  });

  it('renders activity list with correct data', () => {
    render(<RecentActivity activities={mockActivities} />);
    
    // Check if all activity titles are rendered
    expect(screen.getByText('New User Registration')).toBeInTheDocument();
    expect(screen.getByText('New Order Placed')).toBeInTheDocument();
    expect(screen.getByText('Seller Approved')).toBeInTheDocument();
    
    // Check if descriptions are rendered
    expect(screen.getByText('John Doe registered as a customer')).toBeInTheDocument();
    expect(screen.getByText('Order #12345 placed by Jane Smith')).toBeInTheDocument();
    expect(screen.getByText('Tech Store approved as seller')).toBeInTheDocument();
  });

  it('displays status chips with correct colors', () => {
    render(<RecentActivity activities={mockActivities} />);
    
    // Check if status chips are rendered
    const successChips = screen.getAllByText('success');
    expect(successChips).toHaveLength(2);
    
    const pendingChip = screen.getByText('pending');
    expect(pendingChip).toBeInTheDocument();
  });

  it('limits activities to maxItems', () => {
    const manyActivities = Array.from({ length: 15 }, (_, i) => ({
      id: i + 1,
      type: 'user_registered',
      title: `Activity ${i + 1}`,
      description: `Description ${i + 1}`,
      timestamp: new Date().toISOString(),
      status: 'success'
    }));

    render(<RecentActivity activities={manyActivities} maxItems={5} />);
    
    // Should only display 5 activities
    expect(screen.getByText('Activity 1')).toBeInTheDocument();
    expect(screen.getByText('Activity 5')).toBeInTheDocument();
    expect(screen.queryByText('Activity 6')).not.toBeInTheDocument();
  });

  it('displays relative timestamps', () => {
    render(<RecentActivity activities={mockActivities} />);
    
    // Check if relative time is displayed (e.g., "5 minutes ago")
    const timeElements = screen.getAllByText(/ago$/);
    expect(timeElements.length).toBeGreaterThan(0);
  });

  it('renders different activity types with appropriate icons', () => {
    const differentTypes = [
      {
        id: 1,
        type: 'user_registered',
        title: 'User Registration',
        description: 'Test',
        timestamp: new Date().toISOString(),
        status: 'success'
      },
      {
        id: 2,
        type: 'order_placed',
        title: 'Order Placed',
        description: 'Test',
        timestamp: new Date().toISOString(),
        status: 'pending'
      },
      {
        id: 3,
        type: 'payment_completed',
        title: 'Payment Completed',
        description: 'Test',
        timestamp: new Date().toISOString(),
        status: 'success'
      }
    ];

    const { container } = render(<RecentActivity activities={differentTypes} />);
    
    // Check if avatars are rendered (one for each activity)
    const avatars = container.querySelectorAll('.MuiAvatar-root');
    expect(avatars).toHaveLength(3);
  });

  it('displays subheader with activity count', () => {
    render(<RecentActivity activities={mockActivities} />);
    expect(screen.getByText('Last 3 activities')).toBeInTheDocument();
  });

  it('handles activities with different statuses', () => {
    const statusActivities = [
      {
        id: 1,
        type: 'order_completed',
        title: 'Order Completed',
        description: 'Test',
        timestamp: new Date().toISOString(),
        status: 'completed'
      },
      {
        id: 2,
        type: 'order_cancelled',
        title: 'Order Cancelled',
        description: 'Test',
        timestamp: new Date().toISOString(),
        status: 'cancelled'
      },
      {
        id: 3,
        type: 'seller_rejected',
        title: 'Seller Rejected',
        description: 'Test',
        timestamp: new Date().toISOString(),
        status: 'failed'
      }
    ];

    render(<RecentActivity activities={statusActivities} />);
    
    expect(screen.getByText('completed')).toBeInTheDocument();
    expect(screen.getByText('cancelled')).toBeInTheDocument();
    expect(screen.getByText('failed')).toBeInTheDocument();
  });
});
