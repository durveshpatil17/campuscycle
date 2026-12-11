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
    const intendedUrl = `${location.pathname}${location.search}${location.hash}`;
    return <Navigate to="/register" replace state={{ from: intendedUrl }} />;
  }

  return <>{children}</>;
};
