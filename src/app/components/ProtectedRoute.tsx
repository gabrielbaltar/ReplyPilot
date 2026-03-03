import { Navigate, useLocation } from "react-router";
import { useAuth } from "../lib/auth-context";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireRole?: "admin" | "superadmin";
}

export function ProtectedRoute({ children, requireRole }: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground" style={{ fontSize: "0.875rem" }}>Carregando...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (requireRole === "superadmin" && user.role !== "superadmin") {
    return <Navigate to="/app" replace />;
  }

  if (requireRole === "admin" && user.role !== "admin" && user.role !== "superadmin") {
    return <Navigate to="/app" replace />;
  }

  return <>{children}</>;
}
