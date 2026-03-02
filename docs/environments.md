# Ambientes e branches

Branches locais sugeridas:
- `codex/dev` — desenvolvimento (default).
- `codex/stage` — homologação.
- `codex/prod` — produção.

Ambientes (.env):
- `.env.development` — usa chaves de sandbox.
- `.env.staging` — staging/homolog (same keys de testes, outra base Supabase).
- `.env.production` — chaves reais (NUNCA commitar).

Variáveis chave:
- `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
- `VITE_GOOGLE_CLIENT_ID`, `VITE_GOOGLE_CLIENT_SECRET` (OAuth GBP)
- `VITE_STRIPE_PUBLISHABLE_KEY`
- `VITE_OPENAI_API_KEY`
- `VITE_API_BASE_URL` (backend/edge functions)
- `VITE_ORG_ID` (tenant atual)

Fluxo seguro de secrets:
1. Crie `.env.*` só local ou no provedor (Vercel/Netlify/Supabase secrets).
2. Nunca commite `.env*`; gitignore já cobre.
3. Para preview/homolog, crie um projeto Supabase separado e outras credenciais Google/Stripe test.

Deploy pipeline (sugestão):
- Vercel/Netlify: conecta repo, cria ambiente Preview (puxa vars de staging) e Prod (vars prod).
- Supabase: um projeto por ambiente; rodar `schema.sql` em cada.
- Stripe: chaves test para dev/stage; live para prod.
- Google Cloud: OAuth client separado por ambiente (redirects distintos).
