import React from "react";
import { CreditCard, Crown } from "lucide-react";

export const BillingPage: React.FC = () => {
  return (
    <div>
      <h2 style={{ margin: 0 }}>Billing</h2>
      <div className="subtle" style={{ marginBottom: 12 }}>Plano freemium com upgrade por unidade</div>

      <div className="card" style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <Crown size={32} color="#fbbf24" />
        <div>
          <div><strong>Plano PRO</strong> — R$ 49 por unidade/mês</div>
          <div className="subtle">Trial 14 dias. Inclui autopublicação segura e automações avançadas.</div>
        </div>
        <button className="button" style={{ marginLeft: "auto" }}><CreditCard size={16} /> Assinar</button>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="subtle">Histórico de faturas</div>
        <div className="badge muted" style={{ marginTop: 8 }}>Placeholder - integrar Stripe</div>
      </div>
    </div>
  );
};
