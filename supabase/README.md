# Supabase local files

Arquivos gerados para aplicar schema e Edge Functions.

## Aplicar schema
- Use o SQL Editor do Supabase e rode `supabase/migrations/20260302_init.sql`.
- Depois rode `supabase/migrations/20260303_auth_bootstrap.sql` para bootstrap automatico de workspace e superadmin por email.

## Seeds
- `supabase/seed.sql` esta vazio por seguranca. Use apenas em DEV.

## Edge Functions (stubs)
- `supabase/functions/*` contem placeholders. Substitua com logica real conforme integrar GBP/Stripe/OpenAI.
