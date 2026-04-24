import { createSupabaseAdminClient } from "@/lib/db";
import { hasSupabaseEnv } from "@/lib/env";
import type { Subscription, UserTier } from "@/types";

type DbSubscriptionRow = {
  id: string;
  user_id: string;
  stripe_sub_id: string | null;
  stripe_customer_id: string | null;
  plan: "monthly" | "yearly";
  status: "trialing" | "active" | "cancelled" | "past_due";
  current_period_end: string | null;
  created_at: string;
};

function mapSubscription(row: DbSubscriptionRow): Subscription {
  return {
    id: row.id,
    userId: row.user_id,
    plan: row.plan,
    status: row.status,
    currentPeriodEnd: row.current_period_end,
    createdAt: row.created_at
  };
}

export async function getActiveSubscriptionByUserId(userId: string): Promise<Subscription | null> {
  if (!hasSupabaseEnv()) {
    return null;
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("user_id", userId)
    .in("status", ["trialing", "active", "past_due"])
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle<DbSubscriptionRow>();

  if (error || !data) {
    return null;
  }

  return mapSubscription(data);
}

export async function getLatestSubscriptionByUserId(userId: string): Promise<Subscription | null> {
  if (!hasSupabaseEnv()) {
    return null;
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle<DbSubscriptionRow>();

  if (error || !data) {
    return null;
  }

  return mapSubscription(data);
}

export async function getLatestStripeCustomerIdByUserId(userId: string): Promise<string | null> {
  if (!hasSupabaseEnv()) {
    return null;
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("subscriptions")
    .select("stripe_customer_id")
    .eq("user_id", userId)
    .not("stripe_customer_id", "is", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle<{ stripe_customer_id: string | null }>();

  if (error || !data?.stripe_customer_id) {
    return null;
  }

  return data.stripe_customer_id;
}

export async function upsertSubscription(input: {
  userId: string;
  stripeSubId: string;
  stripeCustomerId: string | null;
  plan: "monthly" | "yearly";
  status: "trialing" | "active" | "cancelled" | "past_due";
  currentPeriodEnd: string | null;
}) {
  if (!hasSupabaseEnv()) {
    return null;
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("subscriptions")
    .upsert(
      {
        user_id: input.userId,
        stripe_sub_id: input.stripeSubId,
        stripe_customer_id: input.stripeCustomerId,
        plan: input.plan,
        status: input.status,
        current_period_end: input.currentPeriodEnd
      },
      { onConflict: "stripe_sub_id" }
    )
    .select("*")
    .single<DbSubscriptionRow>();

  if (error) {
    throw error;
  }

  const tier: UserTier = input.status === "cancelled" ? "free" : "pro";

  const { error: userUpdateError } = await supabase
    .from("users")
    .update({
      tier,
      tier_expires_at: input.status === "cancelled" ? null : input.currentPeriodEnd
    })
    .eq("id", input.userId);

  if (userUpdateError) {
    throw userUpdateError;
  }

  return mapSubscription(data);
}
