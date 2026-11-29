import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import Dashboard from './Dashboard';
import dashboardReducer from '../../store/dashboardSlice';

// Mock the child components
vi.mock('../../components/common/PageTitle', () => ({
  default: ({ title, actions }) => (
    <div data-testid="page-title">
      <h1>{title}</h1>
      {actions}
    </div>
  )
}));

vi.mock('../../components/dashboard/StatsCards', () => ({
  default: () => <div data-testid="stats-cards">Stats Cards</div>
}));

vi.mock('../../components/dashboard/RevenueChart', () => ({
  default: () => <div data-testid="revenue-chart">Revenue Chart</div>
}));

vi.mock('../../components/dashboard/SalesChart', () => ({
  default: () => <div data-testid="sales-chart">Sales Chart</div>
}));

vi.mock('../../components/dashboard/PerformanceChart', () => ({
  default: () => <div data-testid="performance-chart">Performance Chart</div>
}));

vi.mock('../../components/dashboard/RecentActivity', () => ({
  default: () => <div data-testid="recent-activity">Recent Activity</div>
}));

vi.mock('../../components/dashboard/QuickActions', () => ({
  default: () => <div data-testid="quick-actions">Quick Actions</div>
}));

// Mock the dashboard service
const mockGetStats = vi.fn();
const mockGetOverview = vi.fn();

vi.mock('../../services/dashboard', () => ({
  dashboardService: {
    getStats: () => mockGetStats(),
    getOverview: () => mockGetOverview()
  }
}));

describe('Dashboard - Data Refresh Functionality', () => {
  let store;

  beforeEach(() => {
    vi.useFakeTimers();
    
    // Setup default mock responses
    mockGetStats.mockResolvedValue({
      data: {
        totalUsers: 100,
        totalSellers: 20,
        totalProducts: 500,
        totalOrders: 300,
        totalRevenue: 50000,
        usersTrend: { value: 5, direction: 'up' },
        sellersTrend: { value: 2, direction: 'up' },
        productsTrend: { value: 10, direction: 'up' },
        ordersTrend: { value: 8, direction: 'up' },
        revenueTrend: { value: 12, direction: 'up' }
      }
    });
    
    mockGetOverview.mockResolvedValue({
      data: {
        pendingApprovals: { sellers: 5, products: 10, total: 15 },
        recentOrders: 50,
        revenueByStatus: []
      }
    });
    
    store = configureStore({
      reducer: {
        dashboard: dashboardReducer
      }
    });
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  const renderDashboard = () => {
    return render(
      <Provider store={store}>
        <Dashboard />
      </Provider>
    );
  };

  it('should render dashboard with refresh controls', () => {
    renderDashboard();
    
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /refresh/i })).toBeInTheDocument();
    expect(screen.getByText(/auto-refresh/i)).toBeInTheDocument();
  });

  it('should have auto-refresh toggle initially unchecked', () => {
    renderDashboard();
    
    const autoRefreshSwitch = screen.getByRole('checkbox');
    expect(autoRefreshSwitch).not.toBeChecked();
  });

  it('should enable auto-refresh when toggle is switched on', () => {
    renderDashboard();
    
    const autoRefreshSwitch = screen.getByRole('checkbox');
    
    act(() => {
      fireEvent.click(autoRefreshSwitch);
    });
    
    expect(autoRefreshSwitch).toBeChecked();
  });

  it('should disable auto-refresh when toggle is switched off', () => {
    renderDashboard();
    
    const autoRefreshSwitch = screen.getByRole('checkbox');
    
    // Enable first
    act(() => {
      fireEvent.click(autoRefreshSwitch);
    });
    expect(autoRefreshSwitch).toBeChecked();
    
    // Then disable
    act(() => {
      fireEvent.click(autoRefreshSwitch);
    });
    expect(autoRefreshSwitch).not.toBeChecked();
  });

  it('should call refresh when manual refresh button is clicked', () => {
    renderDashboard();
    
    const initialCallCount = mockGetStats.mock.calls.length;
    
    const refreshButton = screen.getByRole('button', { name: /refresh/i });
    
    act(() => {
      fireEvent.click(refreshButton);
    });
    
    // Should have called the service again
    expect(mockGetStats.mock.calls.length).toBeGreaterThan(initialCallCount);
  });

  it('should trigger auto-refresh after 30 seconds when enabled', () => {
    renderDashboard();
    
    const autoRefreshSwitch = screen.getByRole('checkbox');
    
    // Enable auto-refresh
    act(() => {
      fireEvent.click(autoRefreshSwitch);
    });
    
    const callCountBefore = mockGetStats.mock.calls.length;
    
    // Fast-forward 30 seconds
    act(() => {
      vi.advanceTimersByTime(30000);
    });
    
    // Should have triggered a refresh
    expect(mockGetStats.mock.calls.length).toBeGreaterThan(callCountBefore);
  });

  it('should trigger multiple auto-refreshes at 30 second intervals', () => {
    renderDashboard();
    
    const autoRefreshSwitch = screen.getByRole('checkbox');
    
    // Enable auto-refresh
    act(() => {
      fireEvent.click(autoRefreshSwitch);
    });
    
    const callCountBefore = mockGetStats.mock.calls.length;
    
    // Fast-forward 90 seconds (should trigger 3 refreshes)
    act(() => {
      vi.advanceTimersByTime(90000);
    });
    
    // Should have triggered 3 refreshes
    expect(mockGetStats.mock.calls.length).toBeGreaterThanOrEqual(callCountBefore + 3);
  });

  it('should stop auto-refresh when toggle is disabled', () => {
    renderDashboard();
    
    const autoRefreshSwitch = screen.getByRole('checkbox');
    
    // Enable auto-refresh
    act(() => {
      fireEvent.click(autoRefreshSwitch);
    });
    
    // Fast-forward 30 seconds
    act(() => {
      vi.advanceTimersByTime(30000);
    });
    
    const callCountAfterFirstRefresh = mockGetStats.mock.calls.length;
    
    // Disable auto-refresh
    act(() => {
      fireEvent.click(autoRefreshSwitch);
    });
    
    // Fast-forward another 30 seconds
    act(() => {
      vi.advanceTimersByTime(30000);
    });
    
    // Should not have triggered another refresh
    expect(mockGetStats.mock.calls.length).toBe(callCountAfterFirstRefresh);
  });

  it('should clean up auto-refresh interval on unmount', () => {
    const { unmount } = renderDashboard();
    
    const autoRefreshSwitch = screen.getByRole('checkbox');
    
    // Enable auto-refresh
    act(() => {
      fireEvent.click(autoRefreshSwitch);
    });
    
    const callCountBefore = mockGetStats.mock.calls.length;
    
    // Unmount component
    unmount();
    
    // Fast-forward time
    act(() => {
      vi.advanceTimersByTime(60000);
    });
    
    // Should not have triggered any refreshes after unmount
    expect(mockGetStats.mock.calls.length).toBe(callCountBefore);
  });

  it('should display refresh button with tooltip', () => {
    renderDashboard();
    
    const refreshButton = screen.getByRole('button', { name: /refresh/i });
    expect(refreshButton).toBeInTheDocument();
  });

  it('should display auto-refresh label with 30s interval', () => {
    renderDashboard();
    
    expect(screen.getByText(/auto-refresh \(30s\)/i)).toBeInTheDocument();
  });
});
