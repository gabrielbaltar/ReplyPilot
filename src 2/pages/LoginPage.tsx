import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../components/AuthContext";

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as any)?.from || "/";

  const handle = (event: React.FormEvent) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget as HTMLFormElement);
    login({ email: String(data.get("email")), name: "Clínica Saúde Plena" });
    navigate(from);
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.1fr 0.9fr", minHeight: "100vh" }}>
      <div style={{ padding: 48, background: "linear-gradient(135deg,#0ea5e9,#2563eb)", color: "white" }}>
        <h1>ReplyPilot</h1>
        <p>Respostas com IA, automações seguras e modelo freemium.</p>
        <ul>
          <li>Autopublica 4–5 estrelas</li>
          <li>1–3 estrelas exigem aprovação</li>
          <li>Voz da marca configurável</li>
        </ul>
      </div>
      <div style={{ padding: 48 }}>
        <h2>Entrar</h2>
        <form onSubmit={handle} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <input className="input" name="email" type="email" placeholder="email" defaultValue="contato@clinica.com" required />
          <input className="input" name="password" type="password" placeholder="senha" required />
          <button className="button" type="submit">Login</button>
        </form>
        <div className="subtle" style={{ marginTop: 8 }}>
          <Link to="/forgot-password">Esqueci a senha</Link> • <Link to="/signup">Criar conta</Link>
        </div>
      </div>
    </div>
  );
};
