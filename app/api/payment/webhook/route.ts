import { headers } from "next/headers";
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { upsertSubscription } from "@/lib/db/subscriptions";
import { getStripeEnv, hasStripeEnv } from "@/lib/env";
import { createStripeClient } from "@/lib/stripe";

function mapStripePlanToLocal(plan: string | null | undefined): "monthly" | "yearly" {
  if (plan === "yearly") {
    return "yearly";
  }

  return "monthly";
}

function mapStripeStatus(
  status: Stripe.Subscription.Status
): "trialing" | "active" | "cancelled" | "past_due" {
  if (status === "trialing") {
    return "trialing";
  }

  if (status === "past_due") {
    return "past_due";
  }

  if (status === "canceled" || status === "unpaid" || status === "incomplete_expired") {
    return "cancelled";
  }

  return "active";
}

function getSubscriptionPeriodEnd(subscription: Stripe.Subscription) {
  const itemPeriodEnds = subscription.items.data
    .map((item) => item.current_period_end)
    .filter((timestamp): timestamp is number => Number.isFinite(timestamp));

  if (itemPeriodEnds.length > 0) {
    return Math.max(...itemPeriodEnds);
  }

  return subscription.trial_end;
}

export async function POST(request: Request) {
  if (!hasStripeEnv()) {
    return NextResponse.json(
      {
        ok: false,
        error: "Stripe 尚未配置。"
      },
      { status: 503 }
    );
  }

  const stripe = createStripeClient();
  const stripeEnv = getStripeEnv();
  const signature = (await headers()).get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      {
        ok: false,
        error: "缺少 Stripe 签名。"
      },
      { status: 400 }
    );
  }

  const rawBody = await request.text();
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, stripeEnv.stripeWebhookSecret);
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Webhook 验签失败。"
      },
      { status: 400 }
    );
  }

  if (
    event.type === "customer.subscription.created" ||
    event.type === "customer.subscription.updated" ||
    event.type === "customer.subscription.deleted"
  ) {
    const subscription = event.data.object as Stripe.Subscription;
    const userId = subscription.metadata.userId;

    if (userId) {
      const currentPeriodEnd = getSubscriptionPeriodEnd(subscription);

      await upsertSubscription({
        userId,
        stripeSubId: subscription.id,
        stripeCustomerId:
          typeof subscription.customer === "string" ? subscription.customer : subscription.customer?.id ?? null,
        plan: mapStripePlanToLocal(subscription.metadata.plan),
        status: mapStripeStatus(subscription.status),
        currentPeriodEnd: currentPeriodEnd ? new Date(currentPeriodEnd * 1000).toISOString() : null
      });
    }
  }

  return NextResponse.json({
    ok: true
  });
}
