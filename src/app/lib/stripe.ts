/**
 * Stripe client loader (frontend) for checkout/portal.
 * Requires backend endpoints to create Checkout Session / Billing Portal.
 */
import { env, requireEnv } from "./env";
import { loadStripe, type Stripe } from "@stripe/stripe-js";

let stripePromise: Promise<Stripe | null> | null = null;

export function getStripe() {
  if (!env.stripe.configured) return null;
  if (!stripePromise) {
    const key = requireEnv("VITE_STRIPE_PUBLISHABLE_KEY", env.stripe.publishableKey);
    stripePromise = loadStripe(key);
  }
  return stripePromise;
}

export async function redirectToCheckout(sessionId: string) {
  const stripe = await getStripe();
  if (!stripe) throw new Error("Stripe nao configurado.");
  const { error } = await stripe.redirectToCheckout({ sessionId });
  if (error) throw error;
}
