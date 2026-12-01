import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Settings from './Settings';
import { settingsService } from '../../services/settings';

// Mock dependencies
vi.mock('../../services/settings');
vi.mock('react-hot-toast');

describe('Settings Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    settingsService.getSettings.mockResolvedValue({
      success: true,
      data: {
        platformName: 'ServiceBook',
        paymentGateway: 'chapa',
        platformCommissionRate: 10
      }
    });
  });
  it('renders page title', () => {
    render(<Settings />);
    expect(screen.getByText('Settings')).toBeInTheDocument();
    expect(screen.getByText('Manage platform configuration and preferences')).toBeInTheDocument();
  });

  it('renders all three tabs', () => {
    render(<Settings />);
    expect(screen.getByRole('tab', { name: /general/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /payment/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /email/i })).toBeInTheDocument();
  });

  it('displays General Settings content by default', async () => {
    render(<Settings />);
    
    await waitFor(() => {
      expect(screen.getByText('General Settings')).toBeInTheDocument();
    });
  });

  it('switches to Payment Settings when Payment tab is clicked', async () => {
    render(<Settings />);
    
    const paymentTab = screen.getByRole('tab', { name: /payment/i });
    fireEvent.click(paymentTab);
    
    await waitFor(() => {
      expect(screen.getByText('Payment Settings')).toBeInTheDocument();
      expect(screen.getByText('Configure payment gateway and commission settings')).toBeInTheDocument();
    });
  });

  it('switches to Email Settings when Email tab is clicked', () => {
    render(<Settings />);
    
    const emailTab = screen.getByRole('tab', { name: /email/i });
    fireEvent.click(emailTab);
    
    expect(screen.getByText('Email Settings')).toBeInTheDocument();
    expect(screen.getByText('Configure SMTP and email notification settings')).toBeInTheDocument();
  });

  it('highlights the active tab', () => {
    render(<Settings />);
    
    const generalTab = screen.getByRole('tab', { name: /general/i });
    const paymentTab = screen.getByRole('tab', { name: /payment/i });
    
    // General tab should be selected by default
    expect(generalTab).toHaveAttribute('aria-selected', 'true');
    expect(paymentTab).toHaveAttribute('aria-selected', 'false');
    
    // Click payment tab
    fireEvent.click(paymentTab);
    
    // Payment tab should now be selected
    expect(generalTab).toHaveAttribute('aria-selected', 'false');
    expect(paymentTab).toHaveAttribute('aria-selected', 'true');
  });

  it('displays placeholder text for each tab content', async () => {
    render(<Settings />);
    
    // Check General tab - should show actual component
    await waitFor(() => {
      expect(screen.getByText('General Settings')).toBeInTheDocument();
    });
    
    // Switch to Payment tab - should show actual component
    const paymentTab = screen.getByRole('tab', { name: /payment/i });
    fireEvent.click(paymentTab);
    
    await waitFor(() => {
      expect(screen.getByText('Payment Settings')).toBeInTheDocument();
    });
    
    // Switch to Email tab - should show placeholder
    const emailTab = screen.getByRole('tab', { name: /email/i });
    fireEvent.click(emailTab);
    expect(screen.getByText(/Email settings component will be implemented/i)).toBeInTheDocument();
  });

  it('renders tabs in vertical orientation', () => {
    render(<Settings />);
    const tablist = screen.getByRole('tablist');
    expect(tablist).toHaveAttribute('aria-orientation', 'vertical');
  });
});
