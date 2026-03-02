Crie o design completo (UX + UI) de um micro-SaaS B2B chamado ReplyPilot (nome provisório) para responder reviews com IA em português (pt-BR). O produto é multi-empresa e multi-unidade (multi-tenant). O MVP do dia 1 deve focar em Google Business Profile / Google Maps como canal principal, mas já deixar a arquitetura visual preparada para adicionar iFood e Google Play depois.

1) Objetivo do produto

Um painel onde o dono do negócio conecta sua conta (Google Business Profile) e:

sincroniza reviews das unidades/locais,

gera respostas com IA com tom da marca,

permite aprovar/editar/publicar,

oferece automação segura: auto-gerar e auto-publicar apenas 4–5 estrelas, e 1–3 estrelas exigem aprovação.

2) Público-alvo e nicho inicial

Nicho inicial: clínicas (mas UI deve ser adaptável para restaurantes, salões e academias).
O tom padrão do produto deve ser profissional, confiável e moderno.

3) Estilo visual (UI)

Visual SaaS moderno (clean, leve, com bom contraste).

Use componentes com bordas suaves, cards, tabelas, estados claros.

Tipografia legível, hierarquia forte.

Ícones minimalistas.

Layout responsivo (Desktop-first; inclua comportamento para tablet e mobile em notas).

Inclua dark mode como “future option” (não precisa desenhar tudo em dark, mas deixe tokens/variáveis preparados).

4) Estrutura de navegação (IA)

Crie um layout com:

Sidebar com logo + menu

Topbar com seletor de Organização/Unidade + botão “Sync”

Páginas:

Dashboard

Inbox (Reviews)

Automations

Brand Voice

Channels

Analytics

Billing

Settings

Admin/Audit Logs (pode ser “beta”)

5) Fluxos principais (UX)

Desenhe os fluxos com telas + estados + modais:

5.1 Onboarding / Setup

Tela 1: Welcome + value props + CTA “Conectar Google”

Tela 2: OAuth step (representar com UI mock de confirmação)

Tela 3: Selecionar unidades/locais (lista de locations com nome/endereço; multi-select)

Tela 4: Configurar regras iniciais:

auto-generate: ON/OFF

auto-publish min stars: 4

require approval max stars: 3

Tela 5: Configurar “Brand Voice” rápido (wizard):

tom: Profissional / Leve / Premium

formalidade (1–5)

nível de emojis (0–3)

assinatura (ex: “— Equipe {CLINICA}”)

contato: WhatsApp / link

Tela 6: “Primeiro Sync” + tela de sucesso + CTA “Ir para Inbox”

5.2 Inbox (Reviews)

Criar uma tela de Inbox como “fila de trabalho”:

Lista/tabela com:

rating (estrelas)

autor

texto do review (preview)

unidade

canal (Google)

status: Não respondido / Rascunho / Aprovado / Publicado / Falhou

data

Filtros:

status

rating (1–5)

unidade

canal

período

“somente não respondidos”

Ações em massa:

gerar respostas (para selecionados)

aprovar (para selecionados)

publicar (para selecionados — apenas se aprovado ou política permitir)

Empty states e loading states

Alertas para reviews críticos (1–2 estrelas) com badge “Atenção”

5.3 Review Detail (painel lateral ou página)

Ao clicar em um review:

Mostrar o review original (autor, data, nota, texto)

Mostrar “Insight rápido”:

sentimento (positivo/negativo/neutro)

temas (ex: atendimento, espera, preço)

nível de risco (baixo/médio/alto) para publicação automática

Seção “Gerar resposta com IA”:

botão “Gerar (3 variações)”

tabs A/B/C com respostas sugeridas

botão “Usar esta” → vira rascunho editável

Editor de resposta:

contador de caracteres (especialmente se canal futuro Play Store limitar)

botões: Salvar rascunho / Aprovar / Publicar

