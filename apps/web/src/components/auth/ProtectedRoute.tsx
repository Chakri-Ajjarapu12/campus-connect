import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { UserRole } from '@campusconnect/shared';
import { useAuth } from '../../context/AuthContext';
import { Spinner } from '../ui';

export interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
  children?: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles, children }) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div
        data-testid="auth-loading"
        className="min-h-screen flex flex-col items-center justify-center bg-surface-off p-4"
      >
        <Spinner size="lg" color="primary" />
        <p className="mt-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Verifying security credentials...
        </p>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    // Preserve attempted URL so login page can redirect back after authentication
    return (
      <Navigate
        to={`/login?redirect=${encodeURIComponent(location.pathname)}`}
        state={{ from: location }}
        replace
      />
    );
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const hasRole = allowedRoles.some(
      (role) => user.roles.includes(role) || user.activeRole === role,
    );
    if (!hasRole) {
      // Forbidden: redirect to general dashboard
      return <Navigate to="/dashboard" replace />;
    }
  }

  return children ? <>{children}</> : <Outlet />;
};
