import { useState } from "react";
import { Check, Sparkles, Crown, Building2, Zap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Progress } from "../ui/progress";
import { planConfig, useOrgPlan } from "../../lib/plan";

export function BillingPage() {
  const { plan: currentPlan, limits } = useOrgPlan();
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "annual">("monthly");

  const planIcons = { free: Sparkles, pro: Zap, business: Crown };
  const planColors = { free: "bg-gray-100 text-gray-700", pro: "bg-blue-100 text-blue-700", business: "bg-purple-100 text-purple-700" };

  const invoices = [
    { id: "INV-001", date: "01/03/2026", amount: "R$ 0,00", status: "Free" },
    { id: "INV-000", date: "01/02/2026", amount: "R$ 0,00", status: "Free" },
  ];

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-5xl">
      <div>
        <h1>Cobranca</h1>
        <p className="text-muted-foreground" style={{ fontSize: "0.875rem" }}>Gerencie seu plano e faturamento</p>
      </div>

      {/* Current Plan */}
      <Card className="border-primary/20 bg-gradient-to-r from-blue-50/50 to-indigo-50/50">
        <CardContent className="p-4 md:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Badge className="bg-gray-800">Plano atual: {currentPlan.toUpperCase()}</Badge>
              </div>
              <p style={{ fontSize: "0.875rem" }} className="text-muted-foreground">
                Limites: {limits.maxUnits === Number.POSITIVE_INFINITY ? "unidades ilimitadas" : `${limits.maxUnits} unidade(s)`} •
                {limits.maxResponsesPerMonth === Number.POSITIVE_INFINITY ? " respostas IA ilimitadas" : ` ${limits.maxResponsesPerMonth} respostas IA/mes`}
              </p>
              <div className="mt-3">
                <div className="flex items-center justify-between mb-1">
                  <span style={{ fontSize: "0.75rem" }} className="text-muted-foreground">Respostas IA este mes</span>
                  <span style={{ fontSize: "0.75rem", fontWeight: 500 }}>
                    {limits.maxResponsesPerMonth === Number.POSITIVE_INFINITY ? "Ilimitado" : `0/${limits.maxResponsesPerMonth}`}
                  </span>
                </div>
                <Progress value={limits.maxResponsesPerMonth === Number.POSITIVE_INFINITY ? 0 : 0} className="h-2" />
              </div>
            </div>
            <div className="text-right">
              <p style={{ fontSize: "0.75rem" }} className="text-muted-foreground">Trial restante</p>
              <p style={{ fontSize: "1.5rem", fontWeight: 700 }}>12 dias</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Billing Toggle */}
      <div className="flex items-center justify-center gap-3">
        <button
          className={`px-4 py-2 rounded-lg transition-colors ${billingPeriod === "monthly" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
          style={{ fontSize: "0.875rem" }}
          onClick={() => setBillingPeriod("monthly")}
        >
          Mensal
        </button>
        <button
          className={`px-4 py-2 rounded-lg transition-colors ${billingPeriod === "annual" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
          style={{ fontSize: "0.875rem" }}
          onClick={() => setBillingPeriod("annual")}
        >
          Anual <span className="text-green-400 ml-1" style={{ fontSize: "0.75rem" }}>-20%</span>
        </button>
      </div>

      {/* Plans */}
      <div className="grid md:grid-cols-3 gap-4">
        {(["free", "pro", "business"] as const).map((planKey) => {
          const plan = planConfig[planKey];
          const Icon = planIcons[planKey];
          const isCurrent = currentPlan === planKey;
          const price = planKey === "free" ? 0 : billingPeriod === "annual" ? Math.round((plan as any).price * 0.8) : (plan as any).price;

          return (
            <Card key={planKey} className={`relative ${planKey === "pro" ? "ring-2 ring-primary shadow-lg" : ""} ${isCurrent ? "border-primary" : ""}`}>
              {planKey === "pro" && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-primary">Mais popular</Badge>
                </div>
              )}
              <CardHeader className="text-center pb-2">
                <div className={`w-12 h-12 rounded-xl ${planColors[planKey]} flex items-center justify-center mx-auto mb-2`}>
                  <Icon className="w-6 h-6" />
                </div>
                <CardTitle>{plan.name}</CardTitle>
                <div className="mt-2">
                  <span style={{ fontSize: "2rem", fontWeight: 700 }}>R$ {price}</span>
                  {planKey !== "free" && <span className="text-muted-foreground" style={{ fontSize: "0.875rem" }}>/mes</span>}
                </div>
                {planKey !== "free" && (plan as any).pricePerUnit && (
                  <p className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>+ R$ {(plan as any).pricePerUnit}/unidade extra</p>
                )}
              </CardHeader>
              <CardContent>
                <ul className="space-y-2.5">
                  {plan.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2" style={{ fontSize: "0.8125rem" }}>
                      <Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  className="w-full mt-6"
                  variant={isCurrent ? "outline" : planKey === "pro" ? "default" : "outline"}
                  disabled={isCurrent}
                >
                  {isCurrent ? "Plano atual" : "Assinar"}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Invoices */}
      <Card>
        <CardHeader>
          <CardTitle style={{ fontSize: "0.9375rem" }}>Historico de faturas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {invoices.map((inv) => (
              <div key={inv.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div>
                  <p style={{ fontSize: "0.8125rem", fontWeight: 500 }}>{inv.id}</p>
                  <p className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>{inv.date}</p>
                </div>
                <div className="text-right">
                  <p style={{ fontSize: "0.8125rem", fontWeight: 500 }}>{inv.amount}</p>
                  <Badge variant="secondary" className="text-[10px]">{inv.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
