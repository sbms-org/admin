import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import LoadingSpinner from './LoadingSpinner';

/**
 * Route-level role and permission guard.
 *
 * `roles` checks the roles assigned to the account (any match).
 * `permission` checks the active role's permission set.
 */
const RoleRoute = ({ roles = [], permission, children }) => {
  const { isAuthenticated, loading, initialized, roles: userRoles, permissions } =
    useSelector((state) => state.auth);

  if (loading || !initialized) return <LoadingSpinner fullScreen />;
  if (!isAuthenticated) return <Navigate to="/auth/login" replace />;

  const roleAllowed = !roles.length || roles.some((role) => userRoles.includes(role));
  const permissionAllowed = !permission || permissions.includes(permission);

  if (!roleAllowed || !permissionAllowed) {
    return <Navigate to="/forbidden" replace />;
  }

  return children;
};

export default RoleRoute;
