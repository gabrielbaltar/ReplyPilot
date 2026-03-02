import React from "react";
import { Clock3, ShieldCheck, Ban, Settings } from "lucide-react";

const rules = [
  { name: "Auto-generate", value: "ON" },
  { name: "Auto-publish min stars", value: "4" },
  { name: "Require approval max stars", value: "3" },
  { name: "Janela", value: "08h-20h" },
  { name: "Limite diário", value: "20 respostas" },
];

export const AutomationsPage: React.FC = () => {
  return (
    <div>
      <h2 style={{ margin: 0 }}>Automações</h2>
      <div className="subtle" style={{ marginBottom: 12 }}>Regras por organização e unidade</div>

      <div className="card" style={{ marginBottom: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
          <ShieldCheck size={16} /> Camada de segurança: aprovar 1–3 estrelas e risco alto
        </div>
        <div className="grid-3">
          {rules.map((r) => (
            <div key={r.name} className="card" style={{ background: "var(--input)", borderStyle: "dashed" }}>
              <div className="subtle">{r.name}</div>
              <div style={{ fontWeight: 700 }}>{r.value}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <Clock3 size={16} />
            <span>Simulador</span>
          </div>
          <button className="button ghost"><Settings size={16} /> Editar regras</button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <label className="subtle">Exemplo de review</label>
            <textarea className="input" rows={4} defaultValue="2⭐ - Demora e preço alto" />
          </div>
          <div className="card" style={{ background: "var(--muted)", minHeight: 120 }}>
            <div className="subtle">Resultado simulado</div>
            <div style={{ marginTop: 8 }}>
              <div className="badge warning">Requer aprovação</div>
              <div className="subtle">Auto-generate: ativo · Auto-publish: bloqueado por nota 2</div>
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          <button className="button">Salvar</button>
          <button className="button ghost"><Ban size={16} /> Palavras bloqueadas</button>
        </div>
      </div>
    </div>
  );
};
