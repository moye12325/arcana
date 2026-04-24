"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DisclaimerModal } from "@/components/layout/DisclaimerModal";
import { ReadingResultPanel } from "@/components/reading/ReadingResultPanel";
import { SpreadSelector } from "@/components/tarot/SpreadSelector";
import type { Direction, Reading, ReadingStreamDone, ReadingStreamMeta, SpreadType } from "@/types";

const directions: Array<{ value: Direction; label: string }> = [
  { value: "general", label: "综合探索" },
  { value: "love", label: "关系情感" },
  { value: "career", label: "事业工作" },
  { value: "growth", label: "个人成长" }
];

export default function ReadingPage() {
  const router = useRouter();
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(false);
  const [spreadType, setSpreadType] = useState<SpreadType>("three");
  const [direction, setDirection] = useState<Direction>("general");
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Reading | null>(null);
  const [quotaText, setQuotaText] = useState<string | null>(null);

  function applyMeta(meta: ReadingStreamMeta) {
    setQuotaText(meta.quota.isUnlimited ? "Unlimited" : `${meta.quota.remaining}/${meta.quota.limit}`);
    setResult({
      id: "preview",
      userId: null,
      question: question || null,
      direction: meta.direction,
      spreadType: meta.spreadType,
      cards: meta.cards,
      resultFree: "",
      resultFull: null,
      keyQuote: "正在生成解读...",
      isPublic: false,
      shareToken: null,
      createdAt: new Date().toISOString()
    });
  }

  function applyDone(done: ReadingStreamDone) {
    setResult((previous) =>
      previous
        ? {
            ...previous,
            id: done.id ?? previous.id,
            keyQuote: done.keyQuote,
            resultFree: done.resultFree,
            resultFull: done.resultFull
          }
        : previous
    );

    if (done.id) {
      router.push(`/reading/${done.id}`);
      router.refresh();
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!disclaimerAccepted) {
      setError("请先确认使用说明。");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    setQuotaText(null);

    try {
      const response = await fetch("/api/reading", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          spreadType,
          direction,
          question
        })
      });

      if (!response.ok || !response.body) {
        const fallbackText = await response.text();
        throw new Error(fallbackText || "占卜请求失败。");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";

        for (const rawEvent of events) {
          const lines = rawEvent.split("\n");
          const eventLine = lines.find((line) => line.startsWith("event:"));
          const dataLine = lines.find((line) => line.startsWith("data:"));

          if (!eventLine || !dataLine) {
            continue;
          }

          const event = eventLine.replace("event:", "").trim();
          const data = JSON.parse(dataLine.replace("data:", "").trim()) as
            | ReadingStreamMeta
            | ReadingStreamDone
            | { delta: string }
            | { message: string };

          if (event === "meta") {
            applyMeta(data as ReadingStreamMeta);
          }

          if (event === "text-delta") {
            setResult((previous) =>
              previous
                ? {
                    ...previous,
                    resultFree: `${previous.resultFree ?? ""}${(data as { delta: string }).delta}`
                  }
                : previous
            );
          }

          if (event === "done") {
            applyDone(data as ReadingStreamDone);
          }

          if (event === "error") {
            throw new Error((data as { message: string }).message);
          }
        }
      }
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "请求失败。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-10 px-6 py-12">
      <section className="grid gap-8 xl:grid-cols-[1.05fr_0.95fr]">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-[#b8955a]">Reading Flow</p>
          <h1 className="mt-4 max-w-3xl text-4xl leading-tight text-[#f5f0e8] sm:text-5xl">
            不等卡牌图片，先把完整占卜流程跑起来
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-[#c8bfa8]">
            当前版本已经切到自定义模型解读。后续你提供正式卡面图片后，只需要替换资源文件，不需要重写流程。
          </p>
        </div>
        <DisclaimerModal
          checked={disclaimerAccepted}
          onCheckedChange={setDisclaimerAccepted}
        />
      </section>

      <section className="rounded-[28px] border border-white/10 bg-[#16112a]/75 p-6 md:p-8">
        <form className="space-y-8" onSubmit={handleSubmit}>
          <div>
            <p className="mb-4 text-sm uppercase tracking-[0.28em] text-[#b8955a]">选择牌阵</p>
            <SpreadSelector onChange={setSpreadType} value={spreadType} />
          </div>

          <div className="grid gap-6 lg:grid-cols-[0.38fr_1fr]">
            <label className="block">
              <span className="mb-3 block text-sm uppercase tracking-[0.2em] text-[#b8955a]">
                探索方向
              </span>
              <select
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-[#f5f0e8] outline-none transition focus:border-[#b8955a]/50"
                onChange={(event) => setDirection(event.target.value as Direction)}
                value={direction}
              >
                {directions.map((item) => (
                  <option className="bg-[#16112a]" key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-3 block text-sm uppercase tracking-[0.2em] text-[#b8955a]">
                你的问题
              </span>
              <textarea
                className="min-h-28 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-[#f5f0e8] outline-none transition placeholder:text-[#8e8470] focus:border-[#b8955a]/50"
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="例如：我最近在工作和生活之间应该怎样重新分配精力？"
                value={question}
              />
            </label>
          </div>

          <div className="flex items-center gap-4">
            <button
              className="rounded-full bg-[#b8955a] px-6 py-3 text-sm font-medium text-[#16112a] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={loading}
              type="submit"
            >
              {loading ? "正在解读..." : "开始占卜"}
            </button>
            {error ? <p className="text-sm text-[#f4a7a7]">{error}</p> : null}
          </div>
        </form>
      </section>

      {result ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {quotaText ? (
              <div className="rounded-full border border-[#b8955a]/30 px-4 py-2 text-xs uppercase tracking-[0.25em] text-[#c8bfa8]">
                Quota {quotaText}
              </div>
            ) : null}
            <div className="text-sm text-[#c8bfa8]">
              当前正在消费自定义流式解读接口；如果没有登录或数据库未配置，结果会保留在本页预览。
              {" "}
              <Link className="text-[#f5f0e8] underline" href="/login">
                登录
              </Link>
              {" "}后完成占卜会自动进入详情页。
            </div>
          </div>
          <ReadingResultPanel reading={result} />
        </div>
      ) : null}
    </main>
  );
}
