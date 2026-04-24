import { NextResponse } from "next/server";
import { getActiveSubscriptionByUserId } from "@/lib/db/subscriptions";
import { hasStripeEnv } from "@/lib/env";
import { createStripeClient, getStripePriceMap } from "@/lib/stripe";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type Plan = "monthly" | "yearly";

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

  const supabase = await createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user?.email) {
    return NextResponse.json(
      {
        ok: false,
        error: "请先登录后再发起支付。"
      },
      { status: 401 }
    );
  }

  const body = (await request.json()) as { plan?: Plan };
  const plan = body.plan;

  if (!plan || !["monthly", "yearly"].includes(plan)) {
    return NextResponse.json(
      {
        ok: false,
        error: "无效的订阅方案。"
      },
      { status: 400 }
    );
  }

  const activeSubscription = await getActiveSubscriptionByUserId(user.id);

  if (activeSubscription) {
    return NextResponse.json(
      {
        ok: false,
        error: "当前账户已经存在进行中的订阅。"
      },
      { status: 409 }
    );
  }

  const stripe = createStripeClient();
  const prices = getStripePriceMap();
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    mode: "subscription",
    customer_email: user.email,
    line_items: [
      {
        price: prices[plan],
        quantity: 1
      }
    ],
    subscription_data: {
      trial_period_days: 7,
      metadata: {
        userId: user.id,
        plan
      }
    },
    metadata: {
      userId: user.id,
      plan
    },
    success_url: `${process.env.NEXT_PUBLIC_URL}/profile?billing=checkout_success`,
    cancel_url: `${process.env.NEXT_PUBLIC_URL}/pricing?checkout=cancelled`
  });

  return NextResponse.json({
    ok: true,
    url: session.url
  });
}
