import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

interface AuthGuardProps {
  children: ReactNode;
  role: "admin" | "rider";
}

export default function AuthGuard({ children, role }: AuthGuardProps) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  // Show nothing while auth state is loading from localStorage
  if (isLoading) return null;

  if (user && user.role === role) {
    return <>{children}</>;
  }

  // Redirect to login with the current path as the redirect target
  return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
}
