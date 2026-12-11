import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useCampusStore } from '../store/useCampusStore';

interface RouteGuardProps {
  children: React.ReactNode;
}

export const RouteGuard: React.FC<RouteGuardProps> = ({ children }) => {
  const student = useCampusStore((s) => s.student);
  const location = useLocation();

  if (!student) {
    return <Navigate to="/register" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
};
