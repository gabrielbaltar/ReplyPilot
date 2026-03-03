import { useState, useEffect } from "react";
import { Outlet, useNavigate, useLocation } from "react-router";
import {
  LayoutDashboard, Inbox, Zap, Mic2, Link2, BarChart3, CreditCard, Settings, ScrollText,
  ChevronDown, RefreshCw, Menu, Sparkles, Bell, Sun, Moon, Monitor, Shield, LogOut
} from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { useTheme } from "../lib/theme-context";
import { useAuth } from "../lib/auth-context";
import { onboardingDb } from "../lib/database";

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/app" },
  { label: "Inbox (Reviews)", icon: Inbox, path: "/app/inbox", badge: 4 },
  { label: "Automacoes", icon: Zap, path: "/app/automations" },
  { label: "Brand Voice", icon: Mic2, path: "/app/brand-voice" },
  { label: "Canais", icon: Link2, path: "/app/channels" },
  { label: "Analytics", icon: BarChart3, path: "/app/analytics" },
  { label: "Cobranca", icon: CreditCard, path: "/app/billing" },
  { label: "Configuracoes", icon: Settings, path: "/app/settings" },
  { label: "Audit Logs", icon: ScrollText, path: "/app/audit-logs", beta: true },
];

export function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const { user, signOut } = useAuth();
  const isSuperadmin = user?.role === "superadmin";
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [selectedOrg] = useState("Clinica Saude Plena");
  const [selectedUnit, setSelectedUnit] = useState("Todas as unidades");

  // Redirect to onboarding if not completed
  useEffect(() => {
    let active = true;
    const checkOnboarding = async () => {
      const { data } = await onboardingDb.getState();
      if (!active) return;
      if (!data?.completed) {
        navigate("/onboarding", { replace: true });
      }
    };
    checkOnboarding();
    return () => {
      active = false;
    };
  }, [navigate]);

  const handleSync = () => {
    setSyncing(true);
    setTimeout(() => setSyncing(false), 2000);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/login", { replace: true });
  };

  const cycleTheme = () => {
    const next = theme === "light" ? "dark" : theme === "dark" ? "system" : "light";
    setTheme(next);
  };

  const themeIcon = theme === "dark" ? Moon : theme === "system" ? Monitor : Sun;
  const ThemeIcon = themeIcon;

  const userInitials = user?.name
    ? user.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
    : "PP";

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-sidebar-border flex flex-col transition-transform duration-200 ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="p-4 border-b border-sidebar-border">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-sidebar-foreground" style={{ fontSize: "1.125rem", fontWeight: 600 }}>ReplyPilot</span>
            <Badge variant="secondary" className="ml-auto text-[10px] px-1.5">Beta</Badge>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || (item.path !== "/" && location.pathname.startsWith(item.path));
            return (
              <button
                key={item.path}
                onClick={() => { navigate(item.path); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-left ${
                  isActive ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                }`}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                <span className="flex-1" style={{ fontSize: "0.875rem" }}>{item.label}</span>
                {item.badge && (
                  <span className="bg-destructive text-destructive-foreground rounded-full px-1.5 py-0.5" style={{ fontSize: "0.625rem", fontWeight: 600 }}>{item.badge}</span>
                )}
                {item.beta && (
                  <Badge variant="outline" className="text-[9px] px-1 py-0">beta</Badge>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-sidebar-border space-y-3">
          {/* Admin Portal Link */}
          {isSuperadmin && (
            <button
              onClick={() => navigate("/admin")}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-left text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
            >
              <Shield className="w-4 h-4 shrink-0" />
              <span className="flex-1" style={{ fontSize: "0.8125rem", fontWeight: 500 }}>Admin Portal</span>
              <Badge variant="destructive" className="text-[8px] px-1">SU</Badge>
            </button>
          )}

          {/* Dark Mode Toggle */}
          <div className="flex items-center justify-between px-2">
            <span className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>Tema</span>
            <div className="flex bg-muted rounded-lg p-0.5">
              {([
                { value: "light" as const, icon: Sun, label: "Claro" },
                { value: "dark" as const, icon: Moon, label: "Escuro" },
                { value: "system" as const, icon: Monitor, label: "Sistema" },
              ]).map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setTheme(opt.value)}
                  className={`p-1.5 rounded-md transition-colors ${
                    theme === opt.value
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  title={opt.label}
                >
                  <opt.icon className="w-3.5 h-3.5" />
                </button>
              ))}
            </div>
          </div>

          {/* User info & Logout */}
          <div className="flex items-center gap-2 px-2">
            <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center shrink-0">
              <span className="text-primary-foreground" style={{ fontSize: "0.625rem", fontWeight: 600 }}>{userInitials}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-foreground truncate" style={{ fontSize: "0.75rem", fontWeight: 500 }}>{user?.name || "Usuario"}</p>
              <p className="text-muted-foreground truncate" style={{ fontSize: "0.625rem" }}>{user?.email || ""}</p>
            </div>
            <button
              onClick={handleSignOut}
              className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors shrink-0"
              title="Sair"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Upgrade CTA */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-indigo-950/40 rounded-lg p-3">
            <p style={{ fontSize: "0.75rem", fontWeight: 600 }} className="text-foreground">Plano Free</p>
            <p style={{ fontSize: "0.6875rem" }} className="text-muted-foreground mt-1">38/50 respostas usadas</p>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 mt-2">
              <div className="bg-primary h-1.5 rounded-full" style={{ width: "76%" }} />
            </div>
            <Button size="sm" className="w-full mt-2 h-7" style={{ fontSize: "0.75rem" }} onClick={() => navigate("/app/billing")}>
              Fazer upgrade
            </Button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-14 border-b border-border bg-background flex items-center px-4 gap-3 shrink-0">
          <button className="lg:hidden" onClick={() => setSidebarOpen(true)}>
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2">
            <span style={{ fontSize: "0.875rem", fontWeight: 500 }} className="text-foreground">{selectedOrg}</span>
            <ChevronDown className="w-3 h-3 text-muted-foreground" />
          </div>

          <div className="hidden sm:block text-muted-foreground">/</div>

          <select
            value={selectedUnit}
            onChange={(e) => setSelectedUnit(e.target.value)}
            className="hidden sm:block bg-input-background rounded-md px-2 py-1 border-0 text-foreground"
            style={{ fontSize: "0.8125rem" }}
          >
            <option>Todas as unidades</option>
            <option>Centro</option>
            <option>Jardins</option>
            <option>Moema</option>
          </select>

          <div className="ml-auto flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleSync} disabled={syncing} className="gap-1.5">
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline" style={{ fontSize: "0.8125rem" }}>{syncing ? "Sincronizando..." : "Sync"}</span>
            </Button>
            {/* Quick theme toggle for mobile */}
            <button className="p-2 rounded-md hover:bg-accent lg:hidden" onClick={cycleTheme}>
              <ThemeIcon className="w-4 h-4 text-muted-foreground" />
            </button>
            <button className="relative p-2 rounded-md hover:bg-accent">
              <Bell className="w-4 h-4 text-muted-foreground" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full" />
            </button>
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
              <span className="text-primary-foreground" style={{ fontSize: "0.75rem", fontWeight: 600 }}>{userInitials}</span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
