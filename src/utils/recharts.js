// Optimized Recharts imports to prevent circular dependencies
// Import each component individually to avoid circular references
// Using named exports as Recharts ES6 modules often don't have default exports

// Chart containers
export { LineChart } from 'recharts/es6/chart/LineChart'
export { BarChart } from 'recharts/es6/chart/BarChart'
export { PieChart } from 'recharts/es6/chart/PieChart'
export { AreaChart } from 'recharts/es6/chart/AreaChart'
export { ComposedChart } from 'recharts/es6/chart/ComposedChart'

// Cartesian components
export { Line } from 'recharts/es6/cartesian/Line'
export { Bar } from 'recharts/es6/cartesian/Bar'
export { Area } from 'recharts/es6/cartesian/Area'
export { XAxis } from 'recharts/es6/cartesian/XAxis'
export { YAxis } from 'recharts/es6/cartesian/YAxis'
export { CartesianGrid } from 'recharts/es6/cartesian/CartesianGrid'

// Polar components
export { Pie } from 'recharts/es6/polar/Pie'

// Component components
export { Tooltip } from 'recharts/es6/component/Tooltip'
export { Legend } from 'recharts/es6/component/Legend'
export { ResponsiveContainer } from 'recharts/es6/component/ResponsiveContainer'

// Utils
export { Cell } from 'recharts/es6/component/Cell'
