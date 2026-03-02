import { useState } from "react";
import { Cpu, CheckCircle2, AlertTriangle, XCircle, ArrowUpDown, Shield, Zap, Clock, DollarSign, Activity } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Switch } from "../ui/switch";
import { Input } from "../ui/input";
import { Progress } from "../ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from "../ui/dialog";
import { aiProviders, type AIProviderConfig } from "../../data/admin-mock-data";

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  healthy: { label: "Saudavel", color: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400", icon: CheckCircle2 },
  degraded: { label: "Degradado", color: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400", icon: AlertTriangle },
  down: { label: "Fora do ar", color: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400", icon: XCircle },
  unconfigured: { label: "Nao configurado", color: "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400", icon: AlertTriangle },
};

const providerLogos: Record<string, { bg: string; label: string }> = {
  openai: { bg: "bg-emerald-100 dark:bg-emerald-900/30", label: "OAI" },
  anthropic: { bg: "bg-orange-100 dark:bg-orange-900/30", label: "ANT" },
  google: { bg: "bg-blue-100 dark:bg-blue-900/30", label: "GEM" },
  groq: { bg: "bg-purple-100 dark:bg-purple-900/30", label: "GRQ" },
};

export function AdminAIProvidersPage() {
  const [providers, setProviders] = useState<AIProviderConfig[]>(aiProviders);
  const [keyDialog, setKeyDialog] = useState<AIProviderConfig | null>(null);
  const [newKey, setNewKey] = useState("");
  const [priorityDialog, setPriorityDialog] = useState(false);

  const toggleProvider = (id: string) => {
    setProviders((prev) => prev.map((p) => (p.id === id ? { ...p, enabled: !p.enabled } : p)));
  };

  const setPrimary = (id: string) => {
    setProviders((prev) =>
      prev.map((p) => ({
        ...p,
        isPrimary: p.id === id,
        isFallback: p.id === id ? false : p.isFallback,
        priority: p.id === id ? 1 : p.isPrimary ? p.priority : p.priority,
      }))
    );
  };

  const setFallback = (id: string) => {
    setProviders((prev) =>
      prev.map((p) => ({
        ...p,
        isFallback: p.id === id ? !p.isFallback : p.isFallback,
      }))
    );
  };

  const totalCostToday = providers.reduce((s, p) => s + p.totalCostToday, 0);
  const totalCostMonth = providers.reduce((s, p) => s + p.totalCostMonth, 0);
  const totalRequestsToday = providers.reduce((s, p) => s + p.requestsToday, 0);
  const primary = providers.find((p) => p.isPrimary);
  const fallbacks = providers.filter((p) => p.isFallback && p.enabled);

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1>Provedores de IA</h1>
          <p className="text-muted-foreground" style={{ fontSize: "0.875rem" }}>
            Gerencie provedores, custos e fallbacks para manter disponibilidade
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-4 h-4 text-green-500" />
              <span className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>Requests hoje</span>
            </div>
            <p style={{ fontSize: "1.5rem", fontWeight: 600 }}>{totalRequestsToday.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="w-4 h-4 text-amber-500" />
              <span className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>Custo hoje</span>
            </div>
            <p style={{ fontSize: "1.5rem", fontWeight: 600 }}>R${totalCostToday.toFixed(2)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="w-4 h-4 text-amber-500" />
              <span className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>Custo mes</span>
            </div>
            <p style={{ fontSize: "1.5rem", fontWeight: 600 }}>R${totalCostMonth.toFixed(2)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-4 h-4 text-blue-500" />
              <span className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>Fallbacks ativos</span>
            </div>
            <p style={{ fontSize: "1.5rem", fontWeight: 600 }}>{fallbacks.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Routing info */}
      <Card className="bg-blue-50/50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Zap className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <div>
              <p style={{ fontSize: "0.875rem", fontWeight: 500 }} className="text-blue-800 dark:text-blue-300">Roteamento atual</p>
              <p className="text-blue-700 dark:text-blue-400" style={{ fontSize: "0.8125rem" }}>
                Primario: <strong>{primary?.displayName} ({primary?.model})</strong>
                {fallbacks.length > 0 && (
                  <> → Fallback: <strong>{fallbacks.map((f) => `${f.displayName} (${f.model})`).join(", ")}</strong></>
                )}
              </p>
              <p className="text-blue-600 dark:text-blue-500 mt-1" style={{ fontSize: "0.75rem" }}>
                Se o primario falhar (timeout/429/500), o sistema alterna automaticamente para o fallback.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Providers */}
      <div className="space-y-3">
        {providers.map((prov) => {
          const st = statusConfig[prov.status];
          const StatusIcon = st.icon;
          const logo = providerLogos[prov.provider];

          return (
            <Card key={prov.id} className={!prov.enabled ? "opacity-50" : ""}>
              <CardContent className="p-4">
                <div className="flex flex-col xl:flex-row xl:items-center gap-4">
                  {/* Left: Info */}
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${logo.bg}`}>
                      <span style={{ fontSize: "0.75rem", fontWeight: 700 }}>{logo.label}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p style={{ fontSize: "0.9375rem", fontWeight: 500 }}>{prov.displayName}</p>
                        <Badge variant="outline" className="text-[10px]">{prov.model}</Badge>
                        <Badge className={`${st.color} text-[10px] gap-1`}>
                          <StatusIcon className="w-3 h-3" /> {st.label}
                        </Badge>
                        {prov.isPrimary && <Badge className="bg-green-600 text-white text-[10px]">PRIMARIO</Badge>}
                        {prov.isFallback && <Badge className="bg-amber-500 text-white text-[10px]">FALLBACK</Badge>}
                      </div>
                      <p className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>
                        Latencia: {prov.avgLatencyMs}ms • Uptime 30d: {prov.uptime30d}% • RPM max: {prov.maxRpm}
                      </p>
                    </div>
                  </div>

                  {/* Center: Metrics */}
                  <div className="grid grid-cols-4 gap-4 shrink-0">
                    <div className="text-center">
                      <p className="text-muted-foreground" style={{ fontSize: "0.625rem" }}>Req. hoje</p>
                      <p style={{ fontSize: "0.875rem", fontWeight: 600 }}>{prov.requestsToday}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-muted-foreground" style={{ fontSize: "0.625rem" }}>Req. mes</p>
                      <p style={{ fontSize: "0.875rem", fontWeight: 600 }}>{prov.requestsMonth.toLocaleString()}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-muted-foreground" style={{ fontSize: "0.625rem" }}>Custo hoje</p>
                      <p style={{ fontSize: "0.875rem", fontWeight: 600 }}>R${prov.totalCostToday.toFixed(2)}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-muted-foreground" style={{ fontSize: "0.625rem" }}>Erros</p>
                      <p style={{ fontSize: "0.875rem", fontWeight: 600 }} className={prov.errorsToday > 0 ? "text-red-500" : ""}>
                        {prov.errorsToday}
                      </p>
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    {!prov.isPrimary && prov.enabled && prov.apiKeyConfigured && (
                      <Button variant="outline" size="sm" onClick={() => setPrimary(prov.id)} style={{ fontSize: "0.75rem" }}>
                        Tornar primario
                      </Button>
                    )}
                    {!prov.isPrimary && !prov.isFallback && prov.enabled && prov.apiKeyConfigured && (
                      <Button variant="ghost" size="sm" onClick={() => setFallback(prov.id)} style={{ fontSize: "0.75rem" }}>
                        + Fallback
                      </Button>
                    )}
                    {prov.isFallback && (
                      <Button variant="ghost" size="sm" className="text-amber-600" onClick={() => setFallback(prov.id)} style={{ fontSize: "0.75rem" }}>
                        − Fallback
                      </Button>
                    )}
                    <Button variant="outline" size="sm" onClick={() => { setKeyDialog(prov); setNewKey(""); }} style={{ fontSize: "0.75rem" }}>
                      {prov.apiKeyConfigured ? "Rotacionar key" : "Configurar key"}
                    </Button>
                    <Switch checked={prov.enabled} onCheckedChange={() => toggleProvider(prov.id)} />
                  </div>
                </div>

                {/* Last error */}
                {prov.lastError && (
                  <div className="mt-3 p-2 bg-red-50 dark:bg-red-950/30 rounded-lg flex items-center gap-2">
                    <AlertTriangle className="w-3 h-3 text-red-500 shrink-0" />
                    <p className="text-red-700 dark:text-red-400" style={{ fontSize: "0.6875rem" }}>
                      Ultimo erro: {prov.lastError} — {prov.lastErrorAt && new Date(prov.lastErrorAt).toLocaleString("pt-BR")}
                    </p>
                  </div>
                )}

                {/* Cost breakdown */}
                <div className="mt-3 grid grid-cols-2 gap-2 text-muted-foreground" style={{ fontSize: "0.6875rem" }}>
                  <span>Input: ${prov.costPer1kTokensInput}/1k tokens</span>
                  <span>Output: ${prov.costPer1kTokensOutput}/1k tokens</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* API Key Dialog */}
      <Dialog open={!!keyDialog} onOpenChange={() => setKeyDialog(null)}>
        <DialogContent>
          {keyDialog && (
            <>
              <DialogHeader>
                <DialogTitle>{keyDialog.apiKeyConfigured ? "Rotacionar" : "Configurar"} API Key — {keyDialog.displayName}</DialogTitle>
                <DialogDescription>
                  {keyDialog.apiKeyConfigured
                    ? "Insira a nova chave. A chave anterior sera invalidada imediatamente."
                    : `Configure a API key do ${keyDialog.displayName} para habilitar este provedor.`}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3">
                <div>
                  <label style={{ fontSize: "0.8125rem" }}>API Key</label>
                  <Input
                    className="mt-1 font-mono"
                    type="password"
                    placeholder={keyDialog.provider === "openai" ? "sk-..." : keyDialog.provider === "anthropic" ? "sk-ant-..." : "..."}
                    value={newKey}
                    onChange={(e) => setNewKey(e.target.value)}
                  />
                </div>
                <p className="text-muted-foreground" style={{ fontSize: "0.6875rem" }}>
                  A chave sera armazenada criptografada no Supabase Vault (quando configurado) ou como variavel de ambiente segura.
                </p>
              </div>
              <DialogFooter className="gap-2">
                <DialogClose asChild>
                  <Button variant="outline">Cancelar</Button>
                </DialogClose>
                <Button disabled={!newKey.trim()} onClick={() => {
                  setProviders((prev) => prev.map((p) =>
                    p.id === keyDialog.id ? { ...p, apiKeyConfigured: true, status: "healthy" as const } : p
                  ));
                  setKeyDialog(null);
                }}>
                  Salvar chave
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
