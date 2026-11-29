import { createBrowserRouter, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import ProtectedRoute from './components/common/ProtectedRoute';
import RoleRoute from './components/common/RoleRoute';
import LoadingSpinner from './components/common/LoadingSpinner';

// Layouts - Eagerly loaded as they're needed immediately
import MainLayout from './components/layouts/MainLayout';
import AuthLayout from './components/layouts/AuthLayout';

/**
 * Lazy-loaded Page Components
 * 
 * All pages are lazy-loaded using React.lazy() for optimal code splitting.
 * This reduces the initial bundle size and improves application load time.
 * Each page is loaded on-demand when the user navigates to that route.
 */

// Auth Pages
const Login = lazy(() => import('./pages/Auth/Login'));
const ForgotPassword = lazy(() => import('./pages/Auth/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/Auth/ResetPassword'));

// Dashboard Pages
const Dashboard = lazy(() => import('./pages/Dashboard/Dashboard'));
const Users = lazy(() => import('./pages/Users/Users'));
const Categories = lazy(() => import('./pages/Categories/Categories'));
const Products = lazy(() => import('./pages/Products/Products'));
const Orders = lazy(() => import('./pages/Orders/Orders'));
const Payments = lazy(() => import('./pages/Payments/Payments'));
const CMS = lazy(() => import('./pages/CMS/CMS'));
const Reports = lazy(() => import('./pages/Reports/Reports'));
const ProductAnalytics = lazy(() => import('./pages/Products/ProductAnalytics'));
const Settings = lazy(() => import('./pages/Settings/Settings'));

// Featured Products & Subscriptions Pages
const AdminFeaturedProducts = lazy(() => import('./pages/Dashboard/AdminFeaturedProducts'));
const AdminPharmacySubscriptions = lazy(() => import('./pages/Dashboard/AdminPharmacySubscriptions'));

// Promotions
const Promotions = lazy(() => import('./pages/Promotions/Promotions'));

// CMS Components
const Banners = lazy(() => import('./components/cms/Banners'));
const StaticPages = lazy(() => import('./components/cms/StaticPages'));

// Notifications
const Notifications = lazy(() => import('./pages/Notifications/Notifications'));

// Error Pages
const NotFound = lazy(() => import('./pages/NotFound/NotFound'));

/**
 * Suspense Wrapper Component
 * 
 * Wraps lazy-loaded components with React Suspense to handle loading states.
 * Shows a full-screen loading spinner while the component is being loaded.
 * 
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - The lazy-loaded component to wrap
 */
const SuspenseWrapper = ({ children }) => (
  <Suspense fallback={<LoadingSpinner fullScreen message="Loading..." />}>
    {children}
  </Suspense>
);

/**
 * Application Router Configuration
 * 
 * Uses React Router v6 with createBrowserRouter for optimal performance.
 * All page components are lazy-loaded for code splitting and better performance.
 * 
 * Route Structure:
 * - Protected routes (/) - Requires authentication, uses MainLayout
 *   - Dashboard, Users, Categories, Products, Orders, Payments, CMS, Reports, Settings
 * - Auth routes (/auth) - Public routes, uses AuthLayout
 *   - Login, Forgot Password, Reset Password
 * - Catch-all route (*) - Shows 404 Not Found page
 * 
 * Benefits of Lazy Loading:
 * - Reduced initial bundle size
 * - Faster initial page load
 * - Components loaded on-demand
 * - Better performance for users
 */
export const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      { 
        index: true, 
        element: <SuspenseWrapper><Dashboard /></SuspenseWrapper> 
      },
      { 
        path: 'users', 
        element: <SuspenseWrapper><Users /></SuspenseWrapper> 
      },
      { 
        path: 'categories', 
        element: <SuspenseWrapper><Categories /></SuspenseWrapper> 
      },
      { 
        path: 'products', 
        element: <SuspenseWrapper><Products /></SuspenseWrapper> 
      },
      { 
        path: 'products/:id/analytics', 
        element: <SuspenseWrapper><ProductAnalytics /></SuspenseWrapper> 
      },
      { 
        path: 'orders', 
        element: <SuspenseWrapper><Orders /></SuspenseWrapper> 
      },
      { 
        path: 'payments', 
        element: <SuspenseWrapper><Payments /></SuspenseWrapper> 
      },
      { 
        path: 'cms', 
        element: <SuspenseWrapper><CMS /></SuspenseWrapper>,
        children: [
          { index: true, element: <Navigate to="banners" replace /> },
          { path: 'banners', element: <Banners /> },
          { path: 'pages', element: <StaticPages /> }
        ]
      },
      { 
        path: 'reports', 
        element: <SuspenseWrapper><Reports /></SuspenseWrapper> 
      },
      { 
        path: 'settings', 
        element: <SuspenseWrapper><Settings /></SuspenseWrapper> 
      },
      {
        path: 'featured-products',
        element: <SuspenseWrapper><AdminFeaturedProducts /></SuspenseWrapper>
      },
      {
        path: 'subscriptions',
        element: <SuspenseWrapper><AdminPharmacySubscriptions /></SuspenseWrapper>
      },
      {
        path: 'promotions',
        element: <SuspenseWrapper><Promotions /></SuspenseWrapper>
      },
      {
        path: 'notifications',
        element: <SuspenseWrapper><Notifications /></SuspenseWrapper>
      }
    ]
  },
  {
    path: '/auth',
    element: <AuthLayout />,
    children: [
      { 
        index: true, 
        element: <Navigate to="/auth/login" replace /> 
      },
      { 
        path: 'login', 
        element: <SuspenseWrapper><Login /></SuspenseWrapper> 
      },
      { 
        path: 'forgot-password', 
        element: <SuspenseWrapper><ForgotPassword /></SuspenseWrapper> 
      },
      { 
        path: 'reset-password', 
        element: <SuspenseWrapper><ResetPassword /></SuspenseWrapper> 
      }
    ]
  },
  {
    path: '*',
    element: <SuspenseWrapper><NotFound /></SuspenseWrapper>
  }
]);
