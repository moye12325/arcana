import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getLatestStripeCustomerIdByUserId, upsertSubscription } from "@/lib/db/subscriptions";
import { hasStripeEnv, env } from "@/lib/env";
import { createStripeClient } from "@/lib/stripe";
import { createSupabaseServerClient } from "@/lib/supabase/server";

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

export async function POST() {
  if (!hasStripeEnv()) {
    return NextResponse.json(
      {
        ok: false,
        error: "Stripe 尚未配置。"
      },
      { status: 503 }
    );
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user?.email) {
    return NextResponse.json(
      {
        ok: false,
        error: "请先登录。"
      },
      { status: 401 }
    );
  }

  const stripe = createStripeClient();
  const customerIds = new Set<string>();
  const persistedCustomerId = await getLatestStripeCustomerIdByUserId(user.id);

  if (persistedCustomerId) {
    customerIds.add(persistedCustomerId);
  }

  const customers = await stripe.customers.list({
    email: user.email,
    limit: 10
  });

  for (const customer of customers.data) {
    customerIds.add(customer.id);
  }

  if (customerIds.size === 0) {
    return NextResponse.json({
      ok: true,
      synced: 0,
      message: "当前账户还没有可同步的 Stripe 客户记录。"
    });
  }

  let synced = 0;

  for (const customerId of customerIds) {
    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      status: "all",
      limit: 20
    });

    for (const subscription of subscriptions.data) {
      await upsertSubscription({
        userId: user.id,
        stripeSubId: subscription.id,
        stripeCustomerId: customerId,
        plan: mapStripePlanToLocal(subscription.metadata.plan),
        status: mapStripeStatus(subscription.status),
        currentPeriodEnd: getSubscriptionPeriodEnd(subscription)
          ? new Date(getSubscriptionPeriodEnd(subscription)! * 1000).toISOString()
          : null
      });
      synced += 1;
    }
  }

  return NextResponse.json({
    ok: true,
    synced,
    dashboardUrl: `${env.publicUrl}/profile`
  });
}
