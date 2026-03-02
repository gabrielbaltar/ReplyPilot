// =============================================================================
// ADMIN MOCK DATA - ReplyPilot Owner Portal
// =============================================================================

export type OrgStatus = "active" | "suspended" | "past_due" | "canceled" | "trial";
export type UserStatus = "active" | "suspended" | "invited" | "deactivated";
export type PlanId = "free" | "pro" | "business";
export type AIProvider = "openai" | "anthropic" | "google" | "groq";

// ---- ORGANIZATIONS ----
export interface AdminOrg {
  id: string;
  name: string;
  slug: string;
  plan: PlanId;
  status: OrgStatus;
  ownerName: string;
  ownerEmail: string;
  memberCount: number;
  unitCount: number;
  reviewCount: number;
  responsesUsed: number;
  responsesLimit: number;
  mrr: number;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  trialEndsAt: string | null;
  lastPaymentAt: string | null;
  lastPaymentStatus: "succeeded" | "failed" | "pending" | null;
  failedPaymentCount: number;
  createdAt: string;
  lastActiveAt: string;
}

export const adminOrgs: AdminOrg[] = [
  {
    id: "org-1", name: "Clinica Saude Plena", slug: "saude-plena", plan: "pro", status: "active",
    ownerName: "Dr. Paulo Pereira", ownerEmail: "paulo@saudeplena.com",
    memberCount: 3, unitCount: 3, reviewCount: 307, responsesUsed: 284, responsesLimit: 500,
    mrr: 97, stripeCustomerId: "cus_RpL1a2b3c4", stripeSubscriptionId: "sub_RpL5e6f7g8",
    trialEndsAt: null, lastPaymentAt: "2026-03-01T03:00:00Z", lastPaymentStatus: "succeeded",
    failedPaymentCount: 0, createdAt: "2026-01-15T10:00:00Z", lastActiveAt: "2026-03-02T14:30:00Z",
  },
  {
    id: "org-2", name: "Restaurante Sabor Mineiro", slug: "sabor-mineiro", plan: "business", status: "active",
    ownerName: "Marina Costa", ownerEmail: "marina@sabormineiro.com",
    memberCount: 5, unitCount: 8, reviewCount: 1243, responsesUsed: 987, responsesLimit: -1,
    mrr: 247, stripeCustomerId: "cus_RpL9a0b1c2", stripeSubscriptionId: "sub_RpL3d4e5f6",
    trialEndsAt: null, lastPaymentAt: "2026-03-01T03:00:00Z", lastPaymentStatus: "succeeded",
    failedPaymentCount: 0, createdAt: "2025-11-20T08:00:00Z", lastActiveAt: "2026-03-02T16:45:00Z",
  },
  {
    id: "org-3", name: "Studio Bella Estetica", slug: "bella-estetica", plan: "pro", status: "past_due",
    ownerName: "Carla Mendes", ownerEmail: "carla@bellaestetica.com",
    memberCount: 2, unitCount: 2, reviewCount: 89, responsesUsed: 156, responsesLimit: 500,
    mrr: 97, stripeCustomerId: "cus_RpL7g8h9i0", stripeSubscriptionId: "sub_RpLj1k2l3m4",
    trialEndsAt: null, lastPaymentAt: "2026-02-01T03:00:00Z", lastPaymentStatus: "failed",
    failedPaymentCount: 2, createdAt: "2026-01-05T12:00:00Z", lastActiveAt: "2026-03-01T09:00:00Z",
  },
  {
    id: "org-4", name: "Imobiliaria Horizonte", slug: "horizonte", plan: "free", status: "active",
    ownerName: "Ricardo Alves", ownerEmail: "ricardo@horizonteimob.com",
    memberCount: 1, unitCount: 1, reviewCount: 23, responsesUsed: 42, responsesLimit: 50,
    mrr: 0, stripeCustomerId: null, stripeSubscriptionId: null,
    trialEndsAt: null, lastPaymentAt: null, lastPaymentStatus: null,
    failedPaymentCount: 0, createdAt: "2026-02-20T14:00:00Z", lastActiveAt: "2026-03-02T11:00:00Z",
  },
  {
    id: "org-5", name: "Pet Shop Amigo Fiel", slug: "amigo-fiel", plan: "pro", status: "active",
    ownerName: "Juliana Rocha", ownerEmail: "juliana@amigofiel.vet",
    memberCount: 4, unitCount: 3, reviewCount: 456, responsesUsed: 321, responsesLimit: 500,
    mrr: 97, stripeCustomerId: "cus_RpLn5o6p7q8", stripeSubscriptionId: "sub_RpLr9s0t1u2",
    trialEndsAt: null, lastPaymentAt: "2026-03-01T03:00:00Z", lastPaymentStatus: "succeeded",
    failedPaymentCount: 0, createdAt: "2025-12-10T16:00:00Z", lastActiveAt: "2026-03-02T13:15:00Z",
  },
  {
    id: "org-6", name: "Autoescola Volante Seguro", slug: "volante-seguro", plan: "pro", status: "suspended",
    ownerName: "Fernando Lima", ownerEmail: "fernando@volanteseguro.com",
    memberCount: 2, unitCount: 2, reviewCount: 67, responsesUsed: 78, responsesLimit: 500,
    mrr: 0, stripeCustomerId: "cus_RpLv3w4x5y6", stripeSubscriptionId: "sub_RpLz7a8b9c0",
    trialEndsAt: null, lastPaymentAt: "2026-01-01T03:00:00Z", lastPaymentStatus: "failed",
    failedPaymentCount: 3, createdAt: "2025-12-01T10:00:00Z", lastActiveAt: "2026-02-15T08:00:00Z",
  },
  {
    id: "org-7", name: "Academia FitPower", slug: "fitpower", plan: "free", status: "trial",
    ownerName: "Diego Santos", ownerEmail: "diego@fitpower.com",
    memberCount: 1, unitCount: 1, reviewCount: 5, responsesUsed: 8, responsesLimit: 50,
    mrr: 0, stripeCustomerId: null, stripeSubscriptionId: null,
    trialEndsAt: "2026-03-15T00:00:00Z", lastPaymentAt: null, lastPaymentStatus: null,
    failedPaymentCount: 0, createdAt: "2026-03-01T09:00:00Z", lastActiveAt: "2026-03-02T10:00:00Z",
  },
  {
    id: "org-8", name: "Consultorio Dr. Marcos", slug: "dr-marcos", plan: "pro", status: "canceled",
    ownerName: "Dr. Marcos Vieira", ownerEmail: "marcos@drmarcos.med",
    memberCount: 1, unitCount: 1, reviewCount: 34, responsesUsed: 0, responsesLimit: 500,
    mrr: 0, stripeCustomerId: "cus_RpLd1e2f3g4", stripeSubscriptionId: null,
    trialEndsAt: null, lastPaymentAt: "2026-02-01T03:00:00Z", lastPaymentStatus: "succeeded",
    failedPaymentCount: 0, createdAt: "2025-10-15T10:00:00Z", lastActiveAt: "2026-02-10T14:00:00Z",
  },
  {
    id: "org-9", name: "Loja Virtual TechBR", slug: "techbr", plan: "business", status: "active",
    ownerName: "Patricia Ferreira", ownerEmail: "patricia@techbr.store",
    memberCount: 6, unitCount: 12, reviewCount: 2341, responsesUsed: 1876, responsesLimit: -1,
    mrr: 247, stripeCustomerId: "cus_RpLh5i6j7k8", stripeSubscriptionId: "sub_RpLl9m0n1o2",
    trialEndsAt: null, lastPaymentAt: "2026-03-01T03:00:00Z", lastPaymentStatus: "succeeded",
    failedPaymentCount: 0, createdAt: "2025-09-01T08:00:00Z", lastActiveAt: "2026-03-02T17:00:00Z",
  },
  {
    id: "org-10", name: "Padaria Pao Quente", slug: "pao-quente", plan: "free", status: "active",
    ownerName: "Maria Fernanda", ownerEmail: "maria@paoquente.com",
    memberCount: 1, unitCount: 1, reviewCount: 18, responsesUsed: 31, responsesLimit: 50,
    mrr: 0, stripeCustomerId: null, stripeSubscriptionId: null,
    trialEndsAt: null, lastPaymentAt: null, lastPaymentStatus: null,
    failedPaymentCount: 0, createdAt: "2026-02-10T11:00:00Z", lastActiveAt: "2026-03-02T07:30:00Z",
  },
];

