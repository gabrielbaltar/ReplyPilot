-- =============================================================================
-- ReplyPilot - Schema SQL para Supabase
-- =============================================================================
-- Execute este SQL no SQL Editor do Supabase (https://supabase.com/dashboard)
-- Ordem de execucao: copie e cole tudo de uma vez
-- =============================================================================

-- Habilitar UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================================================
-- TABELAS PRINCIPAIS
-- =============================================================================

-- Organizacoes (multi-tenant)
CREATE TABLE public.organizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'business')),
  trial_ends_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Unidades/Locais
CREATE TABLE public.units (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  address TEXT,
  google_place_id TEXT,
  connected BOOLEAN DEFAULT FALSE,
  last_sync_at TIMESTAMPTZ,
  review_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_units_org ON public.units(org_id);

-- Reviews
CREATE TABLE public.reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  unit_id UUID NOT NULL REFERENCES public.units(id) ON DELETE CASCADE,
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  author TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  text TEXT NOT NULL,
  channel TEXT NOT NULL DEFAULT 'google' CHECK (channel IN ('google', 'ifood', 'playstore')),
  status TEXT NOT NULL DEFAULT 'none' CHECK (status IN ('none', 'draft', 'approved', 'posted', 'failed')),
  sentiment TEXT CHECK (sentiment IN ('positive', 'negative', 'neutral')),
  themes TEXT[] DEFAULT '{}',
  risk_level TEXT NOT NULL DEFAULT 'low' CHECK (risk_level IN ('low', 'medium', 'high')),
  draft_response TEXT,
  posted_response TEXT,
  external_review_id TEXT,
  reviewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  responded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_reviews_org ON public.reviews(org_id);
CREATE INDEX idx_reviews_unit ON public.reviews(unit_id);
CREATE INDEX idx_reviews_status ON public.reviews(status);
CREATE INDEX idx_reviews_rating ON public.reviews(rating);
CREATE INDEX idx_reviews_channel ON public.reviews(channel);

-- Brand Voice
CREATE TABLE public.brand_voice (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID UNIQUE NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  tone TEXT NOT NULL DEFAULT 'profissional' CHECK (tone IN ('profissional', 'leve', 'premium')),
  formality INTEGER NOT NULL DEFAULT 3 CHECK (formality >= 1 AND formality <= 5),
  emoji_level INTEGER NOT NULL DEFAULT 1 CHECK (emoji_level >= 0 AND emoji_level <= 3),
  signature TEXT DEFAULT '',
  cta TEXT DEFAULT '',
  do_not_say TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Regras de Automacao
CREATE TABLE public.automation_rules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  unit_id UUID REFERENCES public.units(id) ON DELETE CASCADE,
  enabled BOOLEAN DEFAULT TRUE,
  auto_generate BOOLEAN DEFAULT TRUE,
  auto_publish BOOLEAN DEFAULT TRUE,
  min_stars_auto_publish INTEGER DEFAULT 4 CHECK (min_stars_auto_publish >= 1 AND min_stars_auto_publish <= 5),
  require_approval_max_stars INTEGER DEFAULT 3 CHECK (require_approval_max_stars >= 1 AND require_approval_max_stars <= 5),
  schedule_start TIME DEFAULT '08:00',
  schedule_end TIME DEFAULT '20:00',
  daily_limit INTEGER DEFAULT 20,
  blocked_words TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(org_id, unit_id)
);

-- Membros da Equipe
CREATE TABLE public.team_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member')),
  invited_at TIMESTAMPTZ DEFAULT NOW(),
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_team_org ON public.team_members(org_id);
CREATE UNIQUE INDEX idx_team_email_org ON public.team_members(org_id, email);

-- Audit Logs
CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  user_name TEXT NOT NULL DEFAULT 'Sistema',
  event_type TEXT NOT NULL CHECK (event_type IN ('generate', 'approve', 'publish', 'failed', 'sync', 'edit', 'settings')),
  event_description TEXT NOT NULL,
  review_id UUID REFERENCES public.reviews(id) ON DELETE SET NULL,
  review_summary TEXT DEFAULT '',
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_audit_org ON public.audit_logs(org_id);
CREATE INDEX idx_audit_created ON public.audit_logs(created_at DESC);

-- Estado do Onboarding
CREATE TABLE public.onboarding_state (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID UNIQUE NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  completed BOOLEAN DEFAULT FALSE,
  current_step INTEGER DEFAULT 0,
  google_connected BOOLEAN DEFAULT FALSE,
  units_selected TEXT[] DEFAULT '{}',
  rules_configured BOOLEAN DEFAULT FALSE,
  brand_voice_configured BOOLEAN DEFAULT FALSE,
  first_sync_done BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Bootstrap do workspace inicial ao criar/entrar usuario
CREATE OR REPLACE FUNCTION public.bootstrap_current_user()
RETURNS UUID AS $$
DECLARE
  current_user_id UUID := auth.uid();
  current_email TEXT;
  current_name TEXT;
  existing_org_id UUID;
  generated_slug TEXT;
BEGIN
  IF current_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT org_id INTO existing_org_id
  FROM public.team_members
  WHERE user_id = current_user_id
  LIMIT 1;

  IF existing_org_id IS NOT NULL THEN
    RETURN existing_org_id;
  END IF;

  SELECT email, COALESCE(raw_user_meta_data->>'name', split_part(email, '@', 1))
  INTO current_email, current_name
  FROM auth.users
  WHERE id = current_user_id;

  IF current_email IS NULL THEN
    RAISE EXCEPTION 'Auth user not found';
  END IF;

  generated_slug := regexp_replace(lower(current_name), '[^a-z0-9]+', '-', 'g');
  generated_slug := trim(both '-' from generated_slug) || '-' || right(replace(current_user_id::text, '-', ''), 8);

  INSERT INTO public.organizations (name, slug, plan, trial_ends_at)
  VALUES (
    'Workspace ' || current_name,
    generated_slug,
    'free',
    NOW() + INTERVAL '14 days'
  )
  RETURNING id INTO existing_org_id;

  INSERT INTO public.team_members (org_id, user_id, email, name, role, accepted_at)
  VALUES (existing_org_id, current_user_id, current_email, current_name, 'owner', NOW());

  INSERT INTO public.onboarding_state (org_id, completed, current_step)
  VALUES (existing_org_id, FALSE, 0)
  ON CONFLICT (org_id) DO NOTHING;

  RETURN existing_org_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth;

GRANT EXECUTE ON FUNCTION public.bootstrap_current_user() TO authenticated;

CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM set_config('request.jwt.claim.sub', NEW.id::text, true);
  PERFORM public.bootstrap_current_user();
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth;

DROP TRIGGER IF EXISTS trg_on_auth_user_created ON auth.users;
CREATE TRIGGER trg_on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- =============================================================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================================================

ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.units ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brand_voice ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.automation_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.onboarding_state ENABLE ROW LEVEL SECURITY;

-- Funcao auxiliar para verificar se usuario pertence a org
CREATE OR REPLACE FUNCTION public.user_belongs_to_org(org UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.team_members
    WHERE org_id = org AND user_id = auth.uid()
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- Policies para organizations
CREATE POLICY "Users can view their orgs" ON public.organizations
  FOR SELECT USING (public.user_belongs_to_org(id));

CREATE POLICY "Owners can update their orgs" ON public.organizations
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.team_members
      WHERE org_id = id AND user_id = auth.uid() AND role = 'owner'
    )
  );

-- Policies para units
CREATE POLICY "Users can view org units" ON public.units
  FOR SELECT USING (public.user_belongs_to_org(org_id));

CREATE POLICY "Admins can manage units" ON public.units
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.team_members
      WHERE org_id = units.org_id AND user_id = auth.uid() AND role IN ('owner', 'admin')
    )
  );

