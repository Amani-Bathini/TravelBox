import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, requireRole }) {
  const { currentUser } = useAuth();
  const location = useLocation();

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (requireRole && currentUser.role !== requireRole) {
    // Prevent customers from accessing admin pages and admins from accessing customer-only account pages
    return <Navigate to={currentUser.role === 'admin' ? '/admin' : '/'} replace />;
  }

  return children;
}
