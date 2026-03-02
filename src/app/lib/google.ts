/**
 * Google APIs integration surface (Google Business Profile + OAuth).
 * Currently gated by env; returns descriptive errors when not configured.
 */
import { env, requireEnv } from "./env";

export function assertGoogleConfigured() {
  if (!env.google.configured) {
    throw new Error("Google OAuth/GBP not configurado. Preencha VITE_GOOGLE_CLIENT_ID e VITE_GOOGLE_CLIENT_SECRET.");
  }
}

export function getGoogleOAuthUrl(redirectTo: string) {
  assertGoogleConfigured();
  const clientId = requireEnv("VITE_GOOGLE_CLIENT_ID", env.google.clientId);
  const scope = encodeURIComponent("https://www.googleapis.com/auth/business.manage openid email profile");
  const redirect = encodeURIComponent(redirectTo);
  return `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&response_type=code&scope=${scope}&redirect_uri=${redirect}&access_type=offline&prompt=consent`;
}

export async function exchangeGoogleCodeForTokens(code: string, redirectTo: string) {
  assertGoogleConfigured();
  const clientId = requireEnv("VITE_GOOGLE_CLIENT_ID", env.google.clientId);
  const clientSecret = requireEnv("VITE_GOOGLE_CLIENT_SECRET", env.google.clientSecret);
  const body = new URLSearchParams({
    code,
    client_id: clientId,
    client_secret: clientSecret,
    redirect_uri: redirectTo,
    grant_type: "authorization_code",
  });

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!res.ok) {
    throw new Error(`Falha ao trocar código Google: ${res.status}`);
  }
  return res.json();
}

export async function fetchGbpReviews(accessToken: string, locationId: string) {
  const url = `https://mybusiness.googleapis.com/v4/${locationId}/reviews`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error(`GBP reviews error ${res.status}`);
  return res.json();
}

export async function replyToGbpReview(accessToken: string, locationId: string, reviewId: string, comment: string) {
  const url = `https://mybusiness.googleapis.com/v4/${locationId}/reviews/${reviewId}/reply`;
  const res = await fetch(url, {
    method: "PUT",
    headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({ comment }),
  });
  if (!res.ok) throw new Error(`GBP reply error ${res.status}`);
  return res.json();
}
