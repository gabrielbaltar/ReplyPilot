import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

type SyncRequest = {
  unitId?: string;
  orgId?: string;
  providerToken?: string;
};

type GoogleReview = {
  reviewId?: string;
  starRating?: string;
  comment?: string;
  createTime?: string;
  updateTime?: string;
  reviewer?: {
    displayName?: string;
  };
  reviewReply?: {
    comment?: string;
    updateTime?: string;
  };
};

type UnitRow = {
  id: string;
  name: string;
  google_place_id: string | null;
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: corsHeaders,
  });
}

function mapStarRating(value?: string) {
  switch (value) {
    case "ONE":
    case "ONE_STAR":
      return 1;
    case "TWO":
    case "TWO_STAR":
      return 2;
    case "THREE":
    case "THREE_STAR":
      return 3;
    case "FOUR":
    case "FOUR_STAR":
      return 4;
    case "FIVE":
    case "FIVE_STAR":
      return 5;
    default:
      return 5;
  }
}

function deriveSentiment(rating: number) {
  if (rating >= 4) return "positive";
  if (rating <= 2) return "negative";
  return "neutral";
}

function deriveRisk(rating: number) {
  if (rating <= 2) return "high";
  if (rating === 3) return "medium";
  return "low";
}

async function fetchGoogleReviews(providerToken: string, locationResourceName: string) {
  const url = new URL(`https://mybusiness.googleapis.com/v4/${locationResourceName}/reviews`);
  url.searchParams.set("pageSize", "50");

  const response = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${providerToken}`,
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    let message = `Google API error ${response.status}`;
    try {
      const payload = await response.json();
      const googleMessage = payload?.error?.message;
      if (googleMessage) message = googleMessage;
    } catch {
      // ignore parsing failures
    }
    throw new Error(message);
  }

  const payload = await response.json();
  return (payload.reviews || []) as GoogleReview[];
}

serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (request.method !== "POST") {
    return jsonResponse({ ok: false, message: "Method not allowed" }, 405);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return jsonResponse(
      {
        ok: false,
        message:
          "Missing Supabase secrets. Configure SUPABASE_URL, SUPABASE_ANON_KEY e SUPABASE_SERVICE_ROLE_KEY na Edge Function.",
      },
      500
    );
  }

  const authHeader = request.headers.get("Authorization");
  if (!authHeader) {
    return jsonResponse({ ok: false, message: "Missing Authorization header" }, 401);
  }

  const body = (await request.json().catch(() => ({}))) as SyncRequest;
  if (!body.orgId || !body.providerToken) {
    return jsonResponse({ ok: false, message: "orgId and providerToken are required" }, 400);
  }

  const userClient = createClient(supabaseUrl, anonKey, {
    global: {
      headers: {
        Authorization: authHeader,
      },
    },
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const {
    data: { user },
    error: userError,
  } = await userClient.auth.getUser();

  if (userError || !user) {
    return jsonResponse({ ok: false, message: userError?.message || "User not authenticated" }, 401);
  }

  let membership = await adminClient
    .from("team_members")
    .select("org_id")
    .eq("org_id", body.orgId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!membership.data?.org_id && user.email) {
    membership = await adminClient
      .from("team_members")
      .select("org_id")
      .eq("org_id", body.orgId)
      .eq("email", user.email)
      .maybeSingle();
  }

  if (!membership.data?.org_id) {
    return jsonResponse({ ok: false, message: "User does not belong to the requested organization" }, 403);
  }

  let unitsQuery = adminClient
    .from("units")
    .select("id, name, google_place_id")
    .eq("org_id", body.orgId)
    .eq("connected", true);

  if (body.unitId) {
    unitsQuery = unitsQuery.eq("id", body.unitId);
  }

  const { data: units, error: unitsError } = await unitsQuery;
  if (unitsError) {
    return jsonResponse({ ok: false, message: unitsError.message }, 500);
  }

  const targets = (units || []) as UnitRow[];
  if (targets.length === 0) {
    return jsonResponse({
      ok: true,
      syncedUnits: 0,
      importedReviews: 0,
      updatedReviews: 0,
      skippedUnits: 0,
      errors: [],
    });
  }

  let syncedUnits = 0;
  let importedReviews = 0;
  let updatedReviews = 0;
  let skippedUnits = 0;
  const errors: Array<{ unitId: string; unitName: string; message: string }> = [];

  for (const unit of targets) {
    const locationResourceName = unit.google_place_id;

    if (!locationResourceName || !locationResourceName.startsWith("accounts/")) {
      skippedUnits += 1;
      errors.push({
        unitId: unit.id,
        unitName: unit.name,
        message:
          "A unidade ainda nao possui um identificador valido do Google Business Profile. Reconecte o Google no onboarding.",
      });
      continue;
    }

    try {
      const reviews = await fetchGoogleReviews(body.providerToken, locationResourceName);
      syncedUnits += 1;

      for (const review of reviews) {
        const reviewId = review.reviewId || review.createTime || crypto.randomUUID();
        const externalReviewId = `${locationResourceName}#${reviewId}`;
        const rating = mapStarRating(review.starRating);
        const comment = review.comment?.trim() || "Sem comentario";
        const postedReply = review.reviewReply?.comment?.trim() || null;

        const payload = {
          unit_id: unit.id,
          org_id: body.orgId,
          author: review.reviewer?.displayName || "Cliente Google",
          rating,
          text: comment,
          channel: "google",
          status: postedReply ? "posted" : "none",
          sentiment: deriveSentiment(rating),
          themes: [],
          risk_level: deriveRisk(rating),
          posted_response: postedReply,
          external_review_id: externalReviewId,
          reviewed_at: review.updateTime || review.createTime || new Date().toISOString(),
          responded_at: review.reviewReply?.updateTime || null,
          updated_at: new Date().toISOString(),
        };

        const { data: existing, error: existingError } = await adminClient
          .from("reviews")
          .select("id")
          .eq("org_id", body.orgId)
          .eq("external_review_id", externalReviewId)
          .maybeSingle();

        if (existingError) {
          throw existingError;
        }

        if (existing?.id) {
          const { error } = await adminClient.from("reviews").update(payload).eq("id", existing.id);
          if (error) throw error;
          updatedReviews += 1;
        } else {
          const { error } = await adminClient.from("reviews").insert(payload);
          if (error) throw error;
          importedReviews += 1;
        }
      }

      const { error: unitUpdateError } = await adminClient
        .from("units")
        .update({
          last_sync_at: new Date().toISOString(),
          review_count: reviews.length,
          connected: true,
        })
        .eq("id", unit.id);

      if (unitUpdateError) {
        throw unitUpdateError;
      }
    } catch (error) {
      skippedUnits += 1;
      errors.push({
        unitId: unit.id,
        unitName: unit.name,
        message: error instanceof Error ? error.message : "Unknown sync error",
      });
    }
  }

  return jsonResponse({
    ok: true,
    syncedUnits,
    importedReviews,
    updatedReviews,
    skippedUnits,
    errors,
  });
});
