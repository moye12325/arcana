import Link from "next/link";
import { CardSpread } from "@/components/tarot/CardSpread";
import type { Reading } from "@/types";

type ReadingResultPanelProps = {
  reading: Reading;
};

export function ReadingResultPanel({ reading }: ReadingResultPanelProps) {
  const hasFullInterpretation = Boolean(reading.resultFull);

  return (
    <section className="grid gap-8 xl:grid-cols-[1.15fr_0.85fr]">
      <div className="rounded-[28px] border border-white/10 bg-[#16112a]/75 p-6 md:p-8">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-[#b8955a]">Your Cards</p>
          <h2 className="mt-2 text-3xl text-[#f5f0e8]">本次抽到的牌</h2>
        </div>
        <div className="mt-6">
          <CardSpread cards={reading.cards} />
        </div>
      </div>

      <div className="rounded-[28px] border border-[#b8955a]/20 bg-[linear-gradient(180deg,_rgba(42,31,78,0.76),_rgba(22,17,42,0.92))] p-6 md:p-8">
        <p className="text-xs uppercase tracking-[0.28em] text-[#b8955a]">Interpretation</p>
        <h2 className="mt-2 text-3xl leading-tight text-[#f5f0e8]">{reading.keyQuote}</h2>
        <div className="mt-6 space-y-6">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-[#b8955a]">Summary</p>
            <p className="mt-3 text-base leading-8 text-[#ede6d3]">{reading.resultFree}</p>
          </div>

          {hasFullInterpretation ? (
            <div className="rounded-2xl border border-[#b8955a]/20 bg-black/15 p-5">
              <p className="text-xs uppercase tracking-[0.25em] text-[#b8955a]">Full Reading</p>
              <p className="mt-3 text-sm leading-8 text-[#ede6d3]">{reading.resultFull}</p>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 p-5">
              <p className="text-xs uppercase tracking-[0.25em] text-[#b8955a]">Unlock Full Reading</p>
              <p className="mt-3 text-sm leading-7 text-[#c8bfa8]">
                当前这条记录仅展示免费摘要。开通 Pro 后，新的占卜结果会自动保存完整解读与更高配额。
              </p>
              <Link
                className="mt-5 inline-flex rounded-full bg-[#b8955a] px-4 py-2 text-sm font-medium text-[#16112a]"
                href="/pricing"
              >
                查看订阅方案
              </Link>
            </div>
          )}
        </div>
        {reading.question ? (
          <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-[0.25em] text-[#b8955a]">Question</p>
            <p className="mt-3 text-sm leading-7 text-[#c8bfa8]">{reading.question}</p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
