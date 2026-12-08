import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Route guard component that redirects unauthenticated users to '/'
 * and optionally enforces a specific user role (redirecting mismatches to '/my-appointments').
 */
function ProtectedRoute({ children, role }) {
  const { token, role: userRole } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (role && userRole !== role) {
    return <Navigate to="/my-appointments" replace />;
  }

  return children;
}

export default ProtectedRoute;
