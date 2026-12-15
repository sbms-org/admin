import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/common/ProtectedRoute';
import RoleRoute from './components/common/RoleRoute';
import LoadingSpinner from './components/common/LoadingSpinner';
import MainLayout from './components/layouts/MainLayout';
import AuthLayout from './components/layouts/AuthLayout';
import { PERMISSIONS } from './utils/constants';

const Login = lazy(() => import('./pages/auth/Login'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword'));

const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const Verifications = lazy(() => import('./pages/admin/Verifications'));
const Issues = lazy(() => import('./pages/admin/Issues'));
const IssueDetail = lazy(() => import('./pages/admin/IssueDetail'));
const Messages = lazy(() => import('./pages/admin/Messages'));
const Trust = lazy(() => import('./pages/admin/Trust'));
const Reports = lazy(() => import('./pages/admin/Reports'));
const ActivityLog = lazy(() => import('./pages/admin/ActivityLog'));
const Users = lazy(() => import('./pages/admin/Users'));
const Categories = lazy(() => import('./pages/admin/Categories'));
const MeetingPlaces = lazy(() => import('./pages/admin/MeetingPlaces'));
const PlatformSettings = lazy(() => import('./pages/admin/PlatformSettings'));
const FeatureFlags = lazy(() => import('./pages/admin/FeatureFlags'));
const NotificationTemplates = lazy(() => import('./pages/admin/NotificationTemplates'));
const Localization = lazy(() => import('./pages/admin/Localization'));
const Settings = lazy(() => import('./pages/admin/Settings'));
const Notifications = lazy(() => import('./pages/admin/Notifications'));
const Forbidden = lazy(() => import('./pages/admin/Forbidden'));
const NotFound = lazy(() => import('./pages/admin/NotFound'));

const wrap = (element) => (
  <Suspense fallback={<LoadingSpinner fullScreen message="Loading…" />}>{element}</Suspense>
);

const consoleRoute = (element, permission) => (
  <RoleRoute roles={['support_agent', 'administrator']} permission={permission}>
    {wrap(element)}
  </RoleRoute>
);

const adminRoute = (element, permission) => (
  <RoleRoute roles={['administrator']} permission={permission}>
    {wrap(element)}
  </RoleRoute>
);

export const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: consoleRoute(<Dashboard />, PERMISSIONS.VIEW_PLATFORM_REPORTS) },
      { path: 'verifications', element: consoleRoute(<Verifications />, PERMISSIONS.VERIFY_PROVIDERS) },
      { path: 'issues', element: consoleRoute(<Issues />, PERMISSIONS.HANDLE_ISSUES_REPORTS) },
      { path: 'issues/:id', element: consoleRoute(<IssueDetail />, PERMISSIONS.HANDLE_ISSUES_REPORTS) },
      { path: 'messages', element: consoleRoute(<Messages />, PERMISSIONS.HANDLE_ISSUES_REPORTS) },
      { path: 'trust', element: consoleRoute(<Trust />, PERMISSIONS.HANDLE_ISSUES_REPORTS) },
      { path: 'reports', element: consoleRoute(<Reports />, PERMISSIONS.VIEW_PLATFORM_REPORTS) },
      { path: 'activity', element: consoleRoute(<ActivityLog />, PERMISSIONS.VIEW_ACTIVITY_LOG) },

      { path: 'users', element: consoleRoute(<Users />, PERMISSIONS.MANAGE_USERS) },
      { path: 'categories', element: adminRoute(<Categories />, PERMISSIONS.CONFIGURE_PLATFORM) },
      { path: 'places', element: adminRoute(<MeetingPlaces />, PERMISSIONS.CONFIGURE_PLATFORM) },
      { path: 'platform-settings', element: adminRoute(<PlatformSettings />, PERMISSIONS.CONFIGURE_PLATFORM) },
      { path: 'flags', element: adminRoute(<FeatureFlags />, PERMISSIONS.CONFIGURE_PLATFORM) },
      { path: 'templates', element: adminRoute(<NotificationTemplates />, PERMISSIONS.CONFIGURE_PLATFORM) },
      { path: 'localization', element: adminRoute(<Localization />, PERMISSIONS.CONFIGURE_PLATFORM) },

      { path: 'settings', element: wrap(<Settings />) },
      { path: 'notifications', element: consoleRoute(<Notifications />) },
      { path: 'forbidden', element: wrap(<Forbidden />) },
      { path: '*', element: wrap(<NotFound />) },
    ],
  },
  {
    path: '/auth',
    element: <AuthLayout />,
    children: [
      { index: true, element: <Navigate to="/auth/login" replace /> },
      { path: 'login', element: wrap(<Login />) },
      { path: 'forgot-password', element: wrap(<ForgotPassword />) },
      { path: 'reset-password', element: wrap(<ResetPassword />) },
      { path: '*', element: <Navigate to="/auth/login" replace /> },
    ],
  },
]);

export default router;
