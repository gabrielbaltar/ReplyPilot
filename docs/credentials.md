Preencha estes valores no `.env` quando tiver acesso aos serviços:

- Supabase
  - VITE_SUPABASE_URL=
  - VITE_SUPABASE_ANON_KEY=
- Google Business Profile
  - VITE_GOOGLE_CLIENT_ID=
  - VITE_GOOGLE_CLIENT_SECRET=
  - VITE_GBP_LOCATION_IDS= (opcional, ex: `locations/123,locations/456`)
- OpenAI/Azure OpenAI
  - VITE_OPENAI_API_KEY=
- Stripe (modo test)
  - VITE_STRIPE_PUBLISHABLE_KEY=
- URLs
  - VITE_APP_URL= (ex: vercel preview ou produção)

Com esses valores o app sai do modo demo e passa a usar Supabase + APIs reais.
