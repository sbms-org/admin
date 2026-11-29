import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import QuickActions from './QuickActions';

// Mock useNavigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate
  };
});

describe('QuickActions Component', () => {
  const renderComponent = (props = {}) => {
    return render(
      <BrowserRouter>
        <QuickActions {...props} />
      </BrowserRouter>
    );
  };

  beforeEach(() => {
    mockNavigate.mockClear();
  });

  it('renders without crashing', () => {
    renderComponent();
    expect(screen.getByText('Quick Actions')).toBeInTheDocument();
  });

  it('displays the component title and subtitle', () => {
    renderComponent();
    expect(screen.getByText('Quick Actions')).toBeInTheDocument();
    expect(screen.getByText('Shortcuts to common tasks')).toBeInTheDocument();
  });

  it('renders all quick action items', () => {
    renderComponent();
    
    expect(screen.getByText('Approve Sellers')).toBeInTheDocument();
    expect(screen.getByText('Approve Products')).toBeInTheDocument();
    expect(screen.getByText('Manage Orders')).toBeInTheDocument();
    expect(screen.getByText('Manage Categories')).toBeInTheDocument();
    expect(screen.getByText('View Inventory')).toBeInTheDocument();
    expect(screen.getByText('View Reports')).toBeInTheDocument();
  });

  it('navigates to correct path when action is clicked', () => {
    renderComponent();
    
    const approveSellersButton = screen.getByText('Approve Sellers');
    fireEvent.click(approveSellersButton);
    
    expect(mockNavigate).toHaveBeenCalledWith('/users');
  });

  it('navigates to products page when Approve Products is clicked', () => {
    renderComponent();
    
    const approveProductsButton = screen.getByText('Approve Products');
    fireEvent.click(approveProductsButton);
    
    expect(mockNavigate).toHaveBeenCalledWith('/products');
  });

  it('navigates to orders page when Manage Orders is clicked', () => {
    renderComponent();
    
    const manageOrdersButton = screen.getByText('Manage Orders');
    fireEvent.click(manageOrdersButton);
    
    expect(mockNavigate).toHaveBeenCalledWith('/orders');
  });

  it('navigates to categories page when Manage Categories is clicked', () => {
    renderComponent();
    
    const manageCategoriesButton = screen.getByText('Manage Categories');
    fireEvent.click(manageCategoriesButton);
    
    expect(mockNavigate).toHaveBeenCalledWith('/categories');
  });

  it('navigates to reports page when View Reports is clicked', () => {
    renderComponent();
    
    const viewReportsButton = screen.getByText('View Reports');
    fireEvent.click(viewReportsButton);
    
    expect(mockNavigate).toHaveBeenCalledWith('/reports');
  });

  it('displays loading skeletons when loading prop is true', () => {
    renderComponent({ loading: true });
    
    const skeletons = screen.getAllByTestId('skeleton');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('does not display action items when loading', () => {
    renderComponent({ loading: true });
    
    expect(screen.queryByText('Approve Sellers')).not.toBeInTheDocument();
    expect(screen.queryByText('Approve Products')).not.toBeInTheDocument();
  });

  it('renders icons for each action', () => {
    const { container } = renderComponent();
    
    // Check that ListItemIcon elements are present
    const icons = container.querySelectorAll('.MuiListItemIcon-root');
    expect(icons.length).toBe(6); // 6 actions
  });

  it('applies hover effects to action buttons', () => {
    const { container } = renderComponent();
    
    const firstButton = container.querySelector('.MuiListItemButton-root');
    expect(firstButton).toHaveStyle({ borderRadius: '4px' });
  });

  it('displays action descriptions', () => {
    renderComponent();
    
    expect(screen.getByText('Review pending seller applications')).toBeInTheDocument();
    expect(screen.getByText('Review pending product listings')).toBeInTheDocument();
    expect(screen.getByText('View and update order status')).toBeInTheDocument();
    expect(screen.getByText('Organize product categories')).toBeInTheDocument();
    expect(screen.getByText('Check product stock levels')).toBeInTheDocument();
    expect(screen.getByText('Access sales and analytics')).toBeInTheDocument();
  });

  it('renders dividers between action items', () => {
    const { container } = renderComponent();
    
    const dividers = container.querySelectorAll('.MuiDivider-root');
    // Should have at least 5 dividers between 6 items (plus one after title)
    expect(dividers.length).toBeGreaterThanOrEqual(5);
  });

  it('has proper card structure', () => {
    const { container } = renderComponent();
    
    const card = container.querySelector('.MuiCard-root');
    expect(card).toBeInTheDocument();
    
    const cardContent = container.querySelector('.MuiCardContent-root');
    expect(cardContent).toBeInTheDocument();
  });

  it('displays badge with pending seller approvals count', () => {
    const pendingApprovals = {
      sellers: 5,
      products: 0,
      total: 5
    };
    
    const { container } = renderComponent({ pendingApprovals });
    
    // Check that badge is rendered with correct count
    const badges = container.querySelectorAll('.MuiBadge-badge');
    expect(badges.length).toBeGreaterThan(0);
    
    // Find the badge with count 5
    const sellerBadge = Array.from(badges).find(badge => badge.textContent === '5');
    expect(sellerBadge).toBeInTheDocument();
  });

  it('displays badge with pending product approvals count', () => {
    const pendingApprovals = {
      sellers: 0,
      products: 3,
      total: 3
    };
    
    const { container } = renderComponent({ pendingApprovals });
    
    const badges = container.querySelectorAll('.MuiBadge-badge');
    expect(badges.length).toBeGreaterThan(0);
    
    // Find the badge with count 3
    const productBadge = Array.from(badges).find(badge => badge.textContent === '3');
    expect(productBadge).toBeInTheDocument();
  });

  it('displays multiple badges when both sellers and products have pending approvals', () => {
    const pendingApprovals = {
      sellers: 7,
      products: 4,
      total: 11
    };
    
    const { container } = renderComponent({ pendingApprovals });
    
    const badges = container.querySelectorAll('.MuiBadge-badge');
    expect(badges.length).toBe(2); // Both seller and product badges
    
    // Check both badge counts
    const badgeTexts = Array.from(badges).map(badge => badge.textContent);
    expect(badgeTexts).toContain('7');
    expect(badgeTexts).toContain('4');
  });

  it('does not display badge when pending approvals count is 0', () => {
    const pendingApprovals = {
      sellers: 0,
      products: 0,
      total: 0
    };
    
    const { container } = renderComponent({ pendingApprovals });
    
    const badges = container.querySelectorAll('.MuiBadge-badge');
    expect(badges.length).toBe(0);
  });

  it('handles missing pendingApprovals prop gracefully', () => {
    renderComponent();
    
    // Should render without errors
    expect(screen.getByText('Quick Actions')).toBeInTheDocument();
    expect(screen.getByText('Approve Sellers')).toBeInTheDocument();
  });

  it('displays badge only for actions with pending approvals', () => {
    const pendingApprovals = {
      sellers: 5,
      products: 0,
      total: 5
    };
    
    const { container } = renderComponent({ pendingApprovals });
    
    // Only one badge should be visible (for sellers)
    const badges = container.querySelectorAll('.MuiBadge-badge');
    expect(badges.length).toBe(1);
  });
});
