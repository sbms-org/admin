import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Users from './Users';

describe('Users Page', () => {
  it('renders the page title', () => {
    render(<Users />);
    expect(screen.getByText('User Management')).toBeInTheDocument();
  });

  it('renders the Add User button', () => {
    render(<Users />);
    expect(screen.getByRole('button', { name: /add user/i })).toBeInTheDocument();
  });

  it('renders both tabs', () => {
    render(<Users />);
    expect(screen.getByRole('tab', { name: /all users/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /pending sellers/i })).toBeInTheDocument();
  });

  it('shows All Users tab content by default', () => {
    render(<Users />);
    expect(screen.getByText(/UserList component/i)).toBeInTheDocument();
  });

  it('switches to Pending Sellers tab when clicked', () => {
    render(<Users />);
    
    const pendingSellersTab = screen.getByRole('tab', { name: /pending sellers/i });
    fireEvent.click(pendingSellersTab);
    
    expect(screen.getByText(/ApproveSellers component/i)).toBeInTheDocument();
  });

  it('switches back to All Users tab when clicked', () => {
    render(<Users />);
    
    // Switch to Pending Sellers
    const pendingSellersTab = screen.getByRole('tab', { name: /pending sellers/i });
    fireEvent.click(pendingSellersTab);
    
    // Switch back to All Users
    const allUsersTab = screen.getByRole('tab', { name: /all users/i });
    fireEvent.click(allUsersTab);
    
    expect(screen.getByText(/UserList component/i)).toBeInTheDocument();
  });

  it('calls console.log when Add User button is clicked', () => {
    const consoleSpy = vi.spyOn(console, 'log');
    render(<Users />);
    
    const addButton = screen.getByRole('button', { name: /add user/i });
    fireEvent.click(addButton);
    
    expect(consoleSpy).toHaveBeenCalledWith('Add user clicked');
    consoleSpy.mockRestore();
  });

  it('has correct ARIA attributes for accessibility', () => {
    render(<Users />);
    
    const allUsersTab = screen.getByRole('tab', { name: /all users/i });
    expect(allUsersTab).toHaveAttribute('id', 'user-tab-0');
    expect(allUsersTab).toHaveAttribute('aria-controls', 'user-tabpanel-0');
    
    const pendingSellersTab = screen.getByRole('tab', { name: /pending sellers/i });
    expect(pendingSellersTab).toHaveAttribute('id', 'user-tab-1');
    expect(pendingSellersTab).toHaveAttribute('aria-controls', 'user-tabpanel-1');
  });
});
