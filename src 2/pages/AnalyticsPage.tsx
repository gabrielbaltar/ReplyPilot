import React from "react";
import { Download } from "lucide-react";

export const AnalyticsPage: React.FC = () => {
  return (
    <div>
      <h2 style={{ margin: 0 }}>Analytics</h2>
      <div className="subtle" style={{ marginBottom: 12 }}>KPIs simples para o MVP</div>

      <div className="grid-3" style={{ marginBottom: 12 }}>
        <div className="card">
          <div className="subtle">Nota média</div>
          <div style={{ fontSize: 26, fontWeight: 700 }}>4.6</div>
        </div>
        <div className="card">
          <div className="subtle">Tempo médio de resposta</div>
          <div style={{ fontSize: 26, fontWeight: 700 }}>1h 45m</div>
        </div>
        <div className="card">
          <div className="subtle">Volume por unidade</div>
          <div style={{ fontSize: 26, fontWeight: 700 }}>Centro 52 · Norte 38 · Sul 24</div>
        </div>
      </div>

      <div className="card">
        <div className="subtle">Export</div>
        <button className="button" style={{ marginTop: 8 }}><Download size={16} /> Exportar CSV</button>
      </div>
    </div>
  );
};
