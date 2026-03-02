import React from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { Building2, Home, Inbox, Settings, Bot, BarChart3, CreditCard, Sparkles, ShieldCheck, Volume2 } from "lucide-react";

const links = [
  { to: "/", label: "Dashboard", icon: Home },
  { to: "/inbox", label: "Inbox", icon: Inbox },
  { to: "/automations", label: "Automations", icon: Bot },
  { to: "/brand-voice", label: "Brand Voice", icon: Volume2 },
  { to: "/channels", label: "Channels", icon: Building2 },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/billing", label: "Billing", icon: CreditCard },
  { to: "/settings", label: "Settings", icon: Settings },
  { to: "/audit-logs", label: "Audit Logs", icon: ShieldCheck },
];

export const Layout: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
          <Sparkles size={20} />
          <div>
            <div style={{ fontWeight: 700 }}>ReplyPilot</div>
            <div className="subtle" style={{ marginTop: 2 }}>Modelo freemium</div>
          </div>
        </div>

        {links.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`} end={to === "/"}>
            <Icon size={18} /> {label}
          </NavLink>
        ))}

        <div style={{ marginTop: "auto", paddingTop: 12, borderTop: `1px solid var(--sidebar-border)` }}>
          <div style={{ fontSize: 14, fontWeight: 600 }}>{user?.name ?? "Visitante"}</div>
          <div className="subtle">{user?.email ?? "sem login"}</div>
          <button className="button ghost" style={{ width: "100%", marginTop: 10 }} onClick={() => { logout(); navigate("/login"); }}>
            Sair
          </button>
        </div>
      </aside>

      <main>
        <header className="topbar">
          <div>
            <div style={{ fontWeight: 700 }}>Organização</div>
            <div className="subtle">{user?.org ?? "Definir na onboarding"}</div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="button ghost">Sync</button>
            <button className="button">Nova automação</button>
          </div>
        </header>
        <div className="main-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
