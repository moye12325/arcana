import { redirect } from "next/navigation";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { ManageSubscriptionButton } from "@/components/billing/ManageSubscriptionButton";
import { RefreshBillingStatusButton } from "@/components/billing/RefreshBillingStatusButton";
import { getLatestSubscriptionByUserId } from "@/lib/db/subscriptions";
import { getBusinessUserById, ensureBusinessUser } from "@/lib/db/users";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function getPlanLabel(plan: "monthly" | "yearly") {
  return plan === "yearly" ? "Pro 年付" : "Pro 月付";
}

function getSubscriptionStatusLabel(status: "trialing" | "active" | "cancelled" | "past_due") {
  if (status === "trialing") {
    return "试用中";
  }

  if (status === "past_due") {
    return "待支付";
  }

  if (status === "cancelled") {
    return "已取消";
  }

  return "生效中";
}

export default async function ProfilePage({
  searchParams
}: {
  searchParams?: Promise<{ billing?: string }>;
}) {
  const params = searchParams ? await searchParams : {};
  const supabase = await createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  let businessUser = null;
  let subscription = null;

  try {
    await ensureBusinessUser(user);
    businessUser = await getBusinessUserById(user.id);
    subscription = await getLatestSubscriptionByUserId(user.id);
  } catch (error) {
    console.error("Failed to sync business user", error);
  }

  return (
    <main className="mx-auto flex min-h-[calc(100vh-73px)] w-full max-w-5xl px-6 py-12">
      <section className="w-full rounded-[28px] border border-white/10 bg-[#16112a]/80 p-8">
        <p className="text-xs uppercase tracking-[0.35em] text-[#b8955a]">Profile</p>
        <div className="mt-4 flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div>
            <h1 className="text-3xl text-[#f5f0e8]">账户概览</h1>
            <p className="mt-3 text-sm leading-7 text-[#c8bfa8]">
              这是按说明书开始落地的第一版用户中心入口。后续会继续补业务资料、订阅状态与历史记录摘要。
            </p>
          </div>
          <SignOutButton />
        </div>

        {params.billing === "checkout_success" ? (
          <div className="mt-6 rounded-2xl border border-[#b8955a]/30 bg-[#2a1f4e]/35 p-5 text-sm leading-7 text-[#ede6d3]">
            支付流程已返回。若订阅状态还未更新，通常是 Stripe webhook 正在回写；可以使用下方按钮手动刷新。
          </div>
        ) : null}

        {params.billing === "portal_return" ? (
          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-5 text-sm leading-7 text-[#ede6d3]">
            你已从 Stripe 订阅管理页面返回。若刚修改过订阅，也可以手动刷新当前状态。
          </div>
        ) : null}

        <dl className="mt-10 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <dt className="text-xs uppercase tracking-[0.25em] text-[#b8955a]">邮箱</dt>
            <dd className="mt-3 text-lg text-[#f5f0e8]">{user.email}</dd>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <dt className="text-xs uppercase tracking-[0.25em] text-[#b8955a]">用户层级</dt>
            <dd className="mt-3 text-lg text-[#f5f0e8]">{businessUser?.tier ?? "free"}</dd>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <dt className="text-xs uppercase tracking-[0.25em] text-[#b8955a]">用户 ID</dt>
            <dd className="mt-3 break-all text-sm text-[#ede6d3]">{user.id}</dd>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <dt className="text-xs uppercase tracking-[0.25em] text-[#b8955a]">昵称</dt>
            <dd className="mt-3 text-lg text-[#f5f0e8]">{businessUser?.nickname ?? "未设置"}</dd>
          </div>
        </dl>

        <section className="mt-10 rounded-[24px] border border-white/10 bg-white/5 p-6">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-[#b8955a]">Subscription</p>
              <h2 className="mt-3 text-2xl text-[#f5f0e8]">订阅状态</h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-[#c8bfa8]">
                支付状态会通过 Stripe webhook 回写到数据库，这里展示的是当前账户最近一次订阅记录。
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <RefreshBillingStatusButton />
              {subscription ? <ManageSubscriptionButton /> : null}
            </div>
          </div>

          {subscription ? (
            <dl className="mt-8 grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-[#120d22] p-5">
                <dt className="text-xs uppercase tracking-[0.25em] text-[#b8955a]">当前方案</dt>
                <dd className="mt-3 text-lg text-[#f5f0e8]">{getPlanLabel(subscription.plan)}</dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#120d22] p-5">
                <dt className="text-xs uppercase tracking-[0.25em] text-[#b8955a]">状态</dt>
                <dd className="mt-3 text-lg text-[#f5f0e8]">
                  {getSubscriptionStatusLabel(subscription.status)}
                </dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#120d22] p-5">
                <dt className="text-xs uppercase tracking-[0.25em] text-[#b8955a]">当前周期结束</dt>
                <dd className="mt-3 text-lg text-[#f5f0e8]">
                  {subscription.currentPeriodEnd
                    ? new Date(subscription.currentPeriodEnd).toLocaleString("zh-CN")
                    : "待 webhook 同步"}
                </dd>
              </div>
            </dl>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-white/10 bg-[#120d22] p-6">
              <p className="text-lg text-[#f5f0e8]">当前没有订阅记录</p>
              <p className="mt-3 text-sm leading-7 text-[#c8bfa8]">
                你可以先在定价页发起一次订阅。支付返回后，如果 webhook 尚未完成回写，这里会稍后出现记录。
              </p>
              <a
                className="mt-5 inline-flex rounded-full bg-[#b8955a] px-5 py-3 text-sm font-medium text-[#16112a]"
                href="/pricing"
              >
                去订阅页
              </a>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
