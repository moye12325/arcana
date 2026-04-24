"use client";

import { useState } from "react";

export function ManageSubscriptionButton({ disabled }: { disabled?: boolean }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleManageSubscription() {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/payment/portal", {
        method: "POST"
      });
      const payload = (await response.json()) as { ok?: boolean; url?: string; error?: string };

      if (!response.ok || !payload.url) {
        throw new Error(payload.error ?? "无法打开订阅管理页面。");
      }

      window.location.href = payload.url;
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "订阅管理请求失败。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      <button
        className="rounded-full border border-white/10 px-5 py-3 text-sm text-[#ede6d3] transition hover:border-[#b8955a]/35 hover:text-[#f5f0e8] disabled:cursor-not-allowed disabled:opacity-50"
        disabled={disabled || loading}
        onClick={handleManageSubscription}
        type="button"
      >
        {loading ? "跳转中..." : "管理订阅"}
      </button>
      {error ? <p className="text-sm text-[#f4a7a7]">{error}</p> : null}
    </div>
  );
}
