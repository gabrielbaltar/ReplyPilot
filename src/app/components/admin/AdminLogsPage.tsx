import { useEffect, useState } from "react";
import { Search, Filter, AlertTriangle, Info, AlertOctagon } from "lucide-react";
import { Card, CardContent } from "../ui/card";
import { Badge } from "../ui/badge";
import { Input } from "../ui/input";
import { auditDb } from "../../lib/database";

const typeConfig: Record<string, { label: string; color: string }> = {
  billing: { label: "Billing", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400" },
  user: { label: "Usuarios", color: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-400" },
  feature: { label: "Feature", color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400" },
  system: { label: "Sistema", color: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400" },
  ai: { label: "IA", color: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400" },
};

const severityConfig: Record<string, { icon: any; color: string; bg: string }> = {
  info: { icon: Info, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-950/30" },
  warning: { icon: AlertTriangle, color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-950/30" },
  critical: { icon: AlertOctagon, color: "text-red-500", bg: "bg-red-50 dark:bg-red-950/30" },
};

export function AdminLogsPage() {
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterSeverity, setFilterSeverity] = useState("all");
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const { data, error } = await auditDb.getAll(200);
      if (error) setError(String(error));
      setLogs(data || []);
      setLoading(false);
    };
    load();
  }, []);

  const filtered = logs.filter((log) => {
    const q = search.toLowerCase();
    const matchSearch = !q || log.event.toLowerCase().includes(q) || log.target.toLowerCase().includes(q) || log.actor.toLowerCase().includes(q);
    const matchType = filterType === "all" || log.type === filterType;
    const matchSeverity = filterSeverity === "all" || log.severity === filterSeverity;
    return matchSearch && matchType && matchSeverity;
  });

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1>Logs do Sistema</h1>
        <p className="text-muted-foreground" style={{ fontSize: "0.875rem" }}>
          Historico completo de eventos administrativos {loading ? "• carregando..." : ""} {error ? `• erro: ${error}` : ""}
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Buscar eventos..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select
          className="bg-input-background rounded-md px-3 py-2 border border-border text-foreground"
          style={{ fontSize: "0.8125rem" }}
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
        >
          <option value="all">Todos os tipos</option>
          <option value="billing">Billing</option>
          <option value="user">Usuarios</option>
          <option value="feature">Feature</option>
          <option value="system">Sistema</option>
          <option value="ai">IA</option>
        </select>
        <select
          className="bg-input-background rounded-md px-3 py-2 border border-border text-foreground"
          style={{ fontSize: "0.8125rem" }}
          value={filterSeverity}
          onChange={(e) => setFilterSeverity(e.target.value)}
        >
          <option value="all">Todas as severidades</option>
          <option value="info">Info</option>
          <option value="warning">Warning</option>
          <option value="critical">Critical</option>
        </select>
      </div>

      {/* Logs */}
      <div className="space-y-2">
        {filtered.map((log) => {
          const typeKey = (log.type || log.event_type || "system") as string;
          const sevKey = (log.severity || log.level || "info") as string;
          const sev = severityConfig[sevKey] || severityConfig.info;
          const SevIcon = sev.icon;
          const type = typeConfig[typeKey] || typeConfig.system;

          return (
            <Card key={log.id}>
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${sev.bg}`}>
                    <SevIcon className={`w-4 h-4 ${sev.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-0.5">
                      <p style={{ fontSize: "0.875rem", fontWeight: 500 }}>{log.event || log.event_description || "Evento"}</p>
                      <Badge className={`${type.color} text-[10px]`}>{type.label}</Badge>
                      {sevKey === "critical" && (
                        <Badge variant="destructive" className="text-[10px]">CRITICO</Badge>
                      )}
                    </div>
                    <p className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>
                      Ator: {log.actor || log.user_name || "—"} • Alvo: {log.target || log.review_summary || "—"}
                    </p>
                  </div>
                  <span className="text-muted-foreground shrink-0" style={{ fontSize: "0.6875rem" }}>
                    {new Date(log.timestamp || log.created_at || Date.now()).toLocaleDateString("pt-BR", {
                      day: "2-digit",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              </CardContent>
            </Card>
          );
        })}

        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <p>Nenhum log encontrado com os filtros selecionados.</p>
          </div>
        )}
      </div>
    </div>
  );
}
