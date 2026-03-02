import { useNavigate } from "react-router";
import { Star, Clock, MessageSquare, TrendingUp, AlertTriangle, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { reviews } from "../../data/mock-data";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";

const starDistribution = [
  { stars: "1", count: 2 },
  { stars: "2", count: 2 },
  { stars: "3", count: 2 },
  { stars: "4", count: 3 },
  { stars: "5", count: 3 },
];

const topThemes = [
  { theme: "Atendimento", count: 8, trend: "+12%" },
  { theme: "Espera", count: 4, trend: "-5%" },
  { theme: "Preco", count: 3, trend: "+2%" },
  { theme: "Infraestrutura", count: 3, trend: "0%" },
  { theme: "Profissional", count: 3, trend: "+8%" },
];

const stats = [
  { label: "Reviews no periodo", value: "12", icon: MessageSquare, color: "text-blue-500", bg: "bg-blue-50" },
  { label: "Respondidos", value: "67%", icon: TrendingUp, color: "text-green-500", bg: "bg-green-50" },
  { label: "Tempo medio resposta", value: "2.4h", icon: Clock, color: "text-amber-500", bg: "bg-amber-50" },
  { label: "Nota media", value: "3.8", icon: Star, color: "text-yellow-500", bg: "bg-yellow-50" },
];

export function DashboardPage() {
  const navigate = useNavigate();
  const criticalReviews = reviews.filter((r) => r.rating <= 2 && r.status === "none");

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl">
      <div>
        <h1>Dashboard</h1>
        <p className="text-muted-foreground" style={{ fontSize: "0.875rem" }}>Resumo executivo das suas avaliacoes</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg ${stat.bg} flex items-center justify-center`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>{stat.label}</p>
                  <p style={{ fontSize: "1.5rem", fontWeight: 600 }}>{stat.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Star Distribution */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle style={{ fontSize: "0.9375rem" }}>Distribuicao por estrelas</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={starDistribution}>
                <XAxis dataKey="stars" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="var(--primary)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Themes */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle style={{ fontSize: "0.9375rem" }}>Top temas mencionados</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topThemes.map((t) => (
                <div key={t.theme} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Badge variant="secondary">{t.theme}</Badge>
                    <span className="text-muted-foreground" style={{ fontSize: "0.8125rem" }}>{t.count} mencoes</span>
                  </div>
                  <span className={`${t.trend.startsWith("+") ? "text-green-600" : t.trend.startsWith("-") ? "text-red-600" : "text-muted-foreground"}`} style={{ fontSize: "0.8125rem" }}>
                    {t.trend}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Critical Reviews */}
      {criticalReviews.length > 0 && (
        <Card className="border-destructive/30">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-destructive" />
              <CardTitle style={{ fontSize: "0.9375rem" }}>Reviews criticos nao respondidos</CardTitle>
              <Badge variant="destructive" className="ml-2">{criticalReviews.length}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {criticalReviews.map((r) => (
                <div key={r.id} className="flex items-start gap-3 p-3 bg-red-50 dark:bg-red-950/30 rounded-lg">
                  <div className="flex gap-0.5 shrink-0">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`w-3 h-3 ${i < r.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`} />
                    ))}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p style={{ fontSize: "0.8125rem", fontWeight: 500 }}>{r.author} - {r.unit}</p>
                    <p className="text-muted-foreground truncate" style={{ fontSize: "0.8125rem" }}>{r.text}</p>
                  </div>
                  <Badge variant="destructive" className="shrink-0">Atencao</Badge>
                </div>
              ))}
            </div>
            <Button variant="outline" className="mt-4 gap-2" onClick={() => navigate("/inbox")}>
              Ir para Inbox <ArrowRight className="w-4 h-4" />
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}