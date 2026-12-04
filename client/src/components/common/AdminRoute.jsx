import { Navigate, useLocation } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import Loader from './Loader';

/**
 * Strict Admin Route Guard:
 * - Unauthenticated visitors redirect to /login.
 * - Authenticated non-admin users (students) redirect to /app/dashboard with an unauthorized notice.
 */
export default function AdminRoute({ children }) {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <Loader fullScreen text="Verifying administrator authorization..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (user?.role !== 'admin') {
    return (
      <Navigate
        to="/app/dashboard"
        state={{
          unauthorizedMessage:
            'Unauthorized access: The Admin Console is restricted strictly to administrators.',
        }}
        replace
      />
    );
  }

  return children;
}
