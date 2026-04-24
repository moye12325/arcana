import { PricingPlans } from "@/components/billing/PricingPlans";
import { ManageSubscriptionButton } from "@/components/billing/ManageSubscriptionButton";
import { getActiveSubscriptionByUserId } from "@/lib/db/subscriptions";
import { hasStripeEnv } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function getPlanLabel(plan: "monthly" | "yearly") {
  return plan === "yearly" ? "Pro 年付" : "Pro 月付";
}

export default async function PricingPage({
  searchParams
}: {
  searchParams: Promise<{ checkout?: string }>;
}) {
  const params = await searchParams;
  let activeSubscription = null;

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();

    if (user) {
      activeSubscription = await getActiveSubscriptionByUserId(user.id);
    }
  } catch (error) {
    console.error("Failed to load active subscription on pricing page", error);
  }

  return (
    <main className="mx-auto flex min-h-[calc(100vh-73px)] w-full max-w-7xl flex-col gap-10 px-6 py-12">
      <section className="max-w-3xl">
        <p className="text-xs uppercase tracking-[0.35em] text-[#b8955a]">Pricing</p>
        <h1 className="mt-4 text-5xl leading-tight text-[#f5f0e8]">订阅 ARCANA</h1>
        <p className="mt-5 text-base leading-8 text-[#c8bfa8]">
          这一阶段已完成支付基础设施和定价页。正式商用前，你还需要补全 Stripe Price ID 和 webhook 部署。
        </p>
      </section>
      {params.checkout === "cancelled" ? (
        <section className="rounded-2xl border border-white/10 bg-white/5 p-5 text-sm leading-7 text-[#ede6d3]">
          你已取消本次支付流程，订阅没有发生变更。准备好后可以重新发起。
        </section>
      ) : null}
      {activeSubscription ? (
        <section className="flex flex-col gap-5 rounded-[28px] border border-white/10 bg-[#16112a]/80 p-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-[#b8955a]">Current Plan</p>
            <h2 className="mt-3 text-2xl text-[#f5f0e8]">
              你当前已开通 {getPlanLabel(activeSubscription.plan)}
            </h2>
            <p className="mt-3 text-sm leading-7 text-[#c8bfa8]">
              当前周期结束时间：
              {" "}
              {activeSubscription.currentPeriodEnd
                ? new Date(activeSubscription.currentPeriodEnd).toLocaleString("zh-CN")
                : "待 webhook 同步"}
            </p>
          </div>
          <ManageSubscriptionButton />
        </section>
      ) : null}

      <PricingPlans stripeEnabled={hasStripeEnv()} />
    </main>
  );
}
