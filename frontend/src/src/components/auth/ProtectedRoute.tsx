import React, { ReactNode } from 'react';
import { Box, Typography, Button, Alert } from '@mui/material';
import { useAuth } from '../../contexts/AuthContext';
import { Link as RouterLink } from 'react-router-dom';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: string;
  requiredPermission?: string;
  requiredRoles?: string[];
  requiredPermissions?: string[];
  fallback?: ReactNode;
  redirectTo?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRole,
  requiredPermission,
  requiredRoles,
  requiredPermissions,
  fallback,
  redirectTo = '/login',
}) => {
  const {
    isAuthenticated,
    isLoading,
    hasRole,
    hasPermission,
    hasAnyRole,
    hasAnyPermission,
  } = useAuth();

  // Show loading while checking authentication
  if (isLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '200px',
        }}
      >
        <Typography>در حال بارگذاری...</Typography>
      </Box>
    );
  }

  // Check if user is authenticated
  if (!isAuthenticated) {
    if (fallback) {
      return <>{fallback}</>;
    }

    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Alert severity="warning" sx={{ mb: 2 }}>
          برای دسترسی به این صفحه باید وارد شوید
        </Alert>
        <Button
          component={RouterLink}
          to={redirectTo}
          variant="contained"
        >
          ورود به سیستم
        </Button>
      </Box>
    );
  }

  // Check role requirements
  if (requiredRole && !hasRole(requiredRole)) {
    if (fallback) {
      return <>{fallback}</>;
    }

    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          شما دسترسی لازم برای این صفحه را ندارید
        </Alert>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          نقش مورد نیاز: {requiredRole}
        </Typography>
        <Button
          component={RouterLink}
          to="/"
          variant="contained"
        >
          بازگشت به صفحه اصلی
        </Button>
      </Box>
    );
  }

  // Check multiple roles
  if (requiredRoles && requiredRoles.length > 0 && !hasAnyRole(requiredRoles)) {
    if (fallback) {
      return <>{fallback}</>;
    }

    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          شما دسترسی لازم برای این صفحه را ندارید
        </Alert>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          نقش‌های مورد نیاز: {requiredRoles.join(' یا ')}
        </Typography>
        <Button
          component={RouterLink}
          to="/"
          variant="contained"
        >
          بازگشت به صفحه اصلی
        </Button>
      </Box>
    );
  }

  // Check permission requirements
  if (requiredPermission && !hasPermission(requiredPermission)) {
    if (fallback) {
      return <>{fallback}</>;
    }

    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          شما مجوز لازم برای این صفحه را ندارید
        </Alert>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          مجوز مورد نیاز: {requiredPermission}
        </Typography>
        <Button
          component={RouterLink}
          to="/"
          variant="contained"
        >
          بازگشت به صفحه اصلی
        </Button>
      </Box>
    );
  }

  // Check multiple permissions
  if (requiredPermissions && requiredPermissions.length > 0 && !hasAnyPermission(requiredPermissions)) {
    if (fallback) {
      return <>{fallback}</>;
    }

    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          شما مجوز لازم برای این صفحه را ندارید
        </Alert>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          مجوزهای مورد نیاز: {requiredPermissions.join(' یا ')}
        </Typography>
        <Button
          component={RouterLink}
          to="/"
          variant="contained"
        >
          بازگشت به صفحه اصلی
        </Button>
      </Box>
    );
  }

  // All checks passed, render children
  return <>{children}</>;
};

// HOC for protected routes
export const withAuth = <P extends object>(
  Component: React.ComponentType<P>,
  options?: Omit<ProtectedRouteProps, 'children'>
) => {
  return (props: P) => (
    <ProtectedRoute {...options}>
      <Component {...props} />
    </ProtectedRoute>
  );
};

// Hook for checking permissions in components
export const usePermission = () => {
  const { hasPermission, hasRole, hasAnyRole, hasAnyPermission } = useAuth();

  return {
    hasPermission,
    hasRole,
    hasAnyRole,
    hasAnyPermission,
  };
};