// ---- FEATURE FLAGS ----
export interface FeatureFlag {
  id: string;
  key: string;
  name: string;
  description: string;
  enabled: boolean;
  enabledPlans: PlanId[];
  category: "ai" | "core" | "integration" | "billing" | "experimental";
  costImpact: "none" | "low" | "medium" | "high";
  costPerUse?: string;
  isKillSwitch?: boolean;
}

export const featureFlags: FeatureFlag[] = [
  {
    id: "ff-1", key: "ai_response_generation", name: "Geracao de respostas IA",
    description: "Permite gerar respostas automaticas via IA para reviews de clientes",
    enabled: true, enabledPlans: ["free", "pro", "business"], category: "ai",
    costImpact: "high", costPerUse: "~$0.003/resposta (GPT-4o-mini) | ~$0.02/resposta (GPT-4o)",
  },
  {
    id: "ff-2", key: "ai_sentiment_analysis", name: "Analise de sentimento IA",
    description: "Classifica reviews automaticamente em positivo, negativo ou neutro",
    enabled: true, enabledPlans: ["free", "pro", "business"], category: "ai",
    costImpact: "medium", costPerUse: "~$0.001/review",
  },
  {
    id: "ff-3", key: "ai_ab_variations", name: "Variacoes A/B/C de respostas",
    description: "Gera 3 variacoes de resposta para cada review (triplica custo de IA)",
    enabled: true, enabledPlans: ["pro", "business"], category: "ai",
    costImpact: "high", costPerUse: "3x custo base por review",
  },
  {
    id: "ff-4", key: "ai_theme_extraction", name: "Extracao de temas IA",
    description: "Extrai temas/topicos automaticamente de cada review",
    enabled: true, enabledPlans: ["pro", "business"], category: "ai",
    costImpact: "medium", costPerUse: "~$0.001/review",
  },
  {
    id: "ff-5", key: "ai_risk_scoring", name: "Score de risco IA",
    description: "Classifica reviews por nivel de risco (low/medium/high) para priorizar atencao",
    enabled: true, enabledPlans: ["pro", "business"], category: "ai",
    costImpact: "low", costPerUse: "~$0.0005/review",
  },
  {
    id: "ff-6", key: "auto_publish", name: "Auto-publicacao de respostas",
    description: "Publica respostas aprovadas diretamente no Google/iFood sem intervencao manual",
    enabled: true, enabledPlans: ["pro", "business"], category: "core",
    costImpact: "none",
  },
  {
    id: "ff-7", key: "brand_voice_advanced", name: "Brand Voice avancado",
    description: "Configuracoes avancadas de tom, formalidade, emojis e assinatura customizada",
    enabled: true, enabledPlans: ["pro", "business"], category: "core",
    costImpact: "none",
  },
  {
    id: "ff-8", key: "analytics_advanced", name: "Analytics avancado",
    description: "Dashboard com metricas detalhadas, graficos de tendencia e export CSV",
    enabled: true, enabledPlans: ["pro", "business"], category: "core",
    costImpact: "none",
  },
  {
    id: "ff-9", key: "audit_logs", name: "Audit Logs",
    description: "Registro completo de todas as acoes realizadas na plataforma",
    enabled: true, enabledPlans: ["pro", "business"], category: "core",
    costImpact: "none",
  },
  {
    id: "ff-10", key: "google_integration", name: "Integracao Google Business",
    description: "Sincronizacao de reviews e publicacao de respostas via Google Business API",
    enabled: true, enabledPlans: ["free", "pro", "business"], category: "integration",
    costImpact: "none",
  },
  {
    id: "ff-11", key: "ifood_integration", name: "Integracao iFood",
    description: "Sincronizacao de reviews do iFood (beta)",
    enabled: false, enabledPlans: ["business"], category: "integration",
    costImpact: "none",
  },
  {
    id: "ff-12", key: "playstore_integration", name: "Integracao Play Store",
    description: "Sincronizacao de reviews da Google Play Store (beta)",
    enabled: false, enabledPlans: ["business"], category: "integration",
    costImpact: "none",
  },
  {
    id: "ff-13", key: "stripe_billing", name: "Cobranca via Stripe",
    description: "Sistema de pagamento e assinatura via Stripe",
    enabled: true, enabledPlans: ["free", "pro", "business"], category: "billing",
    costImpact: "none",
  },
  {
    id: "ff-14", key: "api_access", name: "API Access",
    description: "Acesso a API REST para integracoes externas (em desenvolvimento)",
    enabled: false, enabledPlans: ["business"], category: "experimental",
    costImpact: "none",
  },
  {
    id: "ff-15", key: "kill_switch_all_ai", name: "KILL SWITCH - Desligar toda IA",
    description: "Desliga TODAS as funcoes de IA imediatamente. Usar apenas em emergencia (custo disparando, provedor fora do ar, etc).",
    enabled: false, enabledPlans: [], category: "ai",
    costImpact: "none", isKillSwitch: true,
  },
  {
    id: "ff-16", key: "webhooks", name: "Webhooks",
    description: "Envio de eventos via webhook para integracao com sistemas externos",
    enabled: false, enabledPlans: ["business"], category: "experimental",
    costImpact: "low",
  },
];

