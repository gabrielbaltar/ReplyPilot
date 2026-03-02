import React from "react";
import { Sparkles } from "lucide-react";

export const BrandVoicePage: React.FC = () => {
  return (
    <div>
      <h2 style={{ margin: 0 }}>Brand Voice</h2>
      <div className="subtle" style={{ marginBottom: 12 }}>Defina tom, formalidade, emojis e assinatura</div>

      <div className="grid-3" style={{ marginBottom: 12 }}>
        <div className="card">
          <label className="subtle">Tom</label>
          <select className="input" defaultValue="Profissional">
            <option>Profissional</option>
            <option>Leve</option>
            <option>Premium</option>
          </select>
        </div>
        <div className="card">
          <label className="subtle">Formalidade (1–5)</label>
          <input type="range" min={1} max={5} defaultValue={3} style={{ width: "100%" }} />
        </div>
        <div className="card">
          <label className="subtle">Nível de emojis (0–3)</label>
          <input type="range" min={0} max={3} defaultValue={1} style={{ width: "100%" }} />
        </div>
      </div>

      <div className="card" style={{ marginBottom: 12 }}>
        <label className="subtle">Assinatura</label>
        <input className="input" defaultValue="— Equipe Saúde Plena" />
        <label className="subtle" style={{ marginTop: 8 }}>CTA padrão</label>
        <input className="input" defaultValue="WhatsApp: (11) 99999-9999" />
        <label className="subtle" style={{ marginTop: 8 }}>Frases proibidas</label>
        <textarea className="input" rows={3} defaultValue="diagnóstico, doença, dados sensíveis" />
      </div>

      <div className="card" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div>
          <div className="subtle">Preview</div>
          <div className="badge muted" style={{ marginBottom: 6 }}>Review 4★</div>
          <div className="card" style={{ background: "var(--muted)" }}>
            <div className="subtle">Resposta gerada</div>
            <div style={{ marginTop: 6 }}>
              Olá, obrigado pelo seu feedback! Ficamos felizes que sua experiência foi positiva. Estamos aqui para qualquer necessidade. — Equipe Saúde Plena
            </div>
          </div>
        </div>
        <div>
          <div className="subtle">Preview</div>
          <div className="badge warning" style={{ marginBottom: 6 }}>Review 2★</div>
          <div className="card" style={{ background: "var(--muted)" }}>
            <div className="subtle">Resposta gerada (aprovação obrigatória)</div>
            <div style={{ marginTop: 6 }}>
              Lamentamos pela espera. Já reforçamos o time para agilizar o atendimento. Queremos resolver isso com você pelo WhatsApp: (11) 99999-9999. — Equipe Saúde Plena
            </div>
          </div>
        </div>
      </div>

      <button className="button" style={{ marginTop: 12 }}><Sparkles size={16} /> Salvar voz</button>
    </div>
  );
};
