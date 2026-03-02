import React from "react";
import { Clock3, Star, AlertCircle, ArrowRight, TrendingUp } from "lucide-react";
import { useAuth } from "../components/AuthContext";

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <div>
          <h2 style={{ margin: 0 }}>Olá, {user?.name ?? "time"}</h2>
          <div className="subtle">Resumo executivo das últimas 24h</div>
        </div>
        <button className="button">
          Ir para Inbox <ArrowRight size={16} />
        </button>
      </div>

      <div className="grid-3" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="subtle">Reviews no período</div>
          <div style={{ fontSize: 28, fontWeight: 700 }}>128</div>
        </div>
        <div className="card">
          <div className="subtle">% respondidos</div>
          <div style={{ fontSize: 28, fontWeight: 700 }}>92%</div>
        </div>
        <div className="card">
          <div className="subtle">Tempo médio de resposta</div>
          <div style={{ fontSize: 28, fontWeight: 700 }}>1h 45m</div>
        </div>
      </div>

      <div className="grid-3">
        <div className="card">
          <div className="subtle">Distribuição por estrelas</div>
          <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
            {[5, 4, 3, 2, 1].map((stars, idx) => (
              <div key={stars} style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <Star size={14} fill="#fbbf24" color="#fbbf24" /> {stars}
                </div>
                <div style={{ height: 60, background: "var(--muted)", borderRadius: 8, overflow: "hidden", marginTop: 6 }}>
                  <div style={{ height: `${20 + idx * 12}%`, background: "linear-gradient(135deg,#38bdf8,#2563eb)" }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="subtle">Top temas</div>
          {[
            { label: "Atendimento", value: 42 },
            { label: "Tempo de espera", value: 31 },
            { label: "Preço", value: 12 },
          ].map((item) => (
            <div key={item.label} style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
              <span>{item.label}</span>
              <span className="subtle">{item.value}</span>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="subtle">Últimos críticos</div>
          {[
            { name: "João P.", rating: 2, text: "Demora no atendimento" },
            { name: "Carla M.", rating: 1, text: "Cobrança em duplicidade" },
          ].map((r) => (
            <div key={r.name} style={{ marginTop: 8, borderBottom: "1px solid var(--border)", paddingBottom: 8 }}>
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <AlertCircle size={16} color="#f97316" />
                <strong>{r.name}</strong>
                <span className="badge danger">{r.rating}⭐</span>
              </div>
              <div className="subtle">{r.text}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <TrendingUp size={16} /> <strong>Inovações (beta)</strong>
        </div>
        <div className="grid-3">
          <div className="badge muted">Resumo semanal executivo</div>
          <div className="badge muted">Detector de respostas repetidas</div>
          <div className="badge muted">Playbooks por nicho</div>
        </div>
      </div>
    </div>
  );
};
