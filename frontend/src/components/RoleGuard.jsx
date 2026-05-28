import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export const RoleGuard = ({ allowedRoles, children }) => {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect based on role if they try to access something unauthorized
    if (user.role === 'SOLDIER') return <Navigate to="/dashboard/soldier" replace />;
    if (user.role === 'COMMANDER') return <Navigate to="/dashboard/commander" replace />;
    if (user.role === 'ADMIN') return <Navigate to="/dashboard/admin" replace />;
    return <Navigate to="/" replace />;
  }

  return children;
};
