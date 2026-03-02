import { useState } from "react";
import { ToggleLeft, AlertTriangle, Zap, Cpu, Link2, CreditCard, FlaskConical, Search, Shield } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Switch } from "../ui/switch";
import { Checkbox } from "../ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from "../ui/dialog";
import { featureFlags, type FeatureFlag, type PlanId } from "../../data/admin-mock-data";

const categoryConfig: Record<string, { label: string; icon: any; color: string }> = {
  ai: { label: "IA", icon: Cpu, color: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-400" },
  core: { label: "Core", icon: Zap, color: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400" },
  integration: { label: "Integracao", icon: Link2, color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400" },
  billing: { label: "Billing", icon: CreditCard, color: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400" },
  experimental: { label: "Experimental", icon: FlaskConical, color: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400" },
};

const costColors: Record<string, string> = {
  none: "text-muted-foreground",
  low: "text-green-600 dark:text-green-400",
  medium: "text-amber-600 dark:text-amber-400",
  high: "text-red-600 dark:text-red-400",
};

const allPlans: PlanId[] = ["free", "pro", "business"];

export function AdminFeatureFlagsPage() {
  const [flags, setFlags] = useState<FeatureFlag[]>(featureFlags);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("all");
  const [killSwitchDialog, setKillSwitchDialog] = useState<FeatureFlag | null>(null);
  const [editFlag, setEditFlag] = useState<FeatureFlag | null>(null);

  const toggleFlag = (id: string) => {
    const flag = flags.find((f) => f.id === id);
    if (flag?.isKillSwitch) {
      setKillSwitchDialog(flag);
      return;
    }
    setFlags((prev) => prev.map((f) => (f.id === id ? { ...f, enabled: !f.enabled } : f)));
  };

  const confirmKillSwitch = () => {
    if (!killSwitchDialog) return;
    setFlags((prev) =>
      prev.map((f) => {
        if (f.id === killSwitchDialog.id) return { ...f, enabled: !f.enabled };
        if (killSwitchDialog.key === "kill_switch_all_ai" && !killSwitchDialog.enabled && f.category === "ai" && !f.isKillSwitch) {
          return { ...f, enabled: false };
        }
        return f;
      })
    );
    setKillSwitchDialog(null);
  };

  const togglePlan = (flagId: string, plan: PlanId) => {
    setFlags((prev) =>
      prev.map((f) => {
        if (f.id !== flagId) return f;
        const plans = f.enabledPlans.includes(plan) ? f.enabledPlans.filter((p) => p !== plan) : [...f.enabledPlans, plan];
        return { ...f, enabledPlans: plans };
      })
    );
  };

  const categories = ["all", "ai", "core", "integration", "billing", "experimental"];

  const filtered = flags.filter((f) => {
    const q = search.toLowerCase();
    const matchSearch = !q || f.name.toLowerCase().includes(q) || f.key.toLowerCase().includes(q);
    const matchCat = filterCat === "all" || f.category === filterCat;
    return matchSearch && matchCat;
  });

  const killSwitch = flags.find((f) => f.key === "kill_switch_all_ai");
  const aiFlags = flags.filter((f) => f.category === "ai" && !f.isKillSwitch);
  const enabledAiCount = aiFlags.filter((f) => f.enabled).length;

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1>Feature Flags</h1>
          <p className="text-muted-foreground" style={{ fontSize: "0.875rem" }}>
            Controle funcionalidades globalmente e por plano
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" style={{ fontSize: "0.75rem" }}>
            {flags.filter((f) => f.enabled).length}/{flags.length} ativas
          </Badge>
        </div>
      </div>

      {/* Kill Switch Banner */}
      {killSwitch && (
        <Card className={`border-2 ${killSwitch.enabled ? "border-red-500 bg-red-50 dark:bg-red-950/30" : "border-dashed border-red-300 dark:border-red-800"}`}>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${killSwitch.enabled ? "bg-red-500" : "bg-red-100 dark:bg-red-900"}`}>
                <Shield className={`w-6 h-6 ${killSwitch.enabled ? "text-white" : "text-red-600 dark:text-red-400"}`} />
              </div>
              <div className="flex-1">
                <p style={{ fontWeight: 600 }} className={killSwitch.enabled ? "text-red-800 dark:text-red-300" : ""}>
                  {killSwitch.name}
                </p>
                <p className={`${killSwitch.enabled ? "text-red-700 dark:text-red-400" : "text-muted-foreground"}`} style={{ fontSize: "0.8125rem" }}>
                  {killSwitch.description}
                </p>
                {killSwitch.enabled && (
                  <p className="text-red-600 dark:text-red-400 mt-1" style={{ fontSize: "0.75rem", fontWeight: 500 }}>
                    ⚠ TODAS as funcoes de IA estao DESLIGADAS. Nenhuma resposta sera gerada.
                  </p>
                )}
              </div>
              <Switch
                checked={killSwitch.enabled}
                onCheckedChange={() => toggleFlag(killSwitch.id)}
                className="data-[state=checked]:bg-red-500"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* AI Cost Summary */}
      <div className="flex items-center gap-3 p-3 bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800 rounded-lg">
        <Cpu className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
        <p style={{ fontSize: "0.8125rem" }}>
          <span className="text-purple-800 dark:text-purple-300" style={{ fontWeight: 500 }}>{enabledAiCount} funcoes de IA ativas</span>
          <span className="text-purple-600 dark:text-purple-400"> — Desative funcoes individuais para reduzir custos da API sem impactar todo o sistema.</span>
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Buscar feature flag..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-1 bg-muted rounded-lg p-0.5 overflow-x-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCat(cat)}
              className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap ${filterCat === cat ? "bg-background shadow-sm text-foreground" : "text-muted-foreground"}`}
              style={{ fontSize: "0.75rem" }}
            >
              {cat === "all" ? "Todas" : categoryConfig[cat]?.label || cat}
            </button>
          ))}
        </div>
      </div>

      {/* Flags Grid */}
      <div className="space-y-2">
        {filtered.map((flag) => {
          if (flag.isKillSwitch) return null;
          const cat = categoryConfig[flag.category];
          const CatIcon = cat?.icon || ToggleLeft;
          return (
            <Card key={flag.id} className={`transition-opacity ${!flag.enabled ? "opacity-60" : ""}`}>
              <CardContent className="p-4">
                <div className="flex flex-col lg:flex-row lg:items-center gap-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${cat?.color || "bg-muted"}`}>
                      <CatIcon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p style={{ fontSize: "0.875rem", fontWeight: 500 }}>{flag.name}</p>
                        <code className="text-muted-foreground bg-muted px-1.5 py-0.5 rounded" style={{ fontSize: "0.625rem" }}>{flag.key}</code>
                      </div>
                      <p className="text-muted-foreground truncate" style={{ fontSize: "0.75rem" }}>{flag.description}</p>
                    </div>
                  </div>

                  {/* Cost impact */}
                  {flag.costImpact !== "none" && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className={costColors[flag.costImpact]} style={{ fontSize: "0.6875rem", fontWeight: 500 }}>
                        Custo: {flag.costImpact}
                      </span>
                      {flag.costPerUse && (
                        <span className="text-muted-foreground" style={{ fontSize: "0.625rem" }}>({flag.costPerUse})</span>
                      )}
                    </div>
                  )}

                  {/* Plan toggles */}
                  <div className="flex items-center gap-2 shrink-0">
                    {allPlans.map((plan) => (
                      <button
                        key={plan}
                        onClick={() => togglePlan(flag.id, plan)}
                        className={`px-2 py-1 rounded text-[10px] border transition-colors ${
                          flag.enabledPlans.includes(plan)
                            ? "bg-primary text-primary-foreground border-primary"
                            : "border-border text-muted-foreground hover:border-primary"
                        }`}
                        style={{ fontWeight: 500 }}
                      >
                        {plan.toUpperCase()}
                      </button>
                    ))}
                  </div>

                  {/* Global toggle */}
                  <Switch
                    checked={flag.enabled}
                    onCheckedChange={() => toggleFlag(flag.id)}
                  />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Kill Switch Dialog */}
      <Dialog open={!!killSwitchDialog} onOpenChange={() => setKillSwitchDialog(null)}>
        <DialogContent>
          {killSwitchDialog && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
                  <AlertTriangle className="w-5 h-5" />
                  {killSwitchDialog.enabled ? "Desativar Kill Switch" : "ATIVAR KILL SWITCH"}
                </DialogTitle>
                <DialogDescription>
                  {killSwitchDialog.enabled
                    ? "Isso reativara a possibilidade de usar funcoes de IA. Voce ainda precisara reativar cada feature flag individualmente."
                    : "ATENCAO: Isso desligara TODAS as funcoes de IA imediatamente para TODAS as organizacoes. Nenhuma resposta sera gerada ou analisada. Use apenas em emergencia (custo fora de controle, provedor fora do ar, etc)."}
                </DialogDescription>
              </DialogHeader>
              <DialogFooter className="gap-2">
                <DialogClose asChild>
                  <Button variant="outline">Cancelar</Button>
                </DialogClose>
                <Button variant="destructive" onClick={confirmKillSwitch}>
                  {killSwitchDialog.enabled ? "Desativar Kill Switch" : "ATIVAR KILL SWITCH"}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
