import React from "react";
import { ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

export const LandingPage: React.FC = () => {
  return (
    <div style={{ maxWidth: 980, margin: "60px auto", padding: "0 20px" }}>
      <div className="badge muted" style={{ marginBottom: 10 }}>Freemium para clínicas</div>
      <h1 style={{ fontSize: 44, margin: 0 }}>Responda reviews com IA, com segurança e escala</h1>
      <p style={{ fontSize: 18, color: "var(--muted-foreground)" }}>
        ReplyPilot conecta Google Business Profile, gera respostas no tom da sua marca e automatiza publicação segura (4–5 estrelas).
      </p>
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <Link to="/signup" className="button">Começar grátis</Link>
        <Link to="/site#demo" className="button ghost">Ver demo</Link>
      </div>

      <div className="grid-3" style={{ marginTop: 24 }}>
        <div className="card">
          <Sparkles size={18} />
          <div><strong>IA com voz da marca</strong></div>
          <div className="subtle">Tom, formalidade, emojis e assinatura configuráveis.</div>
        </div>
        <div className="card">
          <ShieldCheck size={18} />
          <div><strong>Safety-first</strong></div>
          <div className="subtle">1–3 estrelas exigem aprovação; risco alto bloqueia autopublicação.</div>
        </div>
        <div className="card">
          <ArrowRight size={18} />
          <div><strong>Automações</strong></div>
          <div className="subtle">Regras por unidade, limite diário e palavras bloqueadas.</div>
        </div>
      </div>
    </div>
  );
};