-- Policies para reviews
CREATE POLICY "Users can view org reviews" ON public.reviews
  FOR SELECT USING (public.user_belongs_to_org(org_id));

CREATE POLICY "Admins can update reviews" ON public.reviews
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.team_members
      WHERE org_id = reviews.org_id AND user_id = auth.uid() AND role IN ('owner', 'admin')
    )
  );

-- Policies para brand_voice
CREATE POLICY "Users can view brand voice" ON public.brand_voice
  FOR SELECT USING (public.user_belongs_to_org(org_id));

CREATE POLICY "Admins can manage brand voice" ON public.brand_voice
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.team_members
      WHERE org_id = brand_voice.org_id AND user_id = auth.uid() AND role IN ('owner', 'admin')
    )
  );

-- Policies para automation_rules
CREATE POLICY "Users can view automations" ON public.automation_rules
  FOR SELECT USING (public.user_belongs_to_org(org_id));

CREATE POLICY "Admins can manage automations" ON public.automation_rules
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.team_members
      WHERE org_id = automation_rules.org_id AND user_id = auth.uid() AND role IN ('owner', 'admin')
    )
  );

-- Policies para team_members
CREATE POLICY "Users can view team" ON public.team_members
  FOR SELECT USING (public.user_belongs_to_org(org_id));

CREATE POLICY "Owners can manage team" ON public.team_members
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.team_members AS tm
      WHERE tm.org_id = team_members.org_id AND tm.user_id = auth.uid() AND tm.role = 'owner'
    )
  );

