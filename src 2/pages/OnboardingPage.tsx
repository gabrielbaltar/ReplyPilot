import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../components/AuthContext";
import { Sparkles } from "lucide-react";

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const complete = () => {
    login({ name: "Clínica Saúde Plena", email: "contato@clinica.com", org: "Grupo Saúde Plena" });
    navigate("/inbox");
  };

  return (
    <div style={{ maxWidth: 720, margin: "40px auto" }}>
      <h2>Onboarding</h2>
      <div className="subtle">6 passos rápidos</div>

      <ol style={{ paddingLeft: 18, lineHeight: 1.7 }}>
        <li>Conectar Google</li>
        <li>Autorização OAuth</li>
        <li>Selecionar unidades</li>
        <li>Configurar regras iniciais</li>
        <li>Definir Brand Voice</li>
        <li>Primeiro sync</li>
      </ol>

      <button className="button" onClick={complete} style={{ marginTop: 12 }}>
        <Sparkles size={16} /> Concluir e ir para Inbox
      </button>
    </div>
  );
};
