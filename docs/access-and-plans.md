# Funcionalidades por acesso (roles) e planos

## Roles
- `superadmin` (dono do SaaS)
- `owner` (dono da organizacao)
- `admin`
- `member`
- `anonymous` (nao logado)

## Matriz de acesso por role

### Superadmin
- Acesso total ao portal admin (`/admin/*`)
- Pode ver/editar todas as organizacoes e usuarios
- Pode gerenciar `feature_flags`, `ai_providers`, `system_config`, `admin_audit_logs`
- Pode visualizar todos os logs e dados multi-tenant

### Owner
- Acesso a todas as paginas do tenant
- Gerencia organizacao (plano, unidade, time, billing)
- Pode alterar regras de automacao e brand voice
- Pode aprovar/publicar reviews

### Admin
- Acesso a todas as paginas do tenant
- Pode gerenciar unidades, automacoes e brand voice
- Pode aprovar/publicar reviews
- Nao pode mudar plano/billing sem permissao do owner

### Member
- Acesso a dashboard, inbox, analytics, channels (visual)
- Pode gerar rascunhos e editar respostas
- Aprovar/publicar apenas se policy permitir

### Anonymous
- Landing, signup, login, forgot-password

## Planos e limites (sugestao base)

### Free
- Unidades: 1
- Respostas/mes: 50
- Auto-publicacao: desligado
- Automacoes: basicas (sem regras por horario)
- Analytics: basico

### Pro
- Unidades: 5
- Respostas/mes: 1.000
- Auto-publicacao: 4-5 estrelas
- Automacoes: completas
- Analytics: completo

### Business
- Unidades: ilimitado
- Respostas/mes: ilimitado (fair use)
- Auto-publicacao + regras avancadas
- SLA e suporte prioritario
- Export CSV e integracoes avancadas

## Ambiente por plano

### Dev
- Usa chaves de sandbox (Supabase dev, Stripe test, Google OAuth test)
- Permite seed de dados mock

### Staging/Homolog
- Supabase separado
- Stripe test
- OAuth Google com redirect de homolog
- Dados de teste mais proximos do real

### Prod
- Supabase separado e RLS ativo
- Stripe live
- OAuth Google com redirect de prod
- Sem mocks e sem seeds

## Observacoes de seguranca
- `service_role` nunca no frontend
- Roles definidas em `auth.users.raw_user_meta_data.role`
- RLS no Supabase deve limitar acesso por `org_id` e role
