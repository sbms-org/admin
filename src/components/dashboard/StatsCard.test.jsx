import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import StatsCard from './StatsCard';
import { People as PeopleIcon } from '@mui/icons-material';

describe('StatsCard', () => {
  const defaultProps = {
    title: 'Total Users',
    value: 1234,
    icon: <PeopleIcon />,
    color: 'primary'
  };

  it('renders title and value correctly', () => {
    render(<StatsCard {...defaultProps} />);
    
    expect(screen.getByText('Total Users')).toBeInTheDocument();
    expect(screen.getByText('1234')).toBeInTheDocument();
  });

  it('renders with string value', () => {
    render(<StatsCard {...defaultProps} value="$10,000" />);
    
    expect(screen.getByText('$10,000')).toBeInTheDocument();
  });

  it('renders upward trend correctly', () => {
    const trend = { value: 12.5, direction: 'up' };
    render(<StatsCard {...defaultProps} trend={trend} />);
    
    expect(screen.getByText('12.5%')).toBeInTheDocument();
    expect(screen.getByText('vs last period')).toBeInTheDocument();
  });

  it('renders downward trend correctly', () => {
    const trend = { value: -8.3, direction: 'down' };
    render(<StatsCard {...defaultProps} trend={trend} />);
    
    expect(screen.getByText('8.3%')).toBeInTheDocument();
    expect(screen.getByText('vs last period')).toBeInTheDocument();
  });

  it('renders without trend when not provided', () => {
    render(<StatsCard {...defaultProps} />);
    
    expect(screen.queryByText('vs last period')).not.toBeInTheDocument();
  });

  it('renders with different color themes', () => {
    const { rerender } = render(<StatsCard {...defaultProps} color="success" />);
    expect(screen.getByText('Total Users')).toBeInTheDocument();
    
    rerender(<StatsCard {...defaultProps} color="error" />);
    expect(screen.getByText('Total Users')).toBeInTheDocument();
    
    rerender(<StatsCard {...defaultProps} color="warning" />);
    expect(screen.getByText('Total Users')).toBeInTheDocument();
  });

  it('renders icon correctly', () => {
    const { container } = render(<StatsCard {...defaultProps} />);
    
    // Check that the Avatar container exists
    const avatar = container.querySelector('.MuiAvatar-root');
    expect(avatar).toBeInTheDocument();
  });

  it('applies default color when not specified', () => {
    const { title, value, icon } = defaultProps;
    render(<StatsCard title={title} value={value} icon={icon} />);
    
    expect(screen.getByText('Total Users')).toBeInTheDocument();
  });
});
