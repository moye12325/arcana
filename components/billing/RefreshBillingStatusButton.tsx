"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function RefreshBillingStatusButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleRefresh() {
    setLoading(true);
    setMessage(null);
    setError(null);

    try {
      const response = await fetch("/api/payment/sync", {
        method: "POST"
      });
      const payload = (await response.json()) as { ok?: boolean; synced?: number; message?: string; error?: string };

      if (!response.ok || !payload.ok) {
        throw new Error(payload.error ?? "订阅状态同步失败。");
      }

      setMessage(
        payload.synced && payload.synced > 0
          ? `已同步 ${payload.synced} 条 Stripe 订阅记录。`
          : payload.message ?? "没有新的 Stripe 订阅记录需要同步。"
      );
      router.refresh();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "订阅状态同步失败。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      <button
        className="rounded-full border border-white/10 px-5 py-3 text-sm text-[#ede6d3] transition hover:border-[#b8955a]/35 hover:text-[#f5f0e8] disabled:cursor-not-allowed disabled:opacity-50"
        disabled={loading}
        onClick={handleRefresh}
        type="button"
      >
        {loading ? "同步中..." : "同步订阅状态"}
      </button>
      {message ? <p className="text-sm text-[#c8bfa8]">{message}</p> : null}
      {error ? <p className="text-sm text-[#f4a7a7]">{error}</p> : null}
    </div>
  );
}
