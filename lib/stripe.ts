import Stripe from "stripe";
import { getStripeEnv, hasStripeEnv } from "@/lib/env";

let stripeClient: Stripe | null = null;

export function createStripeClient() {
  if (!hasStripeEnv()) {
    throw new Error("Stripe environment variables are not fully configured.");
  }

  if (!stripeClient) {
    const stripeEnv = getStripeEnv();
    stripeClient = new Stripe(stripeEnv.stripeSecretKey, {
      apiVersion: "2026-03-25.dahlia"
    });
  }

  return stripeClient;
}

export function getStripePriceMap() {
  const stripeEnv = getStripeEnv();

  return {
    monthly: stripeEnv.stripePriceProMonthly,
    yearly: stripeEnv.stripePriceProYearly,
    premium: stripeEnv.stripePricePremiumMonthly,
    oneshot: stripeEnv.stripePriceOneshot
  } as const;
}