// ---- AI PROVIDERS ----
export interface AIProviderConfig {
  id: string;
  provider: AIProvider;
  displayName: string;
  model: string;
  enabled: boolean;
  isPrimary: boolean;
  isFallback: boolean;
  priority: number;
  apiKeyConfigured: boolean;
  costPer1kTokensInput: number;
  costPer1kTokensOutput: number;
  avgLatencyMs: number;
  uptime30d: number;
  requestsToday: number;
  requestsMonth: number;
  errorsToday: number;
  totalCostToday: number;
  totalCostMonth: number;
  maxRpm: number;
  status: "healthy" | "degraded" | "down" | "unconfigured";
  lastErrorAt: string | null;
  lastError: string | null;
}

export const aiProviders: AIProviderConfig[] = [
  {
    id: "ai-1", provider: "openai", displayName: "OpenAI", model: "gpt-4o-mini",
    enabled: true, isPrimary: true, isFallback: false, priority: 1,
    apiKeyConfigured: true,
    costPer1kTokensInput: 0.00015, costPer1kTokensOutput: 0.0006,
    avgLatencyMs: 820, uptime30d: 99.7,
    requestsToday: 342, requestsMonth: 8456,
    errorsToday: 2, totalCostToday: 4.28, totalCostMonth: 98.50,
    maxRpm: 500, status: "healthy", lastErrorAt: "2026-03-02T06:15:00Z",
    lastError: "Rate limit exceeded (429)",
  },
  {
    id: "ai-2", provider: "openai", displayName: "OpenAI", model: "gpt-4o",
    enabled: true, isPrimary: false, isFallback: false, priority: 3,
    apiKeyConfigured: true,
    costPer1kTokensInput: 0.0025, costPer1kTokensOutput: 0.01,
    avgLatencyMs: 1450, uptime30d: 99.5,
    requestsToday: 18, requestsMonth: 230,
    errorsToday: 0, totalCostToday: 1.12, totalCostMonth: 28.75,
    maxRpm: 200, status: "healthy", lastErrorAt: null, lastError: null,
  },
  {
    id: "ai-3", provider: "anthropic", displayName: "Anthropic", model: "claude-3.5-haiku",
    enabled: true, isPrimary: false, isFallback: true, priority: 2,
    apiKeyConfigured: true,
    costPer1kTokensInput: 0.0008, costPer1kTokensOutput: 0.004,
    avgLatencyMs: 950, uptime30d: 99.9,
    requestsToday: 45, requestsMonth: 1200,
    errorsToday: 0, totalCostToday: 0.89, totalCostMonth: 23.40,
    maxRpm: 400, status: "healthy", lastErrorAt: null, lastError: null,
  },
  {
    id: "ai-4", provider: "google", displayName: "Google", model: "gemini-2.0-flash",
    enabled: false, isPrimary: false, isFallback: false, priority: 4,
    apiKeyConfigured: true,
    costPer1kTokensInput: 0.0001, costPer1kTokensOutput: 0.0004,
    avgLatencyMs: 600, uptime30d: 99.2,
    requestsToday: 0, requestsMonth: 0,
    errorsToday: 0, totalCostToday: 0, totalCostMonth: 0,
    maxRpm: 1000, status: "healthy", lastErrorAt: null, lastError: null,
  },
  {
    id: "ai-5", provider: "groq", displayName: "Groq", model: "llama-3.3-70b",
    enabled: false, isPrimary: false, isFallback: false, priority: 5,
    apiKeyConfigured: false,
    costPer1kTokensInput: 0.00006, costPer1kTokensOutput: 0.00006,
    avgLatencyMs: 180, uptime30d: 97.8,
    requestsToday: 0, requestsMonth: 0,
    errorsToday: 0, totalCostToday: 0, totalCostMonth: 0,
    maxRpm: 30, status: "unconfigured", lastErrorAt: null, lastError: null,
  },
];

