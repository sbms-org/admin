import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import LoadingSpinner from './LoadingSpinner';

const RoleRoute = ({ roles = [], children }) => {
  const { isAuthenticated, loading, user } = useSelector(state => state.auth);

  if (loading) return <LoadingSpinner fullScreen />;

  if (!isAuthenticated) return <Navigate to="/auth/login" replace />;

  if (user?.role !== 'admin') return <Navigate to="/" replace />;

  if (!roles || roles.length === 0) return children;

  if (roles.includes('admin')) return children;

  return <Navigate to="/" replace />;
};

export default RoleRoute;
