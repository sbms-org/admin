import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import PerformanceChart from './PerformanceChart';

// Mock Recharts components
vi.mock('recharts', () => ({
  PieChart: ({ children }) => <div data-testid="pie-chart">{children}</div>,
  Pie: ({ data, children }) => (
    <div data-testid="pie">
      {data.map((item, index) => (
        <div key={index} data-testid={`pie-slice-${index}`}>
          {item.name}: {item.value}
        </div>
      ))}
      {children}
    </div>
  ),
  Cell: ({ fill }) => <div data-testid="cell" data-fill={fill} />,
  Tooltip: () => <div data-testid="tooltip" />,
  Legend: () => <div data-testid="legend" />,
  ResponsiveContainer: ({ children }) => <div data-testid="responsive-container">{children}</div>
}));

describe('PerformanceChart', () => {
  const mockData = [
    { name: 'Electronics', value: 4500 },
    { name: 'Clothing', value: 3200 },
    { name: 'Books', value: 1800 },
    { name: 'Home & Garden', value: 2100 }
  ];

  it('renders the component with title', () => {
    render(<PerformanceChart data={mockData} />);
    expect(screen.getByText('Performance Overview')).toBeInTheDocument();
  });

  it('renders pie chart with data', () => {
    render(<PerformanceChart data={mockData} />);
    expect(screen.getByTestId('pie-chart')).toBeInTheDocument();
    expect(screen.getByTestId('pie')).toBeInTheDocument();
  });

  it('displays all data items in the chart', () => {
    render(<PerformanceChart data={mockData} />);
    
    mockData.forEach((item, index) => {
      const slice = screen.getByTestId(`pie-slice-${index}`);
      expect(slice).toHaveTextContent(item.name);
      expect(slice).toHaveTextContent(item.value.toString());
    });
  });

  it('renders with custom colors', () => {
    const customColors = ['#ff0000', '#00ff00', '#0000ff'];
    render(<PerformanceChart data={mockData} colors={customColors} />);
    
    const cells = screen.getAllByTestId('cell');
    expect(cells.length).toBeGreaterThan(0);
  });

  it('shows loading state', () => {
    render(<PerformanceChart data={[]} loading={true} />);
    expect(screen.getByText('Loading chart data...')).toBeInTheDocument();
    expect(screen.queryByTestId('pie-chart')).not.toBeInTheDocument();
  });

  it('shows empty state when no data', () => {
    render(<PerformanceChart data={[]} />);
    expect(screen.getByText('No performance data available')).toBeInTheDocument();
    expect(screen.queryByTestId('pie-chart')).not.toBeInTheDocument();
  });

  it('renders tooltip component', () => {
    render(<PerformanceChart data={mockData} />);
    expect(screen.getByTestId('tooltip')).toBeInTheDocument();
  });

  it('renders legend component', () => {
    render(<PerformanceChart data={mockData} />);
    expect(screen.getByTestId('legend')).toBeInTheDocument();
  });

  it('renders responsive container', () => {
    render(<PerformanceChart data={mockData} />);
    expect(screen.getByTestId('responsive-container')).toBeInTheDocument();
  });

  it('handles empty data array gracefully', () => {
    render(<PerformanceChart data={[]} />);
    expect(screen.getByText('No performance data available')).toBeInTheDocument();
  });

  it('uses default colors when colors prop is not provided', () => {
    render(<PerformanceChart data={mockData} />);
    const cells = screen.getAllByTestId('cell');
    expect(cells.length).toBe(mockData.length);
  });

  it('renders with single data item', () => {
    const singleData = [{ name: 'Single Item', value: 100 }];
    render(<PerformanceChart data={singleData} />);
    
    expect(screen.getByTestId('pie-slice-0')).toHaveTextContent('Single Item');
    expect(screen.getByTestId('pie-slice-0')).toHaveTextContent('100');
  });

  it('renders with large dataset', () => {
    const largeData = Array.from({ length: 10 }, (_, i) => ({
      name: `Category ${i + 1}`,
      value: (i + 1) * 100
    }));
    
    render(<PerformanceChart data={largeData} />);
    expect(screen.getByTestId('pie-chart')).toBeInTheDocument();
    expect(screen.getAllByTestId(/pie-slice-/).length).toBe(10);
  });

  it('handles zero values in data', () => {
    const dataWithZero = [
      { name: 'Active', value: 100 },
      { name: 'Inactive', value: 0 }
    ];
    
    render(<PerformanceChart data={dataWithZero} />);
    expect(screen.getByTestId('pie-chart')).toBeInTheDocument();
  });
});
