import { useState } from "react";
import { Search, Building2, MoreHorizontal, Ban, CheckCircle2, ArrowUpDown, ExternalLink, RefreshCw, Eye } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { adminOrgs, type AdminOrg, type OrgStatus } from "../../data/admin-mock-data";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from "../ui/dialog";

const statusConfig: Record<OrgStatus, { label: string; color: string }> = {
  active: { label: "Ativo", color: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400" },
  trial: { label: "Trial", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400" },
  past_due: { label: "Pag. Pendente", color: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400" },
  suspended: { label: "Suspenso", color: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400" },
  canceled: { label: "Cancelado", color: "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400" },
};

const planColors: Record<string, string> = {
  free: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300",
  pro: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400",
  business: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-400",
};

export function AdminOrganizationsPage() {
  const [orgs, setOrgs] = useState<AdminOrg[]>(adminOrgs);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterPlan, setFilterPlan] = useState<string>("all");
  const [selectedOrg, setSelectedOrg] = useState<AdminOrg | null>(null);
  const [actionDialog, setActionDialog] = useState<{ org: AdminOrg; action: "suspend" | "activate" | "force_free" } | null>(null);
  const [sortBy, setSortBy] = useState<"name" | "mrr" | "created">("name");

  const filtered = orgs
    .filter((o) => {
      const q = search.toLowerCase();
      const matchSearch = !q || o.name.toLowerCase().includes(q) || o.ownerEmail.toLowerCase().includes(q) || o.ownerName.toLowerCase().includes(q);
      const matchStatus = filterStatus === "all" || o.status === filterStatus;
      const matchPlan = filterPlan === "all" || o.plan === filterPlan;
      return matchSearch && matchStatus && matchPlan;
    })
    .sort((a, b) => {
      if (sortBy === "mrr") return b.mrr - a.mrr;
      if (sortBy === "created") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return a.name.localeCompare(b.name);
    });

  const handleAction = () => {
    if (!actionDialog) return;
    const { org, action } = actionDialog;
    setOrgs((prev) =>
      prev.map((o) => {
        if (o.id !== org.id) return o;
        if (action === "suspend") return { ...o, status: "suspended" as OrgStatus, mrr: 0 };
        if (action === "activate") return { ...o, status: "active" as OrgStatus };
        if (action === "force_free") return { ...o, plan: "free" as any, status: "active" as OrgStatus, mrr: 0, responsesLimit: 50 };
        return o;
      })
    );
    setActionDialog(null);
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1>Organizacoes</h1>
          <p className="text-muted-foreground" style={{ fontSize: "0.875rem" }}>{orgs.length} organizacoes registradas</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Buscar por nome, email ou owner..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select
          className="bg-input-background rounded-md px-3 py-2 border border-border text-foreground"
          style={{ fontSize: "0.8125rem" }}
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="all">Todos os status</option>
          <option value="active">Ativo</option>
          <option value="trial">Trial</option>
          <option value="past_due">Pag. Pendente</option>
          <option value="suspended">Suspenso</option>
          <option value="canceled">Cancelado</option>
        </select>
        <select
          className="bg-input-background rounded-md px-3 py-2 border border-border text-foreground"
          style={{ fontSize: "0.8125rem" }}
          value={filterPlan}
          onChange={(e) => setFilterPlan(e.target.value)}
        >
          <option value="all">Todos os planos</option>
          <option value="free">Free</option>
          <option value="pro">Pro</option>
          <option value="business">Business</option>
        </select>
        <div className="flex gap-1 bg-muted rounded-lg p-0.5">
          {(["name", "mrr", "created"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setSortBy(s)}
              className={`px-3 py-1.5 rounded-md transition-colors ${sortBy === s ? "bg-background shadow-sm text-foreground" : "text-muted-foreground"}`}
              style={{ fontSize: "0.75rem" }}
            >
              {s === "name" ? "Nome" : s === "mrr" ? "MRR" : "Recente"}
            </button>
          ))}
        </div>
      </div>

      {/* Org List */}
      <div className="space-y-2">
        {filtered.map((org) => (
          <Card key={org.id} className="hover:bg-accent/20 transition-colors">
            <CardContent className="p-4">
              <div className="flex flex-col lg:flex-row lg:items-center gap-3">
                {/* Left: Info */}
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p style={{ fontSize: "0.875rem", fontWeight: 500 }}>{org.name}</p>
                      <Badge className={`${planColors[org.plan]} text-[10px] px-1.5`}>{org.plan.toUpperCase()}</Badge>
                      <Badge className={`${statusConfig[org.status].color} text-[10px] px-1.5`}>{statusConfig[org.status].label}</Badge>
                    </div>
                    <p className="text-muted-foreground truncate" style={{ fontSize: "0.75rem" }}>
                      {org.ownerName} ({org.ownerEmail}) • {org.memberCount} membros • {org.unitCount} unidades
                    </p>
                  </div>
                </div>

                {/* Center: Metrics */}
                <div className="flex items-center gap-4 lg:gap-6 flex-wrap">
                  <div className="text-center">
                    <p className="text-muted-foreground" style={{ fontSize: "0.625rem" }}>MRR</p>
                    <p style={{ fontSize: "0.875rem", fontWeight: 600 }}>R${org.mrr}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-muted-foreground" style={{ fontSize: "0.625rem" }}>Reviews</p>
                    <p style={{ fontSize: "0.875rem", fontWeight: 600 }}>{org.reviewCount}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-muted-foreground" style={{ fontSize: "0.625rem" }}>Respostas IA</p>
                    <p style={{ fontSize: "0.875rem", fontWeight: 600 }}>
                      {org.responsesUsed}/{org.responsesLimit === -1 ? "∞" : org.responsesLimit}
                    </p>
                  </div>
                  {org.failedPaymentCount > 0 && (
                    <Badge variant="destructive" className="text-[10px]">
                      {org.failedPaymentCount}x falha pag.
                    </Badge>
                  )}
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <Button variant="ghost" size="sm" onClick={() => setSelectedOrg(org)} className="gap-1">
                    <Eye className="w-3.5 h-3.5" />
                    <span className="hidden md:inline" style={{ fontSize: "0.75rem" }}>Ver</span>
                  </Button>
                  {org.status === "active" || org.status === "past_due" || org.status === "trial" ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 gap-1"
                      onClick={() => setActionDialog({ org, action: "suspend" })}
                    >
                      <Ban className="w-3.5 h-3.5" />
                      <span className="hidden md:inline" style={{ fontSize: "0.75rem" }}>Suspender</span>
                    </Button>
                  ) : org.status === "suspended" ? (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-950/30 gap-1"
                        onClick={() => setActionDialog({ org, action: "activate" })}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span className="hidden md:inline" style={{ fontSize: "0.75rem" }}>Reativar</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-1"
                        onClick={() => setActionDialog({ org, action: "force_free" })}
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span className="hidden md:inline" style={{ fontSize: "0.75rem" }}>→ Free</span>
                      </Button>
                    </>
                  ) : null}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Detail Dialog */}
      <Dialog open={!!selectedOrg} onOpenChange={() => setSelectedOrg(null)}>
        <DialogContent className="max-w-lg">
          {selectedOrg && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedOrg.name}</DialogTitle>
                <DialogDescription>{selectedOrg.ownerEmail}</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "Plano", value: selectedOrg.plan.toUpperCase() },
                    { label: "Status", value: statusConfig[selectedOrg.status].label },
                    { label: "MRR", value: `R$${selectedOrg.mrr}` },
                    { label: "Membros", value: selectedOrg.memberCount.toString() },
                    { label: "Unidades", value: selectedOrg.unitCount.toString() },
                    { label: "Reviews", value: selectedOrg.reviewCount.toString() },
                    { label: "Respostas usadas", value: `${selectedOrg.responsesUsed}/${selectedOrg.responsesLimit === -1 ? "∞" : selectedOrg.responsesLimit}` },
                    { label: "Falhas de pagamento", value: selectedOrg.failedPaymentCount.toString() },
                    { label: "Criado em", value: new Date(selectedOrg.createdAt).toLocaleDateString("pt-BR") },
                    { label: "Ultimo acesso", value: new Date(selectedOrg.lastActiveAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) },
                  ].map((row) => (
                    <div key={row.label}>
                      <p className="text-muted-foreground" style={{ fontSize: "0.6875rem" }}>{row.label}</p>
                      <p style={{ fontSize: "0.875rem", fontWeight: 500 }}>{row.value}</p>
                    </div>
                  ))}
                </div>

                {selectedOrg.stripeCustomerId && (
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <p className="text-muted-foreground" style={{ fontSize: "0.6875rem" }}>Stripe Customer ID</p>
                    <div className="flex items-center gap-2">
                      <code style={{ fontSize: "0.8125rem" }}>{selectedOrg.stripeCustomerId}</code>
                      <Button variant="ghost" size="sm" className="h-6 px-2">
                        <ExternalLink className="w-3 h-3" />
                      </Button>
                    </div>
                    {selectedOrg.stripeSubscriptionId && (
                      <>
                        <p className="text-muted-foreground mt-2" style={{ fontSize: "0.6875rem" }}>Subscription ID</p>
                        <code style={{ fontSize: "0.8125rem" }}>{selectedOrg.stripeSubscriptionId}</code>
                      </>
                    )}
                  </div>
                )}
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Fechar</Button>
                </DialogClose>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Action Confirmation Dialog */}
      <Dialog open={!!actionDialog} onOpenChange={() => setActionDialog(null)}>
        <DialogContent>
          {actionDialog && (
            <>
              <DialogHeader>
                <DialogTitle>
                  {actionDialog.action === "suspend" && "Suspender organizacao"}
                  {actionDialog.action === "activate" && "Reativar organizacao"}
                  {actionDialog.action === "force_free" && "Forcar downgrade para Free"}
                </DialogTitle>
                <DialogDescription>
                  {actionDialog.action === "suspend" && (
                    <>Ao suspender <strong>{actionDialog.org.name}</strong>, todos os usuarios perderao acesso e as automacoes serao desligadas imediatamente.</>
                  )}
                  {actionDialog.action === "activate" && (
                    <>Reativar <strong>{actionDialog.org.name}</strong> restaura o acesso completo ao plano {actionDialog.org.plan.toUpperCase()}.</>
                  )}
                  {actionDialog.action === "force_free" && (
                    <>Downgrade <strong>{actionDialog.org.name}</strong> para Free. Funcionalidades do plano pago serao removidas, mas os dados serao mantidos.</>
                  )}
                </DialogDescription>
              </DialogHeader>
              <DialogFooter className="gap-2">
                <DialogClose asChild>
                  <Button variant="outline">Cancelar</Button>
                </DialogClose>
                <Button
                  variant={actionDialog.action === "suspend" ? "destructive" : "default"}
                  onClick={handleAction}
                >
                  {actionDialog.action === "suspend" && "Suspender"}
                  {actionDialog.action === "activate" && "Reativar"}
                  {actionDialog.action === "force_free" && "Forcar Free"}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
