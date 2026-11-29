import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { LazyLineChart, LazyBarChart, LazyPieChart } from './LazyCharts';

// Mock recharts
vi.mock('recharts', () => ({
  LineChart: ({ children, data }) => (
    <div data-testid="line-chart" data-items={data.length}>
      {children}
    </div>
  ),
  Line: ({ dataKey, stroke }) => (
    <div data-testid="line" data-key={dataKey} data-stroke={stroke} />
  ),
  BarChart: ({ children, data }) => (
    <div data-testid="bar-chart" data-items={data.length}>
      {children}
    </div>
  ),
  Bar: ({ dataKey, fill }) => (
    <div data-testid="bar" data-key={dataKey} data-fill={fill} />
  ),
  PieChart: ({ children, data }) => (
    <div data-testid="pie-chart" data-items={data?.length || 0}>
      {children}
    </div>
  ),
  Pie: ({ data, dataKey, nameKey, children }) => (
    <div data-testid="pie" data-key={dataKey} data-name-key={nameKey}>
      {children}
    </div>
  ),
  Cell: ({ fill }) => <div data-testid="cell" data-fill={fill} />,
  XAxis: ({ dataKey }) => <div data-testid="x-axis" data-key={dataKey} />,
  YAxis: () => <div data-testid="y-axis" />,
  CartesianGrid: () => <div data-testid="grid" />,
  Tooltip: () => <div data-testid="tooltip" />,
  Legend: () => <div data-testid="legend" />,
  ResponsiveContainer: ({ children }) => (
    <div data-testid="responsive-container">{children}</div>
  )
}));

describe('LazyLineChart', () => {
  const mockData = [
    { name: 'Jan', value: 100 },
    { name: 'Feb', value: 200 },
    { name: 'Mar', value: 150 }
  ];

  it('renders loading skeleton initially', () => {
    render(<LazyLineChart data={mockData} dataKey="value" />);
    
    // Should show skeleton while loading
    const skeletons = document.querySelectorAll('.MuiSkeleton-root');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders line chart after loading', async () => {
    render(<LazyLineChart data={mockData} dataKey="value" stroke="#0B4F6C" />);

    // Wait for lazy component to load
    await waitFor(() => {
      expect(screen.getByTestId('line-chart')).toBeInTheDocument();
    });

    // Verify chart is rendered with correct data
    const chart = screen.getByTestId('line-chart');
    expect(chart).toHaveAttribute('data-items', '3');

    // Verify line is rendered with correct props
    const line = screen.getByTestId('line');
    expect(line).toHaveAttribute('data-key', 'value');
    expect(line).toHaveAttribute('data-stroke', '#0B4F6C');
  });

  it('uses default stroke color when not provided', async () => {
    render(<LazyLineChart data={mockData} dataKey="value" />);

    await waitFor(() => {
      expect(screen.getByTestId('line-chart')).toBeInTheDocument();
    });

    const line = screen.getByTestId('line');
    expect(line).toHaveAttribute('data-stroke', '#8884d8');
  });
});

describe('LazyBarChart', () => {
  const mockData = [
    { name: 'Product A', sales: 100 },
    { name: 'Product B', sales: 200 },
    { name: 'Product C', sales: 150 }
  ];

  it('renders loading skeleton initially', () => {
    render(<LazyBarChart data={mockData} dataKey="sales" />);
    
    const skeletons = document.querySelectorAll('.MuiSkeleton-root');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders bar chart after loading', async () => {
    render(<LazyBarChart data={mockData} dataKey="sales" fill="#FF7F3F" />);

    await waitFor(() => {
      expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
    });

    const chart = screen.getByTestId('bar-chart');
    expect(chart).toHaveAttribute('data-items', '3');

    const bar = screen.getByTestId('bar');
    expect(bar).toHaveAttribute('data-key', 'sales');
    expect(bar).toHaveAttribute('data-fill', '#FF7F3F');
  });

  it('uses default fill color when not provided', async () => {
    render(<LazyBarChart data={mockData} dataKey="sales" />);

    await waitFor(() => {
      expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
    });

    const bar = screen.getByTestId('bar');
    expect(bar).toHaveAttribute('data-fill', '#8884d8');
  });
});

describe('LazyPieChart', () => {
  const mockData = [
    { name: 'Category A', value: 100 },
    { name: 'Category B', value: 200 },
    { name: 'Category C', value: 150 }
  ];

  it('renders loading skeleton initially', () => {
    render(<LazyPieChart data={mockData} dataKey="value" />);
    
    const skeletons = document.querySelectorAll('.MuiSkeleton-root');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders pie chart after loading', async () => {
    render(<LazyPieChart data={mockData} dataKey="value" nameKey="name" />);

    await waitFor(() => {
      expect(screen.getByTestId('pie-chart')).toBeInTheDocument();
    });

    const pie = screen.getByTestId('pie');
    expect(pie).toHaveAttribute('data-key', 'value');
    expect(pie).toHaveAttribute('data-name-key', 'name');
  });

  it('uses default nameKey when not provided', async () => {
    render(<LazyPieChart data={mockData} dataKey="value" />);

    await waitFor(() => {
      expect(screen.getByTestId('pie-chart')).toBeInTheDocument();
    });

    const pie = screen.getByTestId('pie');
    expect(pie).toHaveAttribute('data-name-key', 'name');
  });

  it('renders cells with custom colors', async () => {
    const customColors = ['#FF0000', '#00FF00', '#0000FF'];
    
    render(
      <LazyPieChart 
        data={mockData} 
        dataKey="value" 
        colors={customColors}
      />
    );

    await waitFor(() => {
      expect(screen.getByTestId('pie-chart')).toBeInTheDocument();
    });

    // Verify cells are rendered
    const cells = screen.getAllByTestId('cell');
    expect(cells).toHaveLength(3);
  });
});
