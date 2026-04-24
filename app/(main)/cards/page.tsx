import type { Metadata } from "next";
import Link from "next/link";
import { getDeck } from "@/lib/tarot/deck";

export const metadata: Metadata = {
  title: "塔罗牌义百科 | ARCANA",
  description: "浏览 ARCANA 当前内置的 78 张塔罗牌基础释义，包括正位、逆位与关键词。"
};

const suitLabels = {
  cups: "圣杯",
  wands: "权杖",
  swords: "宝剑",
  pentacles: "星币"
} as const;

function buildArcanaSummary() {
  const deck = getDeck();
  const major = deck.filter((card) => card.arcana === "major");
  const minor = deck.filter((card) => card.arcana === "minor");

  return {
    total: deck.length,
    major: major.length,
    minor: minor.length
  };
}

export default function CardsPage() {
  const deck = getDeck();
  const majorArcana = deck.filter((card) => card.arcana === "major");
  const minorBySuit = {
    cups: deck.filter((card) => card.suit === "cups"),
    wands: deck.filter((card) => card.suit === "wands"),
    swords: deck.filter((card) => card.suit === "swords"),
    pentacles: deck.filter((card) => card.suit === "pentacles")
  };
  const summary = buildArcanaSummary();

  return (
    <main className="mx-auto flex min-h-[calc(100vh-73px)] w-full max-w-7xl flex-col gap-10 px-6 py-12">
      <section className="grid gap-6 rounded-[32px] border border-white/10 bg-[radial-gradient(circle_at_top_left,_rgba(184,149,90,0.18),_transparent_38%),linear-gradient(180deg,_rgba(22,17,42,0.96),_rgba(11,9,19,0.96))] p-8 lg:grid-cols-[1.3fr_0.7fr] lg:p-10">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-[#b8955a]">Card Library</p>
          <h1 className="mt-4 max-w-4xl text-4xl leading-tight text-[#f5f0e8] sm:text-5xl">
            先把牌义百科搭起来，再逐步补齐每张牌的完整内容与视觉素材
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-8 text-[#c8bfa8]">
            当前页面基于项目内已有的 78 张牌元数据自动生成。它已经能承担导航、SEO 和内容骨架职责，
            后续只需要继续细化文案与图片，不需要推翻页面结构。
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
          <div className="rounded-[24px] border border-white/10 bg-black/15 p-5">
            <p className="text-xs uppercase tracking-[0.25em] text-[#b8955a]">Total</p>
            <p className="mt-3 text-3xl text-[#f5f0e8]">{summary.total}</p>
            <p className="mt-2 text-sm text-[#c8bfa8]">当前已接入的牌组数量</p>
          </div>
          <div className="rounded-[24px] border border-white/10 bg-black/15 p-5">
            <p className="text-xs uppercase tracking-[0.25em] text-[#b8955a]">Major Arcana</p>
            <p className="mt-3 text-3xl text-[#f5f0e8]">{summary.major}</p>
            <p className="mt-2 text-sm text-[#c8bfa8]">原型、阶段与人生母题</p>
          </div>
          <div className="rounded-[24px] border border-white/10 bg-black/15 p-5">
            <p className="text-xs uppercase tracking-[0.25em] text-[#b8955a]">Minor Arcana</p>
            <p className="mt-3 text-3xl text-[#f5f0e8]">{summary.minor}</p>
            <p className="mt-2 text-sm text-[#c8bfa8]">现实课题、行动与情绪线索</p>
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[#b8955a]">Major Arcana</p>
            <h2 className="mt-3 text-3xl text-[#f5f0e8]">大阿尔卡那</h2>
          </div>
          <p className="max-w-xl text-right text-sm leading-7 text-[#c8bfa8]">
            更适合承载“我现在正在经历什么阶段”“我需要看见什么核心课题”这类问题。
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {majorArcana.map((card) => (
            <Link
              className="group rounded-[26px] border border-white/10 bg-[#16112a]/80 p-6 transition hover:border-[#b8955a]/35 hover:bg-[#1c1534]"
              href={`/cards/${card.slug}`}
              key={card.slug}
            >
              <p className="text-xs uppercase tracking-[0.25em] text-[#b8955a]">{card.nameEn}</p>
              <h3 className="mt-3 text-2xl text-[#f5f0e8]">{card.name}</h3>
              <p className="mt-4 text-sm leading-7 text-[#c8bfa8]">{card.uprightMeaning}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {card.keywords.map((keyword) => (
                  <span
                    className="rounded-full border border-white/10 px-3 py-1 text-xs text-[#ede6d3]"
                    key={keyword}
                  >
                    {keyword}
                  </span>
                ))}
              </div>
              <p className="mt-6 text-sm text-[#f5f0e8] transition group-hover:translate-x-1">
                查看牌义详情
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[#b8955a]">Minor Arcana</p>
          <h2 className="mt-3 text-3xl text-[#f5f0e8]">小阿尔卡那</h2>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-[#c8bfa8]">
            用四组花色整理现实议题。当前内容仍是第一版基础释义，但已经适合做内容浏览和后续扩写。
          </p>
        </div>

        {(Object.keys(minorBySuit) as Array<keyof typeof minorBySuit>).map((suit) => (
          <section
            className="rounded-[28px] border border-white/10 bg-[#16112a]/75 p-6"
            key={suit}
          >
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-[#b8955a]">{suit}</p>
                <h3 className="mt-2 text-2xl text-[#f5f0e8]">{suitLabels[suit]}</h3>
              </div>
              <p className="text-sm text-[#c8bfa8]">{minorBySuit[suit].length} 张基础卡牌</p>
            </div>

            <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              {minorBySuit[suit].map((card) => (
                <Link
                  className="rounded-[22px] border border-white/10 bg-white/5 p-4 transition hover:border-[#b8955a]/35 hover:bg-white/10"
                  href={`/cards/${card.slug}`}
                  key={card.slug}
                >
                  <p className="text-xs uppercase tracking-[0.2em] text-[#b8955a]">{card.nameEn}</p>
                  <h4 className="mt-2 text-lg text-[#f5f0e8]">{card.name}</h4>
                  <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#c8bfa8]">
                    {card.uprightMeaning}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </section>
    </main>
  );
}
