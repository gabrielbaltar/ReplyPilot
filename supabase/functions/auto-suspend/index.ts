import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

serve(async () => {
  return new Response(JSON.stringify({ ok: false, message: "auto-suspend not implemented" }), {
    headers: { "Content-Type": "application/json" },
    status: 501,
  });
});