// ---- PLANS CONFIG (Stripe-ready) ----
export interface PlanConfig {
  id: PlanId;
  name: string;
  stripePriceIdMonthly: string | null;
  stripePriceIdYearly: string | null;
  priceMonthly: number;
  priceYearly: number;
  maxUnits: number;
  maxResponsesPerMonth: number;
  maxTeamMembers: number;
  features: string[];
  isActive: boolean;
  subscriberCount: number;
  mrr: number;
}

export const planConfigs: PlanConfig[] = [
  {
    id: "free", name: "Free",
    stripePriceIdMonthly: null, stripePriceIdYearly: null,
    priceMonthly: 0, priceYearly: 0,
    maxUnits: 1, maxResponsesPerMonth: 50, maxTeamMembers: 1,
    features: ["google_integration", "ai_response_generation", "ai_sentiment_analysis"],
    isActive: true, subscriberCount: 3, mrr: 0,
  },
  {
    id: "pro", name: "Pro",
    stripePriceIdMonthly: "price_RpL_pro_monthly", stripePriceIdYearly: "price_RpL_pro_yearly",
    priceMonthly: 97, priceYearly: 970,
    maxUnits: 5, maxResponsesPerMonth: 500, maxTeamMembers: 5,
    features: ["google_integration", "ai_response_generation", "ai_sentiment_analysis", "ai_ab_variations", "ai_theme_extraction", "ai_risk_scoring", "auto_publish", "brand_voice_advanced", "analytics_advanced", "audit_logs"],
    isActive: true, subscriberCount: 4, mrr: 388,
  },
  {
    id: "business", name: "Business",
    stripePriceIdMonthly: "price_RpL_biz_monthly", stripePriceIdYearly: "price_RpL_biz_yearly",
    priceMonthly: 247, priceYearly: 2470,
    maxUnits: -1, maxResponsesPerMonth: -1, maxTeamMembers: -1,
    features: ["google_integration", "ifood_integration", "playstore_integration", "ai_response_generation", "ai_sentiment_analysis", "ai_ab_variations", "ai_theme_extraction", "ai_risk_scoring", "auto_publish", "brand_voice_advanced", "analytics_advanced", "audit_logs", "api_access", "webhooks"],
    isActive: true, subscriberCount: 2, mrr: 494,
  },
];

