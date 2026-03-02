import { useEffect, useState } from "react";
import { ScrollText, CheckCircle2, AlertCircle, Sparkles, Send, Edit3, RefreshCw, Settings } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { auditDb } from "../../lib/database";

const typeConfig = {
  generate: { icon: Sparkles, color: "text-blue-500", bg: "bg-blue-50" },
  approve: { icon: CheckCircle2, color: "text-green-500", bg: "bg-green-50" },
  publish: { icon: Send, color: "text-purple-500", bg: "bg-purple-50" },
  failed: { icon: AlertCircle, color: "text-red-500", bg: "bg-red-50" },
  sync: { icon: RefreshCw, color: "text-amber-500", bg: "bg-amber-50" },
  edit: { icon: Edit3, color: "text-gray-500", bg: "bg-gray-50" },
  settings: { icon: Settings, color: "text-indigo-500", bg: "bg-indigo-50" },
};

export function AuditLogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const { data, error } = await auditDb.getAll(100);
      if (error) setError(String(error));
      setLogs(data || []);
      setLoading(false);
    };
    load();
  }, []);

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-4xl">
      <div className="flex items-center gap-2">
        <h1>Audit Logs</h1>
        <Badge variant="outline" className="text-[10px]">Beta</Badge>
      </div>
      <p className="text-muted-foreground -mt-4" style={{ fontSize: "0.875rem" }}>
        Historico de acoes e eventos do sistema {loading ? "• carregando..." : ""} {error ? `• erro: ${error}` : ""}
      </p>

      <Card>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {logs.map((log) => {
              const config = typeConfig[log.type];
              const Icon = config.icon;
              return (
                <div key={log.id} className="flex items-start gap-3 p-4 hover:bg-accent/30 transition-colors">
                  <div className={`w-8 h-8 rounded-lg ${config.bg} flex items-center justify-center shrink-0`}>
                    <Icon className={`w-4 h-4 ${config.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p style={{ fontSize: "0.875rem", fontWeight: 500 }}>{log.event}</p>
                    <p className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>{log.review}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>{log.user}</p>
                    <p className="text-muted-foreground" style={{ fontSize: "0.6875rem" }}>{log.date}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Innovations */}
      <Card className="border-dashed">
        <CardHeader>
          <CardTitle style={{ fontSize: "0.9375rem" }} className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-500" /> Inovacoes (beta)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 gap-3">
            {[
              { title: "Resumo semanal executivo", desc: "Receba um relatorio automatico por email" },
              { title: "Detector de respostas repetidas", desc: "Alerta quando respostas ficam genericas demais" },
              { title: "Playbooks por nicho", desc: "Templates prontos para clinicas, restaurantes, saloes" },
              { title: "Safety layer / compliance", desc: "Camada extra de seguranca para temas sensiveis" },
            ].map((item) => (
              <div key={item.title} className="p-3 border border-dashed border-border rounded-lg">
                <p style={{ fontSize: "0.8125rem", fontWeight: 500 }}>{item.title}</p>
                <p className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>{item.desc}</p>
                <Badge variant="outline" className="mt-2 text-[9px]">Em breve</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