se 1–3 estrelas: destacar que exige aprovação

se risco alto: travar auto-publicação e solicitar aprovação

Histórico de respostas / tentativas (quando falhar)

5.4 Automations

Tela com regras por organização e por unidade:

Toggle global: automações ON/OFF

Regras:

auto-generate

auto-publish min stars

require approval max stars

horário permitido (ex: 8h–20h)

limite diário (ex: 20 respostas/dia)

Exceções:

palavras bloqueadas (do_not_say)

temas sensíveis (saúde/dados pessoais): “sempre exigir aprovação”

Simulador: “Se entrar review 2⭐ com ‘demora’ → o que acontece?”

5.5 Brand Voice

Tela para configurar e visualizar “voz da marca”:

Tom (dropdown)

Formalidade (slider 1–5)

Emojis (0–3)

Assinatura

CTA padrão (WhatsApp/link)

“Frases proibidas / do not say”

Exemplos ao vivo (preview): mostrar como ficaria a resposta

5.6 Channels

Tela com cards por canal:

Google (ativo, conectado) + botão “Gerenciar”

iFood (coming soon) com CTA “Entrar na lista”

Play Store (coming soon) com CTA “Entrar na lista”

Dentro de Google:

lista de unidades conectadas

status de sync

botão “Sync agora”

logs de erros recentes

5.7 Dashboard

Resumo executivo:

total de reviews no período

% respondidos

tempo médio de resposta

distribuição por estrelas

“Top temas” (cards)

“Últimos reviews críticos”

CTA: “Ir para Inbox”

5.8 Analytics (MVP leve)

Gráficos simples:

evolução de nota média

tempo médio de resposta

volume por unidade

Export CSV (como botão)

5.9 Billing

Plano único (MVP):

preço por unidade/local

status de trial

CTA “Assinar”

histórico de faturas (placeholder)

5.10 Settings + Audit Logs

settings: organização, usuários, permissões (Owner/Admin/Member)

audit logs (beta): eventos como “gerou resposta”, “aprovou”, “publicou”, “falhou”

página de help: “Como conectar Google” e “Boas práticas”

6) Componentes (Design System mínimo)

Crie uma biblioteca mínima:

Buttons (primary/secondary/ghost/destructive)

Inputs (text, textarea, select, slider, toggle)

Badges (status, rating, risk)

Cards

Tables + row actions

Modal

Drawer/Side panel

Toast/alerts

Tabs (A/B/C)

Pagination

Empty state component (ilustração simples)

7) Estados e regras de negócio que precisam aparecer na UI

Auto-publicar somente 4–5 estrelas.

1–3 estrelas: exige aprovação (mostrar aviso).

Se “risco alto” (ex: contém reclamação sensível): bloquear auto-publicação e exigir aprovação.

Status possíveis do review: none / draft / approved / posted / failed.

Mostrar erros de publicação com “tentar novamente”.

8) Conteúdo de texto (copy em pt-BR)

Use microcopy claro e profissional.
Exemplos:

“Gerar respostas com IA”

“Aprovar e publicar”

“Sincronizar agora”

“Respostas automáticas com segurança”

“Reviews 1–3 estrelas exigem aprovação”

9) Entregáveis finais no Figma

Mapa do produto (site map)

User flow do onboarding e do inbox

Wireframes rápidos

UI high-fidelity das principais telas:

Onboarding (6 telas)

Inbox + Review Detail

Automations

Brand Voice

Channels

Dashboard

Analytics

Billing

Settings + Audit Logs

Component library (mínima)

Protótipo clicável do fluxo: Onboarding → Inbox → Review Detail → Publicar

10) Extras (para futura competitividade, mas só como placeholder no UI)

Adicionar seção “Inovações (beta)” no menu ou como card:

“Resumo semanal executivo”

“Detector de respostas repetidas”

“Playbooks por nicho (clínica/restaurante)”

“Safety layer / compliance”