// ---- ADMIN METRICS ----
export interface AdminMetrics {
  totalOrgs: number;
  activeOrgs: number;
  totalUsers: number;
  mrr: number;
  arr: number;
  churnRate: number;
  avgRevenuePerUser: number;
  totalReviewsProcessed: number;
  totalResponsesGenerated: number;
  aiCostToday: number;
  aiCostMonth: number;
  aiCostBudgetMonth: number;
  freeOrgs: number;
  proOrgs: number;
  businessOrgs: number;
  trialOrgs: number;
  pastDueOrgs: number;
  suspendedOrgs: number;
  canceledOrgs: number;
  newOrgsThisMonth: number;
  conversionRate: number;
  mrrGrowth: number;
}

export const adminMetrics: AdminMetrics = {
  totalOrgs: 10,
  activeOrgs: 7,
  totalUsers: 26,
  mrr: 882,
  arr: 10584,
  churnRate: 3.2,
  avgRevenuePerUser: 33.92,
  totalReviewsProcessed: 4589,
  totalResponsesGenerated: 3756,
  aiCostToday: 6.29,
  aiCostMonth: 150.65,
  aiCostBudgetMonth: 300,
  freeOrgs: 3,
  proOrgs: 4,
  businessOrgs: 2,
  trialOrgs: 1,
  pastDueOrgs: 1,
  suspendedOrgs: 1,
  canceledOrgs: 1,
  newOrgsThisMonth: 2,
  conversionRate: 60,
  mrrGrowth: 12.5,
};

// ---- ADMIN AUDIT LOGS ----
export interface AdminAuditLog {
  id: string;
  event: string;
  actor: string;
  target: string;
  type: "billing" | "user" | "feature" | "system" | "ai";
  severity: "info" | "warning" | "critical";
  timestamp: string;
}

