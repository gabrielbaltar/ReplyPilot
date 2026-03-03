import { useNavigate } from "react-router";
import { useEffect, useState } from "react";
import { Star, Clock, MessageSquare, TrendingUp, AlertTriangle, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";
import { reviewsDb } from "../../lib/database";

export function DashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<{ total: number; repliedPercent: number; avgResponseTimeHours: number; avgRating: string }>({
    total: 0,
    repliedPercent: 0,
    avgResponseTimeHours: 0,
    avgRating: "0.0",
  });
  const [distribution, setDistribution] = useState<{ stars: string; count: number }[]>([]);
  const [criticalReviews, setCriticalReviews] = useState<any[]>([]);
  const [topThemes, setTopThemes] = useState<{ theme: string; count: number; trend: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const { data: statData, error: statsError } = await reviewsDb.getStats();
      const { data: reviewsData, error: listError } = await reviewsDb.getAll();
      if (statsError || listError) setError(String(statsError || listError));
      if (statData) {
        setStats({
          total: statData.total ?? 0,
          repliedPercent: statData.repliedPercent ?? 0,
          avgResponseTimeHours: statData.avgResponseTimeHours ?? 0,
          avgRating: statData.avgRating ?? "0.0",
        });
      }
      if (reviewsData) {
        const dist = [1, 2, 3, 4, 5].map((s) => ({ stars: String(s), count: reviewsData.filter((r) => r.rating === s).length }));
        setDistribution(dist);
        setCriticalReviews(reviewsData.filter((r) => r.rating <= 2 && r.status === "none"));
      }
      setLoading(false);
    };
    load();
  }, []);

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl">
      <div>
        <h1>Dashboard</h1>
        <p className="text-muted-foreground" style={{ fontSize: "0.875rem" }}>
          Resumo executivo das suas avaliacoes {loading ? "• carregando..." : ""}
          {error ? ` • erro: ${error}` : ""}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/30 flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <p className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>Reviews no periodo</p>
                <p style={{ fontSize: "1.5rem", fontWeight: 600 }}>{stats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-green-50 dark:bg-green-950/30 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-green-500" />
              </div>
              <div>
                <p className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>% respondidos</p>
                <p style={{ fontSize: "1.5rem", fontWeight: 600 }}>{stats.repliedPercent ?? 0}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-950/30 flex items-center justify-center">
                <Clock className="w-5 h-5 text-amber-500" />
              </div>
              <div>
                <p className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>Tempo medio resposta</p>
                <p style={{ fontSize: "1.5rem", fontWeight: 600 }}>{stats.avgResponseTimeHours?.toFixed(1) ?? "0.0"}h</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-yellow-50 dark:bg-yellow-950/30 flex items-center justify-center">
                <Star className="w-5 h-5 text-yellow-500" />
              </div>
              <div>
                <p className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>Nota media</p>
                <p style={{ fontSize: "1.5rem", fontWeight: 600 }}>{stats.avgRating}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Star Distribution */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle style={{ fontSize: "0.9375rem" }}>Distribuicao por estrelas</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={distribution}>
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
            {topThemes.length === 0 ? (
              <p className="text-muted-foreground text-sm">Temas ainda não calculados. Adicione reviews para ver tendências.</p>
            ) : (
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
            )}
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
            <Button variant="outline" className="mt-4 gap-2" onClick={() => navigate("/app/inbox")}>
              Ir para Inbox <ArrowRight className="w-4 h-4" />
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
