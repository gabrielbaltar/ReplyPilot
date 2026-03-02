import React from "react";
import { Clock3 } from "lucide-react";

const logs = [
  { event: "Gerou resposta", actor: "Laura", at: "02/03 10:12" },
  { event: "Aprovou review 2★", actor: "Diego", at: "02/03 10:20" },
  { event: "Falha de publicação", actor: "Sistema", at: "02/03 10:30" },
];

export const AuditLogsPage: React.FC = () => {
  return (
    <div>
      <h2 style={{ margin: 0 }}>Audit Logs</h2>
      <div className="subtle" style={{ marginBottom: 12 }}>Eventos críticos e falhas</div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Evento</th>
              <th>Usuário</th>
              <th>Quando</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.at}>
                <td>{l.event}</td>
                <td>{l.actor}</td>
                <td><Clock3 size={14} /> {l.at}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
