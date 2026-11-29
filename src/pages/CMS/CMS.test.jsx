import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import CMS from './CMS';

// Mock the Banners component
vi.mock('../../components/cms/Banners', () => ({
  default: () => <div>Banners Component</div>
}));

// Mock the StaticPages component
vi.mock('../../components/cms/StaticPages', () => ({
  default: () => <div>StaticPages Component</div>
}));

describe('CMS Page', () => {
  it('renders page title', () => {
    render(<CMS />);
    expect(screen.getByText('Content Management')).toBeInTheDocument();
  });

  it('renders tabs for Banners and Static Pages', () => {
    render(<CMS />);
    expect(screen.getByRole('tab', { name: /banners/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /static pages/i })).toBeInTheDocument();
  });

  it('shows Banners tab content by default', () => {
    render(<CMS />);
    expect(screen.getByText('Banners Component')).toBeInTheDocument();
  });

  it('switches to Static Pages tab when clicked', () => {
    render(<CMS />);
    
    const staticPagesTab = screen.getByRole('tab', { name: /static pages/i });
    fireEvent.click(staticPagesTab);
    
    expect(screen.getByText('StaticPages Component')).toBeInTheDocument();
    expect(screen.queryByText('Banners Component')).not.toBeInTheDocument();
  });

  it('switches back to Banners tab when clicked', () => {
    render(<CMS />);
    
    // Switch to Static Pages
    const staticPagesTab = screen.getByRole('tab', { name: /static pages/i });
    fireEvent.click(staticPagesTab);
    
    // Switch back to Banners
    const bannersTab = screen.getByRole('tab', { name: /banners/i });
    fireEvent.click(bannersTab);
    
    expect(screen.getByText('Banners Component')).toBeInTheDocument();
    expect(screen.queryByText('StaticPages Component')).not.toBeInTheDocument();
  });

  it('has correct tab selection state', () => {
    render(<CMS />);
    
    const bannersTab = screen.getByRole('tab', { name: /banners/i });
    const staticPagesTab = screen.getByRole('tab', { name: /static pages/i });
    
    // Banners tab should be selected by default
    expect(bannersTab).toHaveAttribute('aria-selected', 'true');
    expect(staticPagesTab).toHaveAttribute('aria-selected', 'false');
    
    // Click Static Pages tab
    fireEvent.click(staticPagesTab);
    
    // Static Pages tab should now be selected
    expect(bannersTab).toHaveAttribute('aria-selected', 'false');
    expect(staticPagesTab).toHaveAttribute('aria-selected', 'true');
  });
});
