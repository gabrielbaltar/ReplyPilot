import React from "react";
import { Check, Clock } from "lucide-react";

export const ChannelsPage: React.FC = () => {
  return (
    <div>
      <h2 style={{ margin: 0 }}>Canais</h2>
      <div className="subtle" style={{ marginBottom: 12 }}>Google ativo; iFood e Play Store em breve</div>

      <div className="grid-3" style={{ marginBottom: 12 }}>
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <strong>Google</strong>
              <div className="subtle">Conectado</div>
            </div>
            <span className="badge success">Ativo</span>
          </div>
          <button className="button" style={{ marginTop: 10 }}>Gerenciar</button>
        </div>
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <strong>iFood</strong>
              <div className="subtle">Coming soon</div>
            </div>
            <span className="badge muted">Lista de espera</span>
          </div>
          <button className="button secondary" style={{ marginTop: 10 }}>Entrar na lista</button>
        </div>
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <strong>Play Store</strong>
              <div className="subtle">Coming soon</div>
            </div>
            <span className="badge muted">Lista de espera</span>
          </div>
          <button className="button secondary" style={{ marginTop: 10 }}>Entrar na lista</button>
        </div>
      </div>

      <div className="card">
        <div className="subtle">Status recente do Google</div>
        <table className="table" style={{ marginTop: 8 }}>
          <thead>
            <tr>
              <th>Unidade</th>
              <th>Último sync</th>
              <th>Erros</th>
            </tr>
          </thead>
          <tbody>
            {[{ unit: "Centro", sync: "há 12min", errors: 0 }, { unit: "Norte", sync: "há 25min", errors: 1 }].map((row) => (
              <tr key={row.unit}>
                <td>{row.unit}</td>
                <td><Check size={14} color="#16a34a" /> {row.sync}</td>
                <td>{row.errors > 0 ? <span className="badge danger">1 falha</span> : <span className="badge success">OK</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          <button className="button">Sync agora</button>
          <button className="button ghost"><Clock size={14} /> Ver logs</button>
        </div>
      </div>
    </div>
  );
};
