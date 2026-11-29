import PropTypes from 'prop-types';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from '../../utils/recharts';

/**
 * Recharts Components (Direct Import)
 * 
 * Note: Lazy loading disabled temporarily to fix circular dependency issue
 * This will be re-enabled once the recharts bundling issue is resolved
 */

/**
 * LazyLineChart Component
 * 
 * @param {Object} props - Component props
 * @param {Array} props.data - Chart data array
 * @param {string} props.dataKey - Key for data values
 * @param {string} props.stroke - Line color
 */
export const LazyLineChart = ({ data, dataKey, stroke = '#8884d8', ...rest }) => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data} {...rest}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey={dataKey} stroke={stroke} strokeWidth={2} />
      </LineChart>
    </ResponsiveContainer>
  );
};

LazyLineChart.propTypes = {
  data: PropTypes.array.isRequired,
  dataKey: PropTypes.string.isRequired,
  stroke: PropTypes.string
};

/**
 * LazyBarChart Component
 * 
 * @param {Object} props - Component props
 * @param {Array} props.data - Chart data array
 * @param {string} props.dataKey - Key for data values
 * @param {string} props.fill - Bar color
 */
export const LazyBarChart = ({ data, dataKey, fill = '#8884d8', ...rest }) => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} {...rest}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Bar dataKey={dataKey} fill={fill} />
      </BarChart>
    </ResponsiveContainer>
  );
};

LazyBarChart.propTypes = {
  data: PropTypes.array.isRequired,
  dataKey: PropTypes.string.isRequired,
  fill: PropTypes.string
};

/**
 * LazyPieChart Component
 * 
 * @param {Object} props - Component props
 * @param {Array} props.data - Chart data array
 * @param {string} props.dataKey - Key for data values
 * @param {string} props.nameKey - Key for data names
 * @param {Array} props.colors - Array of colors for pie slices
 */
export const LazyPieChart = ({ 
  data, 
  dataKey, 
  nameKey = 'name', 
  colors = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'], 
  ...rest 
}) => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart {...rest}>
        <Pie
          data={data}
          dataKey={dataKey}
          nameKey={nameKey}
          cx="50%"
          cy="50%"
          outerRadius={80}
          label
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
};

LazyPieChart.propTypes = {
  data: PropTypes.array.isRequired,
  dataKey: PropTypes.string.isRequired,
  nameKey: PropTypes.string,
  colors: PropTypes.array
};
