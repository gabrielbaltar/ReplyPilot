import { useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router";
import {
  LayoutDashboard, Building2, Users, ToggleLeft, Cpu, CreditCard,
  Settings, ChevronLeft, Menu, Shield, Sun, Moon, Monitor, ScrollText, LogOut
} from "lucide-react";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { useTheme } from "../../lib/theme-context";
import { useAuth } from "../../lib/auth-context";

const adminNavItems = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/admin" },
  { label: "Organizacoes", icon: Building2, path: "/admin/organizations" },
  { label: "Feature Flags", icon: ToggleLeft, path: "/admin/features", badge: "16" },
  { label: "Provedores IA", icon: Cpu, path: "/admin/ai-providers" },
  { label: "Planos & Stripe", icon: CreditCard, path: "/admin/billing" },
  { label: "Logs do Sistema", icon: ScrollText, path: "/admin/logs" },
  { label: "Configuracoes", icon: Settings, path: "/admin/settings" },
];

export function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, setTheme } = useTheme();
  const { user, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Admin Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-sidebar-border flex flex-col transition-transform duration-200 ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="p-4 border-b border-sidebar-border">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-sidebar-foreground block" style={{ fontSize: "1rem", fontWeight: 600 }}>ReplyPilot</span>
              <span className="text-red-500" style={{ fontSize: "0.625rem", fontWeight: 600, letterSpacing: "0.05em" }}>ADMIN PORTAL</span>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {adminNavItems.map((item) => {
            const isActive = location.pathname === item.path || (item.path !== "/admin" && location.pathname.startsWith(item.path));
            return (
              <button
                key={item.path}
                onClick={() => { navigate(item.path); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-left ${
                  isActive ? "bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400" : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                }`}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                <span className="flex-1" style={{ fontSize: "0.875rem" }}>{item.label}</span>
                {item.badge && (
                  <Badge variant="secondary" className="text-[10px] px-1.5">{item.badge}</Badge>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-sidebar-border space-y-3">
          {/* Theme toggle */}
          <div className="flex items-center justify-between px-2">
            <span className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>Tema</span>
            <div className="flex bg-muted rounded-lg p-0.5">
              {([
                { value: "light" as const, icon: Sun },
                { value: "dark" as const, icon: Moon },
                { value: "system" as const, icon: Monitor },
              ]).map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setTheme(opt.value)}
                  className={`p-1.5 rounded-md transition-colors ${
                    theme === opt.value ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <opt.icon className="w-3.5 h-3.5" />
                </button>
              ))}
            </div>
          </div>

          {/* Back to user app */}
          <Button variant="outline" size="sm" className="w-full gap-1.5" onClick={() => navigate("/app")}>
            <ChevronLeft className="w-3.5 h-3.5" /> Voltar ao app
          </Button>

          {/* Logout */}
          <Button variant="outline" size="sm" className="w-full gap-1.5" onClick={handleSignOut}>
            <LogOut className="w-3.5 h-3.5" /> Logout
          </Button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-border bg-background flex items-center px-4 gap-3 shrink-0">
          <button className="lg:hidden" onClick={() => setSidebarOpen(true)}>
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <Badge variant="destructive" className="text-[10px]">ADMIN</Badge>
            <span style={{ fontSize: "0.875rem", fontWeight: 500 }} className="text-foreground">Painel do Proprietario</span>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center">
              <span className="text-white" style={{ fontSize: "0.75rem", fontWeight: 600 }}>SU</span>
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
