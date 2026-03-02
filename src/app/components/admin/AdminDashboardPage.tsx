import { DollarSign, Users, Building2, TrendingUp, TrendingDown, Cpu, AlertTriangle, ArrowUpRight, Activity } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Progress } from "../ui/progress";
import { adminMetrics, adminAuditLogs, mrrHistory, aiCostHistory, adminOrgs } from "../../data/admin-mock-data";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";

const statusColors: Record<string, string> = {
  billing: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400",
  user: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-400",
  feature: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400",
  system: "bg-gray-100 text-gray-700 dark:bg-gray-900/40 dark:text-gray-400",
  ai: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400",
};

const severityDot: Record<string, string> = {
  info: "bg-blue-400",
  warning: "bg-amber-400",
  critical: "bg-red-500",
};

export function AdminDashboardPage() {
  const m = adminMetrics;
  const aiCostPercent = Math.round((m.aiCostMonth / m.aiCostBudgetMonth) * 100);
  const pastDueOrgs = adminOrgs.filter((o) => o.status === "past_due" || o.status === "suspended");

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1>Admin Dashboard</h1>
        <p className="text-muted-foreground" style={{ fontSize: "0.875rem" }}>Visao geral do ReplyPilot</p>
      </div>

      {/* Alerts */}
      {(pastDueOrgs.length > 0 || aiCostPercent > 75) && (
        <div className="space-y-2">
          {pastDueOrgs.map((org) => (
            <div key={org.id} className="flex items-center gap-3 p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg">
              <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
              <div className="flex-1 min-w-0">
                <p style={{ fontSize: "0.8125rem", fontWeight: 500 }} className="text-red-800 dark:text-red-300">
                  {org.name} — {org.status === "past_due" ? `Pagamento atrasado (${org.failedPaymentCount} falhas)` : "Conta suspensa"}
                </p>
              </div>
              <Badge variant={org.status === "suspended" ? "destructive" : "outline"} className="text-[10px] shrink-0">
                {org.status === "past_due" ? "Past Due" : "Suspended"}
              </Badge>
            </div>
          ))}
          {aiCostPercent > 75 && (
            <div className="flex items-center gap-3 p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg">
              <Cpu className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <p style={{ fontSize: "0.8125rem", fontWeight: 500 }} className="text-amber-800 dark:text-amber-300">
                Custo IA em {aiCostPercent}% do budget mensal (R${m.aiCostMonth.toFixed(0)}/R${m.aiCostBudgetMonth})
              </p>
            </div>
          )}
        </div>
      )}

      {/* Top KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "MRR", value: `R$${m.mrr}`, delta: `+${m.mrrGrowth}%`, icon: DollarSign, up: true },
          { label: "Organizacoes ativas", value: m.activeOrgs.toString(), delta: `+${m.newOrgsThisMonth} este mes`, icon: Building2, up: true },
          { label: "Total usuarios", value: m.totalUsers.toString(), delta: `ARPU R$${m.avgRevenuePerUser.toFixed(0)}`, icon: Users, up: true },
          { label: "Churn rate", value: `${m.churnRate}%`, delta: `${m.canceledOrgs} cancelamentos`, icon: TrendingDown, up: false },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${stat.up ? "bg-green-50 dark:bg-green-900/30" : "bg-red-50 dark:bg-red-900/30"}`}>
                  <stat.icon className={`w-5 h-5 ${stat.up ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`} />
                </div>
                <div>
                  <p className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>{stat.label}</p>
                  <p style={{ fontSize: "1.5rem", fontWeight: 600 }}>{stat.value}</p>
                </div>
              </div>
              <p className={`mt-2 flex items-center gap-1 ${stat.up ? "text-green-600 dark:text-green-400" : "text-red-500"}`} style={{ fontSize: "0.75rem" }}>
                {stat.up ? <ArrowUpRight className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {stat.delta}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle style={{ fontSize: "0.9375rem" }}>Evolucao MRR</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={mrrHistory}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} className="text-muted-foreground" />
                <YAxis tick={{ fontSize: 11 }} className="text-muted-foreground" />
                <Tooltip formatter={(v: number) => `R$${v}`} />
                <Area type="monotone" dataKey="mrr" stroke="#16a34a" fill="#16a34a" fillOpacity={0.1} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle style={{ fontSize: "0.9375rem" }}>Custo IA mensal</CardTitle>
              <Badge variant={aiCostPercent > 80 ? "destructive" : "secondary"} className="text-[10px]">
                {aiCostPercent}% do budget
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={aiCostHistory}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} className="text-muted-foreground" />
                <YAxis tick={{ fontSize: 11 }} className="text-muted-foreground" />
                <Tooltip formatter={(v: number) => `R$${v}`} />
                <Bar dataKey="cost" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Plan distribution + AI budget */}
      <div className="grid lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle style={{ fontSize: "0.9375rem" }}>Distribuicao de planos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { label: "Free", count: m.freeOrgs, color: "bg-gray-400", mrr: 0 },
              { label: "Pro", count: m.proOrgs, color: "bg-blue-500", mrr: 388 },
              { label: "Business", count: m.businessOrgs, color: "bg-purple-500", mrr: 494 },
            ].map((plan) => (
              <div key={plan.label}>
                <div className="flex items-center justify-between mb-1">
                  <span style={{ fontSize: "0.8125rem" }}>{plan.label}</span>
                  <span className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>
                    {plan.count} orgs • R${plan.mrr}/mes
                  </span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div className={`${plan.color} h-2 rounded-full`} style={{ width: `${(plan.count / m.totalOrgs) * 100}%` }} />
                </div>
              </div>
            ))}
            <div className="pt-2 border-t border-border">
              <div className="flex justify-between">
                <span className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>Taxa de conversao Free → Pago</span>
                <span style={{ fontSize: "0.875rem", fontWeight: 600 }}>{m.conversionRate}%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle style={{ fontSize: "0.9375rem" }}>Budget IA (mes atual)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <p style={{ fontSize: "2rem", fontWeight: 700 }}>R${m.aiCostMonth.toFixed(0)}</p>
              <p className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>de R${m.aiCostBudgetMonth} budget</p>
              <Progress value={aiCostPercent} className="h-2.5 mt-3" />
            </div>
            <div className="space-y-2 pt-2">
              <div className="flex justify-between" style={{ fontSize: "0.8125rem" }}>
                <span className="text-muted-foreground">Custo hoje</span>
                <span>R${m.aiCostToday.toFixed(2)}</span>
              </div>
              <div className="flex justify-between" style={{ fontSize: "0.8125rem" }}>
                <span className="text-muted-foreground">Respostas geradas (mes)</span>
                <span>{m.totalResponsesGenerated.toLocaleString()}</span>
              </div>
              <div className="flex justify-between" style={{ fontSize: "0.8125rem" }}>
                <span className="text-muted-foreground">Custo medio/resposta</span>
                <span>R${(m.aiCostMonth / m.totalResponsesGenerated * 100).toFixed(2)}¢</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle style={{ fontSize: "0.9375rem" }} className="flex items-center gap-2">
              <Activity className="w-4 h-4" /> Atividade recente
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2.5">
              {adminAuditLogs.slice(0, 6).map((log) => (
                <div key={log.id} className="flex items-start gap-2">
                  <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${severityDot[log.severity]}`} />
                  <div className="min-w-0 flex-1">
                    <p style={{ fontSize: "0.75rem" }} className="truncate">{log.event}</p>
                    <p className="text-muted-foreground truncate" style={{ fontSize: "0.625rem" }}>
                      {log.target} • {new Date(log.timestamp).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