-- Policies para audit_logs
CREATE POLICY "Users can view audit logs" ON public.audit_logs
  FOR SELECT USING (public.user_belongs_to_org(org_id));

CREATE POLICY "System can insert audit logs" ON public.audit_logs
  FOR INSERT WITH CHECK (public.user_belongs_to_org(org_id));

-- Policies para onboarding_state
CREATE POLICY "Users can view onboarding" ON public.onboarding_state
  FOR SELECT USING (public.user_belongs_to_org(org_id));

CREATE POLICY "Users can update onboarding" ON public.onboarding_state
  FOR ALL USING (public.user_belongs_to_org(org_id));

-- =============================================================================
-- FUNCOES E TRIGGERS
-- =============================================================================

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_organizations_updated
  BEFORE UPDATE ON public.organizations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER trg_reviews_updated
  BEFORE UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER trg_brand_voice_updated
  BEFORE UPDATE ON public.brand_voice
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER trg_automation_rules_updated
  BEFORE UPDATE ON public.automation_rules
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER trg_onboarding_updated
  BEFORE UPDATE ON public.onboarding_state
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- =============================================================================
-- DADOS INICIAIS (seed) - opcional, remova em producao
-- =============================================================================
-- Estes dados sao inseridos automaticamente pelo app via mock.
-- Quando usar Supabase real, o onboarding criara os dados.

-- =============================================================================
-- TABELAS ADMIN (Owner do SaaS)
-- =============================================================================

