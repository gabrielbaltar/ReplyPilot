import { useState } from "react";
import { CreditCard, DollarSign, AlertTriangle, CheckCircle2, Settings, Zap, Users, Shield, ExternalLink, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Switch } from "../ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Separator } from "../ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from "../ui/dialog";
import { planConfigs, stripeConfig, adminAutomationConfig, adminOrgs, type PlanConfig, type StripeConfig, type AdminAutomationConfig } from "../../data/admin-mock-data";

export function AdminBillingPage() {
  const [plans, setPlans] = useState<PlanConfig[]>(planConfigs);
  const [stripe, setStripe] = useState<StripeConfig>(stripeConfig);
  const [automation, setAutomation] = useState<AdminAutomationConfig>(adminAutomationConfig);
  const [editPlan, setEditPlan] = useState<PlanConfig | null>(null);
  const [editPrice, setEditPrice] = useState({ monthly: 0, yearly: 0 });
  const [editLimits, setEditLimits] = useState({ maxUnits: 0, maxResponses: 0, maxMembers: 0 });

  const totalMRR = plans.reduce((s, p) => s + p.mrr, 0);
  const totalSubscribers = plans.reduce((s, p) => s + p.subscriberCount, 0);
  const pastDueOrgs = adminOrgs.filter((o) => o.status === "past_due");
  const suspendedOrgs = adminOrgs.filter((o) => o.status === "suspended");

  const openEditPlan = (plan: PlanConfig) => {
    setEditPlan(plan);
    setEditPrice({ monthly: plan.priceMonthly, yearly: plan.priceYearly });
    setEditLimits({ maxUnits: plan.maxUnits, maxResponses: plan.maxResponsesPerMonth, maxMembers: plan.maxTeamMembers });
  };

  const savePlan = () => {
    if (!editPlan) return;
    setPlans((prev) =>
      prev.map((p) =>
        p.id === editPlan.id
          ? { ...p, priceMonthly: editPrice.monthly, priceYearly: editPrice.yearly, maxUnits: editLimits.maxUnits, maxResponsesPerMonth: editLimits.maxResponses, maxTeamMembers: editLimits.maxMembers }
          : p
      )
    );
    setEditPlan(null);
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1>Planos & Stripe</h1>
        <p className="text-muted-foreground" style={{ fontSize: "0.875rem" }}>
          Configure planos, precos e integracoes de pagamento
        </p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <DollarSign className="w-5 h-5 text-green-500 mb-2" />
            <p className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>MRR Total</p>
            <p style={{ fontSize: "1.5rem", fontWeight: 600 }}>R${totalMRR}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <Users className="w-5 h-5 text-blue-500 mb-2" />
            <p className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>Assinantes pagos</p>
            <p style={{ fontSize: "1.5rem", fontWeight: 600 }}>{totalSubscribers}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <AlertTriangle className="w-5 h-5 text-amber-500 mb-2" />
            <p className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>Pagamento pendente</p>
            <p style={{ fontSize: "1.5rem", fontWeight: 600 }}>{pastDueOrgs.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <Shield className="w-5 h-5 text-red-500 mb-2" />
            <p className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>Suspensos (billing)</p>
            <p style={{ fontSize: "1.5rem", fontWeight: 600 }}>{suspendedOrgs.length}</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="plans">
        <TabsList>
          <TabsTrigger value="plans" className="gap-1.5"><CreditCard className="w-3.5 h-3.5" /> Planos</TabsTrigger>
          <TabsTrigger value="stripe" className="gap-1.5"><Zap className="w-3.5 h-3.5" /> Stripe</TabsTrigger>
          <TabsTrigger value="automation" className="gap-1.5"><Settings className="w-3.5 h-3.5" /> Automacao</TabsTrigger>
        </TabsList>

        {/* Plans Tab */}
        <TabsContent value="plans" className="mt-4 space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            {plans.map((plan) => (
              <Card key={plan.id} className={`${!plan.isActive ? "opacity-50" : ""}`}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle style={{ fontSize: "1rem" }}>{plan.name}</CardTitle>
                    <Switch
                      checked={plan.isActive}
                      onCheckedChange={(v) => setPlans((prev) => prev.map((p) => (p.id === plan.id ? { ...p, isActive: v } : p)))}
                    />
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex items-baseline gap-1">
                      <span style={{ fontSize: "2rem", fontWeight: 700 }}>R${plan.priceMonthly}</span>
                      <span className="text-muted-foreground" style={{ fontSize: "0.8125rem" }}>/mes</span>
                    </div>
                    {plan.priceYearly > 0 && (
                      <p className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>
                        ou R${plan.priceYearly}/ano ({Math.round((1 - plan.priceYearly / (plan.priceMonthly * 12)) * 100)}% desconto)
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between" style={{ fontSize: "0.8125rem" }}>
                      <span className="text-muted-foreground">Unidades max</span>
                      <span style={{ fontWeight: 500 }}>{plan.maxUnits === -1 ? "Ilimitado" : plan.maxUnits}</span>
                    </div>
                    <div className="flex justify-between" style={{ fontSize: "0.8125rem" }}>
                      <span className="text-muted-foreground">Respostas/mes</span>
                      <span style={{ fontWeight: 500 }}>{plan.maxResponsesPerMonth === -1 ? "Ilimitado" : plan.maxResponsesPerMonth}</span>
                    </div>
                    <div className="flex justify-between" style={{ fontSize: "0.8125rem" }}>
                      <span className="text-muted-foreground">Membros equipe</span>
                      <span style={{ fontWeight: 500 }}>{plan.maxTeamMembers === -1 ? "Ilimitado" : plan.maxTeamMembers}</span>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex justify-between items-center" style={{ fontSize: "0.8125rem" }}>
                    <span className="text-muted-foreground">{plan.subscriberCount} assinantes</span>
                    <span style={{ fontWeight: 500 }}>MRR: R${plan.mrr}</span>
                  </div>

                  {plan.stripePriceIdMonthly && (
                    <div className="p-2 bg-muted/50 rounded-lg">
                      <p className="text-muted-foreground" style={{ fontSize: "0.625rem" }}>Stripe Price IDs</p>
                      <code style={{ fontSize: "0.6875rem" }}>{plan.stripePriceIdMonthly}</code>
                    </div>
                  )}

                  <Button variant="outline" size="sm" className="w-full" onClick={() => openEditPlan(plan)} style={{ fontSize: "0.8125rem" }}>
                    Editar plano
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Stripe Tab */}
        <TabsContent value="stripe" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle style={{ fontSize: "0.9375rem" }} className="flex items-center gap-2">
                <Zap className="w-4 h-4" /> Configuracao Stripe
              </CardTitle>
              <CardDescription>Configure sua integracao com o Stripe para cobrar clientes automaticamente</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center gap-3 p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <p className="text-amber-800 dark:text-amber-300" style={{ fontSize: "0.8125rem" }}>
                  Stripe nao esta configurado. Insira suas credenciais abaixo para ativar cobrancas.
                </p>
              </div>

              <div className="grid gap-4">
                <div>
                  <label style={{ fontSize: "0.8125rem" }}>Publishable Key</label>
                  <Input className="mt-1 font-mono" value={stripe.publishableKey} onChange={(e) => setStripe({ ...stripe, publishableKey: e.target.value })} placeholder="pk_live_..." />
                </div>
                <div>
                  <label style={{ fontSize: "0.8125rem" }}>Secret Key</label>
                  <Input className="mt-1 font-mono" type="password" placeholder="sk_live_..." />
                  <p className="text-muted-foreground mt-1" style={{ fontSize: "0.6875rem" }}>
                    Armazenada como variavel de ambiente segura (STRIPE_SECRET_KEY) no Supabase Edge Functions
                  </p>
                </div>
                <div>
                  <label style={{ fontSize: "0.8125rem" }}>Webhook Signing Secret</label>
                  <Input className="mt-1 font-mono" type="password" placeholder="whsec_..." />
                </div>
                <div>
                  <label style={{ fontSize: "0.8125rem" }}>Webhook URL</label>
                  <Input className="mt-1 font-mono" value={stripe.webhookUrl} readOnly />
                  <p className="text-muted-foreground mt-1" style={{ fontSize: "0.6875rem" }}>
                    Configure este URL no Dashboard do Stripe → Webhooks
                  </p>
                </div>
              </div>

              <Separator />

              <div>
                <p style={{ fontSize: "0.875rem", fontWeight: 500 }} className="mb-3">Eventos webhook necessarios</p>
                <div className="grid sm:grid-cols-2 gap-2">
                  {[
                    "checkout.session.completed",
                    "customer.subscription.created",
                    "customer.subscription.updated",
                    "customer.subscription.deleted",
                    "invoice.paid",
                    "invoice.payment_failed",
                    "invoice.payment_action_required",
                    "customer.subscription.trial_will_end",
                  ].map((event) => (
                    <div key={event} className="flex items-center gap-2 p-2 bg-muted/30 rounded">
                      <CheckCircle2 className="w-3 h-3 text-green-500 shrink-0" />
                      <code style={{ fontSize: "0.6875rem" }}>{event}</code>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div>
                  <p style={{ fontWeight: 500, fontSize: "0.875rem" }}>Modo Live</p>
                  <p className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>
                    Ative para cobrar clientes reais. Mantenha desligado para testes.
                  </p>
                </div>
                <Switch checked={stripe.liveMode} onCheckedChange={(v) => setStripe({ ...stripe, liveMode: v })} />
              </div>

              <Button className="gap-1.5">
                <CreditCard className="w-4 h-4" /> Salvar configuracao Stripe
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Automation Tab */}
        <TabsContent value="automation" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle style={{ fontSize: "0.9375rem" }}>Automacao de cobranca e suspensao</CardTitle>
              <CardDescription>Configure regras automaticas para lidar com inadimplencia</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Auto Suspend */}
              <div className="p-4 border border-border rounded-lg space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p style={{ fontWeight: 500 }}>Auto-suspensao por inadimplencia</p>
                    <p className="text-muted-foreground" style={{ fontSize: "0.8125rem" }}>
                      Suspende a conta automaticamente apos falhas consecutivas de pagamento
                    </p>
                  </div>
                  <Switch
                    checked={automation.autoSuspendEnabled}
                    onCheckedChange={(v) => setAutomation({ ...automation, autoSuspendEnabled: v })}
                  />
                </div>

                {automation.autoSuspendEnabled && (
                  <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-border">
                    <div>
                      <label style={{ fontSize: "0.8125rem" }}>Suspender apos N falhas de pagamento</label>
                      <Input
                        type="number"
                        className="mt-1"
                        value={automation.autoSuspendAfterFailedPayments}
                        onChange={(e) => setAutomation({ ...automation, autoSuspendAfterFailedPayments: Number(e.target.value) })}
                        min={1}
                        max={10}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: "0.8125rem" }}>Periodo de graca (dias)</label>
                      <Input
                        type="number"
                        className="mt-1"
                        value={automation.gracePeriodDays}
                        onChange={(e) => setAutomation({ ...automation, gracePeriodDays: Number(e.target.value) })}
                        min={0}
                        max={30}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Dunning */}
              <div className="p-4 border border-border rounded-lg space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p style={{ fontWeight: 500 }}>Emails de cobranca (Dunning)</p>
                    <p className="text-muted-foreground" style={{ fontSize: "0.8125rem" }}>
                      Envia emails automaticos quando o pagamento falha
                    </p>
                  </div>
                  <Switch
                    checked={automation.dunningEnabled}
                    onCheckedChange={(v) => setAutomation({ ...automation, dunningEnabled: v })}
                  />
                </div>

                {automation.dunningEnabled && (
                  <div className="pt-3 border-t border-border">
                    <p className="text-muted-foreground mb-2" style={{ fontSize: "0.75rem" }}>Cronograma de envio (apos falha de pagamento):</p>
                    <div className="flex flex-wrap gap-2">
                      {[1, 3, 7, 14].map((day) => (
                        <div key={day} className="flex items-center gap-2 px-3 py-2 bg-muted/50 rounded-lg">
                          <Clock className="w-3 h-3 text-muted-foreground" />
                          <span style={{ fontSize: "0.8125rem" }}>Dia {day}</span>
                          <span className="text-muted-foreground" style={{ fontSize: "0.6875rem" }}>
                            {day === 1 ? "(Aviso gentil)" : day === 3 ? "(Lembrete)" : day === 7 ? "(Ultimo aviso)" : "(Pre-suspensao)"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Auto downgrade */}
              <div className="p-4 border border-border rounded-lg space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p style={{ fontWeight: 500 }}>Auto-downgrade para Free</p>
                    <p className="text-muted-foreground" style={{ fontSize: "0.8125rem" }}>
                      Apos periodo de suspensao, faz downgrade para plano Free (mantendo dados)
                    </p>
                  </div>
                  <Switch
                    checked={automation.autoDowngradeToFree}
                    onCheckedChange={(v) => setAutomation({ ...automation, autoDowngradeToFree: v })}
                  />
                </div>

                {automation.autoDowngradeToFree && (
                  <div className="pt-3 border-t border-border">
                    <label style={{ fontSize: "0.8125rem" }}>Downgrade apos N dias de suspensao</label>
                    <Input
                      type="number"
                      className="mt-1 max-w-[200px]"
                      value={automation.autoDowngradeAfterDays}
                      onChange={(e) => setAutomation({ ...automation, autoDowngradeAfterDays: Number(e.target.value) })}
                      min={1}
                      max={90}
                    />
                  </div>
                )}
              </div>

              {/* Trial */}
              <div className="p-4 border border-border rounded-lg space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p style={{ fontWeight: 500 }}>Periodo de trial</p>
                    <p className="text-muted-foreground" style={{ fontSize: "0.8125rem" }}>
                      Novos usuarios ganham acesso ao plano Pro por um periodo limitado
                    </p>
                  </div>
                  <Switch
                    checked={automation.trialAutoConvert}
                    onCheckedChange={(v) => setAutomation({ ...automation, trialAutoConvert: v })}
                  />
                </div>

                <div className="pt-3 border-t border-border">
                  <label style={{ fontSize: "0.8125rem" }}>Duracao do trial (dias)</label>
                  <Input
                    type="number"
                    className="mt-1 max-w-[200px]"
                    value={automation.trialDurationDays}
                    onChange={(e) => setAutomation({ ...automation, trialDurationDays: Number(e.target.value) })}
                    min={7}
                    max={30}
                  />
                  <p className="text-muted-foreground mt-1" style={{ fontSize: "0.6875rem" }}>
                    Apos o trial, converte automaticamente para Free se nao assinar.
                  </p>
                </div>
              </div>

              {/* Summary */}
              <div className="p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <p style={{ fontSize: "0.875rem", fontWeight: 500 }} className="text-blue-800 dark:text-blue-300 mb-2">Fluxo automatizado de inadimplencia:</p>
                <div className="flex flex-wrap items-center gap-2" style={{ fontSize: "0.75rem" }}>
                  {[
                    { label: "Falha pag.", color: "bg-amber-200 dark:bg-amber-800" },
                    { label: "→" },
                    { label: `Email (D1, D3, D7)`, color: "bg-blue-200 dark:bg-blue-800" },
                    { label: "→" },
                    { label: `Suspensao (${automation.autoSuspendAfterFailedPayments}x falhas)`, color: "bg-red-200 dark:bg-red-800" },
                    { label: "→" },
                    { label: `Downgrade Free (D${automation.autoDowngradeAfterDays})`, color: "bg-gray-200 dark:bg-gray-700" },
                  ].map((step, i) =>
                    step.color ? (
                      <span key={i} className={`${step.color} px-2 py-1 rounded`}>{step.label}</span>
                    ) : (
                      <span key={i} className="text-muted-foreground">{step.label}</span>
                    )
                  )}
                </div>
              </div>

              <Button>Salvar configuracoes de automacao</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Plan Dialog */}
      <Dialog open={!!editPlan} onOpenChange={() => setEditPlan(null)}>
        <DialogContent>
          {editPlan && (
            <>
              <DialogHeader>
                <DialogTitle>Editar plano {editPlan.name}</DialogTitle>
                <DialogDescription>Altere precos e limites deste plano</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label style={{ fontSize: "0.8125rem" }}>Preco mensal (R$)</label>
                    <Input type="number" className="mt-1" value={editPrice.monthly} onChange={(e) => setEditPrice({ ...editPrice, monthly: Number(e.target.value) })} />
                  </div>
                  <div>
                    <label style={{ fontSize: "0.8125rem" }}>Preco anual (R$)</label>
                    <Input type="number" className="mt-1" value={editPrice.yearly} onChange={(e) => setEditPrice({ ...editPrice, yearly: Number(e.target.value) })} />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label style={{ fontSize: "0.8125rem" }}>Max unidades</label>
                    <Input type="number" className="mt-1" value={editLimits.maxUnits} onChange={(e) => setEditLimits({ ...editLimits, maxUnits: Number(e.target.value) })} />
                    <p className="text-muted-foreground" style={{ fontSize: "0.625rem" }}>-1 = ilimitado</p>
                  </div>
                  <div>
                    <label style={{ fontSize: "0.8125rem" }}>Max respostas/mes</label>
                    <Input type="number" className="mt-1" value={editLimits.maxResponses} onChange={(e) => setEditLimits({ ...editLimits, maxResponses: Number(e.target.value) })} />
                  </div>
                  <div>
                    <label style={{ fontSize: "0.8125rem" }}>Max membros</label>
                    <Input type="number" className="mt-1" value={editLimits.maxMembers} onChange={(e) => setEditLimits({ ...editLimits, maxMembers: Number(e.target.value) })} />
                  </div>
                </div>
              </div>
              <DialogFooter className="gap-2">
                <DialogClose asChild>
                  <Button variant="outline">Cancelar</Button>
                </DialogClose>
                <Button onClick={savePlan}>Salvar alteracoes</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
