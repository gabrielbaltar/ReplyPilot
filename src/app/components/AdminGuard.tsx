import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../lib/auth-context";
import { Sparkles } from "lucide-react";
import { env } from "../lib/env";

export function AdminGuard() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-background gap-4">
        <div className="w-10 h-10 rounded-xl bg-foreground flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-background" />
        </div>
        <div className="w-6 h-6 border-2 border-foreground/20 border-t-foreground rounded-full animate-spin" />
        <p className="text-muted-foreground" style={{ fontSize: "0.8125rem" }}>Carregando...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (user.role !== "superadmin" || user.email.toLowerCase() !== env.superadminEmail.toLowerCase()) {
    return <Navigate to="/app" replace />;
  }

  return <Outlet />;
}
