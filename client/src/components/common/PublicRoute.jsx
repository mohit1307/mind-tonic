import { Navigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { PageLoader } from './Loader';

export default function PublicRoute({ children }) {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return <PageLoader />;
  }

  if (isAuthenticated) {
    return <Navigate to={user?.role === 'admin' ? '/admin' : '/app/dashboard'} replace />;
  }

  return children;
}
