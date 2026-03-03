import React from "react";
import { NavLink, Outlet } from "react-router-dom";
import { Shield, Gauge, Building2, ToggleLeft, Bot, CreditCard, Logs, Settings } from "lucide-react";

const adminLinks = [
  { to: "/admin", label: "Dashboard", icon: Gauge, end: true },
  { to: "/admin/organizations", label: "Organizações", icon: Building2 },
  { to: "/admin/features", label: "Feature Flags", icon: ToggleLeft },
  { to: "/admin/ai-providers", label: "Providers IA", icon: Bot },
  { to: "/admin/billing", label: "Billing", icon: CreditCard },
  { to: "/admin/logs", label: "Logs", icon: Logs },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

export const AdminLayout: React.FC = () => {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
          <Shield size={20} />
          <div>
            <div style={{ fontWeight: 700 }}>Admin</div>
            <div className="subtle">Controles internos</div>
          </div>
        </div>
        {adminLinks.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            <Icon size={18} /> {label}
          </NavLink>
        ))}
      </aside>
      <main>
        <header className="topbar">
          <div>
            <div style={{ fontWeight: 700 }}>Painel Admin</div>
            <div className="subtle">Feature flags, billing e IA</div>
          </div>
        </header>
        <div className="main-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
