import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    include: [
      'react', 
      'react-dom', 
      'react-router-dom',
      '@mui/material',
      '@mui/icons-material',
      '@emotion/react',
      '@emotion/styled',
      'recharts',
      'recharts/es6/chart/LineChart',
      'recharts/es6/chart/BarChart',
      'recharts/es6/chart/PieChart',
      'recharts/es6/chart/AreaChart',
      'recharts/es6/cartesian/Line',
      'recharts/es6/cartesian/Bar',
      'recharts/es6/polar/Pie',
      'recharts/es6/cartesian/Area',
      'recharts/es6/cartesian/XAxis',
      'recharts/es6/cartesian/YAxis',
      'recharts/es6/cartesian/CartesianGrid',
      'recharts/es6/component/Tooltip',
      'recharts/es6/component/Legend',
      'recharts/es6/component/ResponsiveContainer',
      'axios',
      'react-hook-form',
      'yup'
    ],
    exclude: [],
    esbuildOptions: {
      target: 'es2020',
      define: {
        global: 'globalThis'
      }
    }
  },
  build: {
    target: 'es2020',
    commonjsOptions: {
      include: [/node_modules/],
      transformMixedEsModules: true
    },
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-mui': ['@mui/material', '@mui/icons-material', '@emotion/react', '@emotion/styled'],
          'vendor-recharts': ['recharts'] // Dedicated chunk for Recharts
        }
      }
    }
  },
  resolve: {
    alias: {
      '@': '/src'
    }
  },
  server: {
    watch: {
      usePolling: true,
      interval: 1000
    },
    hmr: true
  }
})