-- Planos (limites e precos)
CREATE TABLE public.plans (
  key TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  max_units INTEGER,
  max_responses_month INTEGER,
  auto_publish BOOLEAN DEFAULT FALSE,
  advanced_automation BOOLEAN DEFAULT FALSE,
  analytics_level TEXT NOT NULL DEFAULT 'basic' CHECK (analytics_level IN ('basic', 'full')),
  price_monthly INTEGER DEFAULT 0,
  price_per_unit INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO public.plans (key, name, max_units, max_responses_month, auto_publish, advanced_automation, analytics_level, price_monthly, price_per_unit) VALUES
  ('free', 'Free', 1, 50, FALSE, FALSE, 'basic', 0, 0),
  ('pro', 'Pro', 5, 1000, TRUE, TRUE, 'full', 49, 15),
  ('business', 'Business', NULL, NULL, TRUE, TRUE, 'full', 149, 0)
ON CONFLICT (key) DO NOTHING;

ALTER TABLE public.organizations
  ADD CONSTRAINT organizations_plan_fk FOREIGN KEY (plan) REFERENCES public.plans(key);

-- Feature Flags (controle global de funcionalidades)
CREATE TABLE public.feature_flags (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  enabled BOOLEAN DEFAULT TRUE,
  enabled_plans TEXT[] DEFAULT '{}',
  category TEXT NOT NULL CHECK (category IN ('ai', 'core', 'integration', 'billing', 'experimental')),
  cost_impact TEXT DEFAULT 'none' CHECK (cost_impact IN ('none', 'low', 'medium', 'high')),
  cost_per_use TEXT,
  is_kill_switch BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- AI Provider Configuration
CREATE TABLE public.ai_providers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  provider TEXT NOT NULL CHECK (provider IN ('openai', 'anthropic', 'google', 'groq')),
  model TEXT NOT NULL,
  display_name TEXT NOT NULL,
  enabled BOOLEAN DEFAULT FALSE,
  is_primary BOOLEAN DEFAULT FALSE,
  is_fallback BOOLEAN DEFAULT FALSE,
  priority INTEGER DEFAULT 10,
  api_key_vault_id TEXT,
  cost_per_1k_input DECIMAL(10,6),
  cost_per_1k_output DECIMAL(10,6),
  max_rpm INTEGER DEFAULT 100,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- AI Usage Tracking
CREATE TABLE public.ai_usage_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  provider_id UUID REFERENCES public.ai_providers(id) ON DELETE SET NULL,
  model TEXT NOT NULL,
  request_type TEXT NOT NULL CHECK (request_type IN ('response_generation', 'sentiment_analysis', 'theme_extraction', 'risk_scoring')),
  tokens_input INTEGER NOT NULL DEFAULT 0,
  tokens_output INTEGER NOT NULL DEFAULT 0,
  cost_usd DECIMAL(10,6),
  latency_ms INTEGER,
  success BOOLEAN DEFAULT TRUE,
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ai_usage_date ON public.ai_usage_logs(created_at DESC);
CREATE INDEX idx_ai_usage_org ON public.ai_usage_logs(org_id);
CREATE INDEX idx_ai_usage_provider ON public.ai_usage_logs(provider_id);

-- Stripe Events Log
CREATE TABLE public.stripe_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  stripe_event_id TEXT UNIQUE NOT NULL,
  event_type TEXT NOT NULL,
  org_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  customer_id TEXT,
  subscription_id TEXT,
  amount_cents INTEGER,
  currency TEXT DEFAULT 'brl',
  status TEXT,
  payload JSONB,
  processed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_stripe_events_org ON public.stripe_events(org_id);
CREATE INDEX idx_stripe_events_type ON public.stripe_events(event_type);

-- Admin Audit Logs (separado dos audit logs de organizacao)
CREATE TABLE public.admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  actor TEXT NOT NULL DEFAULT 'Sistema',
  event TEXT NOT NULL,
  target TEXT,
  type TEXT NOT NULL CHECK (type IN ('billing', 'user', 'feature', 'system', 'ai')),
  severity TEXT NOT NULL DEFAULT 'info' CHECK (severity IN ('info', 'warning', 'critical')),
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_admin_logs_date ON public.admin_audit_logs(created_at DESC);
CREATE INDEX idx_admin_logs_severity ON public.admin_audit_logs(severity);

-- System Config (key-value para configuracoes globais)
CREATE TABLE public.system_config (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  description TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Inserir configuracoes padrao
INSERT INTO public.system_config (key, value, description) VALUES
  ('maintenance_mode', 'false', 'Ativa modo manutencao para todos os usuarios'),
  ('registration_open', 'true', 'Permite novos cadastros'),
  ('trial_duration_days', '14', 'Duracao do trial em dias'),
  ('ai_cost_budget_monthly', '300', 'Budget mensal de IA em reais'),
  ('ai_cost_alert_threshold', '80', 'Percentual do budget para disparar alerta'),
  ('auto_suspend_after_failed_payments', '3', 'Numero de falhas de pagamento para auto-suspensao'),
  ('grace_period_days', '7', 'Dias de graca apos falha de pagamento'),
  ('dunning_enabled', 'true', 'Emails automaticos de cobranca'),
  ('auto_downgrade_after_days', '14', 'Dias de suspensao antes de downgrade para Free'),
  ('stripe_live_mode', 'false', 'Usar Stripe em modo live');

-- RLS para tabelas admin (apenas superadmin)
ALTER TABLE public.feature_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_usage_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stripe_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_config ENABLE ROW LEVEL SECURITY;

-- Funcao para verificar se usuario e superadmin
CREATE OR REPLACE FUNCTION public.is_superadmin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM auth.users
    WHERE id = auth.uid() AND email = 'gabriel.baltar21@hotmail.com'
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- Policies superadmin (acesso total)
CREATE POLICY "Superadmin full access" ON public.feature_flags FOR ALL USING (public.is_superadmin());
CREATE POLICY "Authenticated can read plans" ON public.plans FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Superadmin manage plans" ON public.plans FOR ALL USING (public.is_superadmin());
CREATE POLICY "Superadmin full access" ON public.ai_providers FOR ALL USING (public.is_superadmin());
CREATE POLICY "Superadmin full access" ON public.ai_usage_logs FOR ALL USING (public.is_superadmin());
CREATE POLICY "Superadmin full access" ON public.stripe_events FOR ALL USING (public.is_superadmin());
CREATE POLICY "Superadmin full access" ON public.admin_audit_logs FOR ALL USING (public.is_superadmin());
CREATE POLICY "Superadmin full access" ON public.system_config FOR ALL USING (public.is_superadmin());

-- Superadmin tambem tem acesso a todas as orgs
CREATE POLICY "Superadmin view all orgs" ON public.organizations FOR SELECT USING (public.is_superadmin());
CREATE POLICY "Superadmin manage all orgs" ON public.organizations FOR ALL USING (public.is_superadmin());
CREATE POLICY "Superadmin view all reviews" ON public.reviews FOR SELECT USING (public.is_superadmin());
CREATE POLICY "Superadmin view all members" ON public.team_members FOR SELECT USING (public.is_superadmin());

-- =============================================================================
-- EDGE FUNCTIONS NECESSARIAS (criar no Supabase Dashboard)
-- =============================================================================
-- 1. stripe-webhook: Processa eventos do Stripe (invoice.payment_failed, etc)
-- 2. auto-suspend: Cron job diario que verifica pagamentos atrasados e suspende orgs
-- 3. dunning-emails: Cron job que envia emails de cobranca
-- 4. sync-reviews: Sincroniza reviews do Google Business API
-- 5. ai-proxy: Proxy para chamadas de IA com fallback entre provedores
-- 6. trial-check: Cron job que verifica trials expirados
