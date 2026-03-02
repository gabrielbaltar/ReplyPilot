import { useState } from "react";
import { useNavigate } from "react-router";
import { Shield, Globe, Mail, Bell, Database, Key, AlertTriangle, CheckCircle2, ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Switch } from "../ui/switch";
import { Separator } from "../ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";

export function AdminSettingsPage() {
  const navigate = useNavigate();
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [registrationOpen, setRegistrationOpen] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [costAlertThreshold, setCostAlertThreshold] = useState(80);
  const [adminEmail, setAdminEmail] = useState("admin@replypilot.com");

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-4xl">
      <div>
        <h1>Configuracoes do Sistema</h1>
        <p className="text-muted-foreground" style={{ fontSize: "0.875rem" }}>
          Configuracoes globais da plataforma ReplyPilot
        </p>
      </div>

      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general" className="gap-1.5"><Globe className="w-3.5 h-3.5" /> Geral</TabsTrigger>
          <TabsTrigger value="notifications" className="gap-1.5"><Bell className="w-3.5 h-3.5" /> Notificacoes</TabsTrigger>
          <TabsTrigger value="security" className="gap-1.5"><Shield className="w-3.5 h-3.5" /> Seguranca</TabsTrigger>
          <TabsTrigger value="infra" className="gap-1.5"><Database className="w-3.5 h-3.5" /> Infra</TabsTrigger>
        </TabsList>

        {/* General */}
        <TabsContent value="general" className="mt-4 space-y-4">
          <Card>
            <CardContent className="p-4 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <p style={{ fontWeight: 500 }}>Modo manutencao</p>
                  <p className="text-muted-foreground" style={{ fontSize: "0.8125rem" }}>
                    Exibe mensagem de manutencao para todos os usuarios (exceto admins)
                  </p>
                </div>
                <Switch checked={maintenanceMode} onCheckedChange={setMaintenanceMode} />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div>
                  <p style={{ fontWeight: 500 }}>Registro de novas contas</p>
                  <p className="text-muted-foreground" style={{ fontSize: "0.8125rem" }}>
                    Permite que novos usuarios criem conta na plataforma
                  </p>
                </div>
                <Switch checked={registrationOpen} onCheckedChange={setRegistrationOpen} />
              </div>

              <Separator />

              <div>
                <label style={{ fontSize: "0.8125rem", fontWeight: 500 }}>Email do administrador</label>
                <Input className="mt-1 max-w-sm" value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} />
                <p className="text-muted-foreground mt-1" style={{ fontSize: "0.6875rem" }}>
                  Recebe alertas criticos de sistema, billing e IA
                </p>
              </div>

              <Button>Salvar</Button>
            </CardContent>
          </Card>

          {maintenanceMode && (
            <div className="flex items-center gap-3 p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <p className="text-amber-800 dark:text-amber-300" style={{ fontSize: "0.8125rem", fontWeight: 500 }}>
                ATENCAO: O modo manutencao esta ATIVO. Todos os usuarios verao uma tela de manutencao.
              </p>
            </div>
          )}
        </TabsContent>

        {/* Notifications */}
        <TabsContent value="notifications" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle style={{ fontSize: "0.9375rem" }}>Alertas por email</CardTitle>
              <CardDescription>Configure quando receber notificacoes</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: "Pagamento falhou (qualquer org)", key: "payment_failed", enabled: true },
                { label: "Conta suspensa automaticamente", key: "auto_suspend", enabled: true },
                { label: "Novo cadastro", key: "new_signup", enabled: true },
                { label: "Custo IA acima do threshold", key: "ai_cost_alert", enabled: true },
                { label: "Provedor IA fora do ar", key: "ai_provider_down", enabled: true },
                { label: "Erro de publicacao de resposta", key: "publish_error", enabled: false },
                { label: "Organizacao cancelou assinatura", key: "churn", enabled: true },
                { label: "Trial expirando (2 dias)", key: "trial_expiring", enabled: true },
              ].map((notif) => (
                <div key={notif.key} className="flex items-center justify-between py-2">
                  <span style={{ fontSize: "0.875rem" }}>{notif.label}</span>
                  <Switch defaultChecked={notif.enabled} />
                </div>
              ))}

              <Separator />

              <div>
                <label style={{ fontSize: "0.8125rem", fontWeight: 500 }}>Threshold de alerta de custo IA (%)</label>
                <div className="flex items-center gap-3 mt-1">
                  <Input
                    type="number"
                    className="max-w-[120px]"
                    value={costAlertThreshold}
                    onChange={(e) => setCostAlertThreshold(Number(e.target.value))}
                    min={50}
                    max={100}
                  />
                  <span className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>% do budget mensal</span>
                </div>
              </div>

              <Button>Salvar preferencias</Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security */}
        <TabsContent value="security" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle style={{ fontSize: "0.9375rem" }}>Variaveis de ambiente</CardTitle>
              <CardDescription>Chaves de API e secrets armazenados de forma segura</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { key: "SUPABASE_URL", configured: false, desc: "URL do projeto Supabase" },
                { key: "SUPABASE_ANON_KEY", configured: false, desc: "Chave anonima do Supabase" },
                { key: "SUPABASE_SERVICE_ROLE_KEY", configured: false, desc: "Chave de servico (apenas backend)" },
                { key: "STRIPE_SECRET_KEY", configured: false, desc: "Chave secreta do Stripe" },
                { key: "STRIPE_WEBHOOK_SECRET", configured: false, desc: "Secret para validacao de webhooks" },
                { key: "OPENAI_API_KEY", configured: true, desc: "Chave da API OpenAI" },
                { key: "ANTHROPIC_API_KEY", configured: true, desc: "Chave da API Anthropic" },
                { key: "GOOGLE_AI_API_KEY", configured: true, desc: "Chave da API Google AI" },
                { key: "GOOGLE_OAUTH_CLIENT_ID", configured: false, desc: "OAuth para Google Business Profile" },
                { key: "GOOGLE_OAUTH_CLIENT_SECRET", configured: false, desc: "OAuth secret" },
              ].map((env) => (
                <div key={env.key} className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                  <Key className="w-4 h-4 text-muted-foreground shrink-0" />
                  <div className="flex-1 min-w-0">
                    <code style={{ fontSize: "0.8125rem" }}>{env.key}</code>
                    <p className="text-muted-foreground" style={{ fontSize: "0.6875rem" }}>{env.desc}</p>
                  </div>
                  {env.configured ? (
                    <Badge className="bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400 text-[10px] gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Configurado
                    </Badge>
                  ) : (
                    <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400 text-[10px] gap-1">
                      <AlertTriangle className="w-3 h-3" /> Pendente
                    </Badge>
                  )}
                </div>
              ))}
              <p className="text-muted-foreground" style={{ fontSize: "0.6875rem" }}>
                As chaves sao armazenadas no Supabase Vault (quando conectado) ou como environment variables no deploy.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Infrastructure */}
        <TabsContent value="infra" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle style={{ fontSize: "0.9375rem" }}>Status da infraestrutura</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { service: "Supabase Database", status: "pendente", desc: "PostgreSQL - armazenamento principal" },
                { service: "Supabase Auth", status: "pendente", desc: "Autenticacao de usuarios" },
                { service: "Supabase Edge Functions", status: "pendente", desc: "Sync reviews, webhooks, AI proxy" },
                { service: "Stripe API", status: "pendente", desc: "Processamento de pagamentos" },
                { service: "Google Business API", status: "pendente", desc: "Leitura e resposta de reviews" },
                { service: "OpenAI API", status: "operacional", desc: "Geracao de respostas IA" },
                { service: "Anthropic API", status: "operacional", desc: "Fallback de IA" },
                { service: "Google AI API", status: "operacional", desc: "Opcao economica de IA" },
              ].map((svc) => (
                <div key={svc.service} className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                  <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                    svc.status === "operacional" ? "bg-green-500" : svc.status === "pendente" ? "bg-amber-400" : "bg-red-500"
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p style={{ fontSize: "0.875rem", fontWeight: 500 }}>{svc.service}</p>
                    <p className="text-muted-foreground" style={{ fontSize: "0.6875rem" }}>{svc.desc}</p>
                  </div>
                  <Badge
                    className={`text-[10px] ${
                      svc.status === "operacional"
                        ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400"
                        : "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400"
                    }`}
                  >
                    {svc.status === "operacional" ? "Operacional" : "Pendente config"}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
