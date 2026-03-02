import { useState, useEffect } from "react";
import { RefreshCw, CheckCircle2, Clock, AlertCircle, ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { unitsDb } from "../../lib/database";

const channels = [
  {
    id: "google",
    name: "Google Business Profile",
    description: "Reviews do Google Maps e Google Busca",
    status: "connected" as const,
    icon: "G",
    color: "bg-blue-500",
    connectedUnits: 3,
  },
  {
    id: "ifood",
    name: "iFood",
    description: "Reviews de pedidos e restaurantes",
    status: "coming_soon" as const,
    icon: "iF",
    color: "bg-red-500",
  },
  {
    id: "playstore",
    name: "Google Play Store",
    description: "Reviews de aplicativos Android",
    status: "coming_soon" as const,
    icon: "▶",
    color: "bg-green-500",
  },
];

const syncLogs = [
  { date: "02/03/2026 10:30", status: "success", message: "3 unidades sincronizadas, 5 novos reviews" },
  { date: "02/03/2026 06:00", status: "success", message: "3 unidades sincronizadas, 2 novos reviews" },
  { date: "01/03/2026 22:00", status: "success", message: "3 unidades sincronizadas, 0 novos reviews" },
  { date: "01/03/2026 14:00", status: "error", message: "Erro de autenticacao - token expirado (renovado automaticamente)" },
];

export function ChannelsPage() {
  const [syncing, setSyncing] = useState(false);
  const [expandedChannel, setExpandedChannel] = useState<string | null>("google");
  const [units, setUnits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadUnits = async () => {
      const { data, error } = await unitsDb.getAll();
      if (error) setError(String(error));
      setUnits(data || []);
      setLoading(false);
    };
    loadUnits();
  }, []);

  const handleSync = () => {
    setSyncing(true);
    setTimeout(() => setSyncing(false), 2000);
  };

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-4xl">
      <div>
        <h1>Canais</h1>
        <p className="text-muted-foreground" style={{ fontSize: "0.875rem" }}>
          Gerencie suas integracoes e fontes de reviews {loading ? "• carregando..." : ""} {error ? `• erro: ${error}` : ""}
        </p>
      </div>

      <div className="grid gap-4">
        {channels.map((ch) => (
          <Card key={ch.id} className={expandedChannel === ch.id ? "ring-1 ring-primary/20" : ""}>
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl ${ch.color} flex items-center justify-center text-white`} style={{ fontWeight: 700 }}>
                  {ch.icon}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p style={{ fontWeight: 600 }}>{ch.name}</p>
                    {ch.status === "connected" && (
                      <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50 text-[11px]">
                        <CheckCircle2 className="w-3 h-3 mr-1" /> Conectado
                      </Badge>
                    )}
                    {ch.status === "coming_soon" && (
                      <Badge variant="secondary" className="text-[11px]">Em breve</Badge>
                    )}
                  </div>
                  <p className="text-muted-foreground" style={{ fontSize: "0.8125rem" }}>{ch.description}</p>
                </div>
                {ch.status === "connected" && (
                  <Button variant="outline" size="sm" onClick={() => setExpandedChannel(expandedChannel === ch.id ? null : ch.id)}>
                    Gerenciar
                  </Button>
                )}
                {ch.status === "coming_soon" && (
                  <Button variant="outline" size="sm" className="gap-1.5">
                    Entrar na lista <ExternalLink className="w-3 h-3" />
                  </Button>
                )}
              </div>

              {/* Expanded Google */}
              {expandedChannel === ch.id && ch.status === "connected" && (
                <div className="mt-4 pt-4 border-t border-border space-y-4">
                  <div className="flex items-center justify-between">
                    <p style={{ fontSize: "0.875rem", fontWeight: 500 }}>Unidades conectadas</p>
                    <Button size="sm" variant="outline" onClick={handleSync} disabled={syncing} className="gap-1.5 h-7" style={{ fontSize: "0.75rem" }}>
                      <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
                      {syncing ? "Sincronizando..." : "Sync agora"}
                    </Button>
                  </div>

                  <div className="space-y-2">
                    {units.map((unit) => (
                      <div key={unit.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div>
                          <p style={{ fontSize: "0.8125rem", fontWeight: 500 }}>{unit.name}</p>
                          <p className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>{unit.address}</p>
                        </div>
                        <div className="text-right">
                          <p style={{ fontSize: "0.8125rem", fontWeight: 500 }}>{unit.reviewCount ?? unit.review_count ?? 0} reviews</p>
                          <div className="flex items-center gap-1 text-muted-foreground" style={{ fontSize: "0.6875rem" }}>
                            <Clock className="w-3 h-3" />
                            Ultimo sync: {unit.lastSync || unit.last_sync_at || "—"}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Sync Logs */}
                  <div>
                    <p style={{ fontSize: "0.875rem", fontWeight: 500 }} className="mb-2">Logs recentes</p>
                    <div className="space-y-1.5">
                      {syncLogs.map((log, i) => (
                        <div key={i} className="flex items-start gap-2 p-2 rounded" style={{ fontSize: "0.75rem" }}>
                          {log.status === "success" ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-green-500 shrink-0 mt-0.5" />
                          ) : (
                            <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
                          )}
                          <div>
                            <span className="text-muted-foreground">{log.date}</span>
                            <span className="mx-2">-</span>
                            <span className={log.status === "error" ? "text-red-600" : ""}>{log.message}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
