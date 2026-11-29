import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import LoadingSpinner from './LoadingSpinner';

describe('LoadingSpinner', () => {
  it('renders without crashing', () => {
    render(<LoadingSpinner />);
    const spinner = screen.getByRole('progressbar');
    expect(spinner).toBeInTheDocument();
  });

  it('displays message when provided', () => {
    const message = 'Loading data...';
    render(<LoadingSpinner message={message} />);
    expect(screen.getByText(message)).toBeInTheDocument();
  });

  it('renders in fullScreen mode', () => {
    const { container } = render(<LoadingSpinner fullScreen />);
    const fullScreenBox = container.firstChild;
    expect(fullScreenBox).toHaveStyle({ position: 'fixed' });
  });

  it('applies correct size', () => {
    const { rerender } = render(<LoadingSpinner size="small" />);
    let spinner = screen.getByRole('progressbar');
    expect(spinner).toHaveStyle({ width: '24px', height: '24px' });

    rerender(<LoadingSpinner size="large" />);
    spinner = screen.getByRole('progressbar');
    expect(spinner).toHaveStyle({ width: '60px', height: '60px' });
  });
});
