import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { getRoleHomePath } from "../lib/authRouting";

interface AuthGuardProps {
  children: ReactNode;
  role: "admin" | "rider";
}

export default function AuthGuard({ children, role }: AuthGuardProps) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  // Wait for the persisted Supabase session to be checked.
  if (isLoading) return null;

  if (user && user.role === role) {
    return <>{children}</>;
  }

  if (user) {
    return <Navigate to={getRoleHomePath(user.role)} replace />;
  }

  return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
}
