import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../components/AuthContext";

export const SignupPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const handle = (event: React.FormEvent) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget as HTMLFormElement);
    login({ email: String(data.get("email")), name: String(data.get("name")), org: String(data.get("org")) });
    navigate("/onboarding");
  };

  return (
    <div style={{ maxWidth: 520, margin: "60px auto", padding: 20 }}>
      <h2>Criar conta</h2>
      <form onSubmit={handle} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <input className="input" name="name" placeholder="Seu nome" defaultValue="Laura" required />
        <input className="input" name="org" placeholder="Organização" defaultValue="Clínica Saúde Plena" required />
        <input className="input" name="email" type="email" placeholder="email" defaultValue="contato@clinica.com" required />
        <input className="input" name="password" type="password" placeholder="senha" required />
        <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <input type="checkbox" defaultChecked required />
          <span className="subtle">Aceito os termos</span>
        </label>
        <button className="button" type="submit">Começar</button>
      </form>
      <div className="subtle" style={{ marginTop: 8 }}>
        Já tem conta? <Link to="/login">Entrar</Link>
      </div>
    </div>
  );
};
