import { Download } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from "recharts";

const ratingEvolution = [
  { month: "Set", avg: 3.8 }, { month: "Out", avg: 3.9 }, { month: "Nov", avg: 4.0 },
  { month: "Dez", avg: 3.7 }, { month: "Jan", avg: 4.1 }, { month: "Fev", avg: 4.2 }, { month: "Mar", avg: 3.8 },
];

const responseTime = [
  { month: "Set", hours: 8.2 }, { month: "Out", hours: 6.5 }, { month: "Nov", hours: 4.1 },
  { month: "Dez", hours: 5.0 }, { month: "Jan", hours: 3.2 }, { month: "Fev", hours: 2.8 }, { month: "Mar", hours: 2.4 },
];

const volumeByUnit = [
  { unit: "Centro", reviews: 142 },
  { unit: "Jardins", reviews: 98 },
  { unit: "Moema", reviews: 67 },
];

export function AnalyticsPage() {
  return (
    <div className="p-4 md:p-6 space-y-6 max-w-6xl">
      <div className="flex items-center justify-between">
        <div>
          <h1>Analytics</h1>
          <p className="text-muted-foreground" style={{ fontSize: "0.875rem" }}>Metricas e tendencias das suas avaliacoes</p>
        </div>
        <Button variant="outline" className="gap-1.5">
          <Download className="w-4 h-4" /> Export CSV
        </Button>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle style={{ fontSize: "0.9375rem" }}>Evolucao da nota media</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={ratingEvolution}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis domain={[3, 5]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="avg" stroke="var(--primary)" strokeWidth={2} dot={{ r: 4 }} name="Nota media" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle style={{ fontSize: "0.9375rem" }}>Tempo medio de resposta (horas)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={responseTime}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="hours" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} name="Horas" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle style={{ fontSize: "0.9375rem" }}>Volume de reviews por unidade</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={volumeByUnit}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="unit" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="reviews" fill="var(--primary)" radius={[4, 4, 0, 0]} name="Reviews" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
