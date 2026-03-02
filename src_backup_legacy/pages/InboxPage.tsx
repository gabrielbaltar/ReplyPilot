import React, { useEffect, useMemo, useState } from "react";
import { Sparkles, CheckCircle2, Send, Filter, AlertTriangle } from "lucide-react";
import { apiStatus, listReviews, Review } from "../services/api";

const statuses = ["Todos", "Não respondido", "Rascunho", "Aprovado", "Publicado", "Falhou"];

export const InboxPage: React.FC = () => {
  const [status, setStatus] = useState<string>("Todos");
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    listReviews().then(setReviews);
  }, []);

  const filtered = useMemo(
    () => reviews.filter((r) => status === "Todos" || r.status === status),
    [status, reviews]
  );

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <div>
          <h2 style={{ margin: 0 }}>Inbox</h2>
          <div className="subtle">Fila de trabalho com filtros e ações em massa</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="button secondary"><Filter size={16} /> Filtros</button>
          <button className="button"><Sparkles size={16} /> Gerar respostas</button>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
        {statuses.map((s) => (
          <button key={s} className={`button ghost ${s === status ? "active" : ""}`} onClick={() => setStatus(s)}>
            {s}
          </button>
        ))}
      </div>

      <div className="card">
        <div className="subtle" style={{ marginBottom: 6 }}>{apiStatus.message}</div>
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Rating</th>
              <th>Autor</th>
              <th>Texto</th>
              <th>Unidade</th>
              <th>Canal</th>
              <th>Status</th>
              <th>Data</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id}>
                <td><input type="checkbox" /></td>
                <td><span className={r.rating <= 2 ? "badge danger" : "badge success"}>{r.rating}★</span></td>
                <td>{r.author}</td>
                <td>{r.text}</td>
                <td>{r.unit}</td>
                <td>{r.channel}</td>
                <td>
                  {r.status === "Publicado" ? (
                    <span className="badge success">Publicado</span>
                  ) : r.status === "Rascunho" ? (
                    <span className="badge warning">Rascunho</span>
                  ) : (
                    <span className="badge muted">{r.status}</span>
                  )}
                </td>
                <td>{r.date}</td>
                <td style={{ display: "flex", gap: 6 }}>
                  <button className="button ghost" style={{ padding: "6px 10px" }}>Gerar</button>
                  <button className="button ghost" style={{ padding: "6px 10px" }}>Aprovar</button>
                  <button className="button ghost" style={{ padding: "6px 10px" }}>Publicar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
          <AlertTriangle size={16} color="#f59e0b" /> 1–3 estrelas exigem aprovação; risco alto bloqueia autopublicação.
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="button secondary"><CheckCircle2 size={16} /> Aprovar selecionados</button>
          <button className="button"><Send size={16} /> Publicar selecionados</button>
        </div>
      </div>
    </div>
  );
};
