import { Navigate } from 'react-router-dom';
import { getDashboardPathByRole, useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ allowedRoles, children }) => {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="portal-loading-screen" role="status" aria-live="polite">
        <div className="portal-spinner" />
        <p>Verifying Takshashila University session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDashboardPathByRole(user.role)} replace />;
  }

  return children;
};

export default ProtectedRoute;
