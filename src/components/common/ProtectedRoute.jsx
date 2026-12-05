import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import LoadingSpinner from './LoadingSpinner';

/**
 * Requires an authenticated SBMS session. The destination is preserved so the
 * user lands back where they intended after signing in.
 */
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading, initialized } = useSelector((state) => state.auth);
  const location = useLocation();

  if (loading || !initialized) return <LoadingSpinner fullScreen />;
  if (!isAuthenticated) {
    return <Navigate to="/auth/login" replace state={{ from: location.pathname }} />;
  }
  return children;
};

export default ProtectedRoute;
