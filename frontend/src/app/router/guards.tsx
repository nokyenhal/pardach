import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { ReactNode } from 'react';

interface ProtectedRouteProps {
  children?: ReactNode;
  roles?: string[];
  permissions?: string[];
}

export const ProtectedRoute = ({ children, roles, permissions }: ProtectedRouteProps) => {
  const { isAuthenticated, isLoading, hasRole, hasAnyPermission } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <div>Loading...</div>; // You can replace this with a proper loading component
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" state={{ from: location }} replace />;
  }

  // Check role-based access
  if (roles && roles.length > 0) {
    const hasAccess = roles.some(role => hasRole(role));
    if (!hasAccess) {
      return <Navigate to="/dashboard" replace />;
    }
  }

  // Check permission-based access
  if (permissions && permissions.length > 0) {
    if (!hasAnyPermission(permissions)) {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return <>{children ? children : <Outlet />}</>;
};

export const PublicRoute = ({ children }: ProtectedRouteProps) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children ? children : <Outlet />}</>;
};
