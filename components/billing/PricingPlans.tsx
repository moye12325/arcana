"use client";

import { useState } from "react";

const plans = [
  {
    key: "monthly",
    name: "Pro 月付",
    price: "¥28/月",
    description: "适合稳定使用的日常探索用户。",
    features: ["全部基础牌阵", "完整历史记录", "无限占卜"],
    available: true
  },
  {
    key: "yearly",
    name: "Pro 年付",
    price: "¥198/年",
    description: "适合长期使用，性价比最高。",
    features: ["全部基础牌阵", "完整历史记录", "全年低价"],
    available: true
  },
  {
    key: "premium",
    name: "Premium 月付",
    price: "¥68/月",
    description: "为重度用户预留的更高阶方案。",
    features: ["全部牌阵", "优先功能", "后续月度报告"],
    available: false
  }
] as const;

type CheckoutPlanKey = "monthly" | "yearly";

export function PricingPlans({ stripeEnabled }: { stripeEnabled: boolean }) {
  const [loadingPlan, setLoadingPlan] = useState<CheckoutPlanKey | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleCheckout(plan: CheckoutPlanKey) {
    setLoadingPlan(plan);
    setError(null);

    try {
      const response = await fetch("/api/payment/create-checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ plan })
      });

      const payload = (await response.json()) as { ok?: boolean; url?: string; error?: string };

      if (!response.ok || !payload.url) {
        throw new Error(payload.error ?? "无法创建支付会话。");
      }

      window.location.href = payload.url;
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "支付请求失败。");
    } finally {
      setLoadingPlan(null);
    }
  }

  return (
    <div className="space-y-6">
      {!stripeEnabled ? (
        <div className="rounded-2xl border border-[#b8955a]/25 bg-[#2a1f4e]/35 p-5 text-sm leading-7 text-[#ede6d3]">
          当前项目尚未配置 Stripe 环境变量，定价页面已就位，但暂时不能发起真实支付。
        </div>
      ) : null}

      {error ? <p className="text-sm text-[#f4a7a7]">{error}</p> : null}

      <div className="grid gap-6 xl:grid-cols-3">
        {plans.map((plan) => (
          <section
            className="rounded-[28px] border border-white/10 bg-[#16112a]/80 p-6"
            key={plan.key}
          >
            <p className="text-xs uppercase tracking-[0.3em] text-[#b8955a]">{plan.name}</p>
            <h2 className="mt-4 text-4xl text-[#f5f0e8]">{plan.price}</h2>
            <p className="mt-4 text-sm leading-7 text-[#c8bfa8]">{plan.description}</p>
            <ul className="mt-6 space-y-3 text-sm text-[#ede6d3]">
              {plan.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
            <button
              className="mt-8 w-full rounded-full bg-[#b8955a] px-5 py-3 text-sm font-medium text-[#16112a] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!stripeEnabled || !plan.available || loadingPlan !== null}
              onClick={() => {
                if (plan.available) {
                  handleCheckout(plan.key);
                }
              }}
              type="button"
            >
              {!plan.available ? "即将开放" : loadingPlan === plan.key ? "跳转中..." : "立即开通"}
            </button>
          </section>
        ))}
      </div>
    </div>
  );
}