export const adminAuditLogs: AdminAuditLog[] = [
  { id: "al-1", event: "Pagamento falhou - tentativa 2/3", actor: "Stripe Webhook", target: "Studio Bella Estetica", type: "billing", severity: "warning", timestamp: "2026-03-02T08:00:00Z" },
  { id: "al-2", event: "Organizacao suspensa automaticamente", actor: "Sistema (auto_suspend)", target: "Autoescola Volante Seguro", type: "user", severity: "critical", timestamp: "2026-03-01T03:00:00Z" },
  { id: "al-3", event: "Feature flag desabilitada: ifood_integration", actor: "Admin (voce)", target: "Sistema global", type: "feature", severity: "info", timestamp: "2026-02-28T14:30:00Z" },
  { id: "al-4", event: "AI provider fallback ativado: OpenAI -> Anthropic", actor: "Sistema (auto_fallback)", target: "Todas as orgs", type: "ai", severity: "warning", timestamp: "2026-02-27T22:15:00Z" },
  { id: "al-5", event: "Novo cadastro: Academia FitPower", actor: "Sistema", target: "Academia FitPower", type: "user", severity: "info", timestamp: "2026-03-01T09:00:00Z" },
  { id: "al-6", event: "Organizacao cancelou assinatura", actor: "Dr. Marcos Vieira", target: "Consultorio Dr. Marcos", type: "billing", severity: "warning", timestamp: "2026-02-10T14:00:00Z" },
  { id: "al-7", event: "Custo IA acima de 80% do budget mensal", actor: "Sistema (cost_alert)", target: "Budget: R$300/mes", type: "ai", severity: "warning", timestamp: "2026-03-02T12:00:00Z" },
  { id: "al-8", event: "Rate limit OpenAI atingido (429)", actor: "OpenAI API", target: "gpt-4o-mini", type: "ai", severity: "warning", timestamp: "2026-03-02T06:15:00Z" },
  { id: "al-9", event: "Plano alterado: Free -> Pro", actor: "Juliana Rocha", target: "Pet Shop Amigo Fiel", type: "billing", severity: "info", timestamp: "2026-02-25T16:00:00Z" },
  { id: "al-10", event: "API key rotacionada: Anthropic", actor: "Admin (voce)", target: "claude-3.5-haiku", type: "system", severity: "info", timestamp: "2026-02-20T10:00:00Z" },
];

// ---- STRIPE CONFIG ----
export interface StripeConfig {
  publishableKey: string;
  secretKeyConfigured: boolean;
  webhookSecretConfigured: boolean;
  webhookUrl: string;
  liveMode: boolean;
  autoSuspendAfterFailedPayments: number;
  gracePeriodDays: number;
  dunningEnabled: boolean;
  dunningEmails: number[];
}

export const stripeConfig: StripeConfig = {
  publishableKey: "pk_test_YOUR_STRIPE_KEY",
  secretKeyConfigured: false,
  webhookSecretConfigured: false,
  webhookUrl: "https://your-domain.com/api/webhooks/stripe",
  liveMode: false,
  autoSuspendAfterFailedPayments: 3,
  gracePeriodDays: 7,
  dunningEnabled: true,
  dunningEmails: [1, 3, 7],
};

// ---- AUTOMATION RULES (Admin) ----
export interface AdminAutomationConfig {
  autoSuspendEnabled: boolean;
  autoSuspendAfterDays: number;
  autoSuspendAfterFailedPayments: number;
  gracePeriodDays: number;
  dunningEnabled: boolean;
  dunningEmailSchedule: string;
  autoDowngradeToFree: boolean;
  autoDowngradeAfterDays: number;
  trialDurationDays: number;
  trialAutoConvert: boolean;
}

export const adminAutomationConfig: AdminAutomationConfig = {
  autoSuspendEnabled: true,
  autoSuspendAfterDays: 30,
  autoSuspendAfterFailedPayments: 3,
  gracePeriodDays: 7,
  dunningEnabled: true,
  dunningEmailSchedule: "Dia 1, 3 e 7 apos falha",
  autoDowngradeToFree: true,
  autoDowngradeAfterDays: 14,
  trialDurationDays: 14,
  trialAutoConvert: true,
};

// ---- MRR HISTORY (for charts) ----
export const mrrHistory = [
  { month: "Set", mrr: 247 },
  { month: "Out", mrr: 344 },
  { month: "Nov", mrr: 494 },
  { month: "Dez", mrr: 591 },
  { month: "Jan", mrr: 688 },
  { month: "Fev", mrr: 785 },
  { month: "Mar", mrr: 882 },
];

export const aiCostHistory = [
  { month: "Set", cost: 42 },
  { month: "Out", cost: 58 },
  { month: "Nov", cost: 78 },
  { month: "Dez", cost: 95 },
  { month: "Jan", cost: 112 },
  { month: "Fev", cost: 138 },
  { month: "Mar", cost: 151 },
];
