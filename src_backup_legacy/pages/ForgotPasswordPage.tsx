import React, { useState } from "react";
import { Link } from "react-router-dom";

export const ForgotPasswordPage: React.FC = () => {
  const [sent, setSent] = useState(false);

  return (
    <div style={{ maxWidth: 520, margin: "60px auto", padding: 20 }}>
      <h2>Recuperar senha</h2>
      {!sent ? (
        <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <input className="input" name="email" type="email" placeholder="email" defaultValue="contato@clinica.com" required />
          <button className="button" type="submit">Enviar link</button>
        </form>
      ) : (
        <div className="card">
          <div className="subtle">Enviamos o link para o seu email.</div>
        </div>
      )}
      <div className="subtle" style={{ marginTop: 8 }}>
        <Link to="/login">Voltar</Link>
      </div>
    </div>
  );
};
