import { NextResponse } from "next/server";
import { getLatestStripeCustomerIdByUserId } from "@/lib/db/subscriptions";
import { hasStripeEnv } from "@/lib/env";
import { createStripeClient } from "@/lib/stripe";
import { createSupabaseServerClient } from "@/lib/supabase/server";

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
  let customerId = await getLatestStripeCustomerIdByUserId(user.id);

  if (!customerId) {
    const customers = await stripe.customers.list({
      email: user.email,
      limit: 1
    });
    customerId = customers.data[0]?.id ?? null;
  }

  if (!customerId) {
    return NextResponse.json(
      {
        ok: false,
        error: "当前用户没有可管理的 Stripe 客户记录。"
      },
      { status: 404 }
    );
  }

  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${process.env.NEXT_PUBLIC_URL}/profile?billing=portal_return`
  });

  return NextResponse.json({
    ok: true,
    url: session.url
  });
}
