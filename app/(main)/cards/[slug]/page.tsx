import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCardBySlug, getDeck } from "@/lib/tarot/deck";

type PageProps = {
  params: Promise<{ slug: string }>;
};

function getArcanaLabel(slug: string) {
  return slug === "major" ? "大阿尔卡那" : "小阿尔卡那";
}

function getSuitLabel(suit: "cups" | "wands" | "swords" | "pentacles" | undefined) {
  if (suit === "cups") {
    return "圣杯";
  }

  if (suit === "wands") {
    return "权杖";
  }

  if (suit === "swords") {
    return "宝剑";
  }

  if (suit === "pentacles") {
    return "星币";
  }

  return "主牌";
}

export async function generateStaticParams() {
  return getDeck().map((card) => ({
    slug: card.slug
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const card = getCardBySlug(slug);

  if (!card) {
    return {
      title: "未找到对应卡牌 | ARCANA"
    };
  }

  return {
    title: `${card.name}牌义 | ARCANA`,
    description: `${card.name}（${card.nameEn}）的基础牌义页面，包含关键词、正位与逆位释义。`
  };
}

export default async function CardDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const card = getCardBySlug(slug);

  if (!card) {
    notFound();
  }

  const relatedCards = getDeck()
    .filter((item) => item.slug !== card.slug)
    .filter((item) => (card.arcana === "major" ? item.arcana === "major" : item.suit === card.suit))
    .slice(0, 4);

  return (
    <main className="mx-auto flex min-h-[calc(100vh-73px)] w-full max-w-6xl flex-col gap-10 px-6 py-12">
      <section className="rounded-[32px] border border-white/10 bg-[radial-gradient(circle_at_top_right,_rgba(184,149,90,0.16),_transparent_32%),linear-gradient(180deg,_rgba(22,17,42,0.97),_rgba(12,10,21,0.97))] p-8 lg:p-10">
        <Link className="text-sm text-[#c8bfa8] transition hover:text-[#f5f0e8]" href="/cards">
          返回牌义列表
        </Link>

        <div className="mt-8 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-[28px] border border-white/10 bg-black/15 p-8">
            <p className="text-xs uppercase tracking-[0.35em] text-[#b8955a]">{card.nameEn}</p>
            <h1 className="mt-4 text-5xl text-[#f5f0e8]">{card.name}</h1>
            <div className="mt-6 flex flex-wrap gap-3">
              <span className="rounded-full border border-[#b8955a]/30 px-4 py-2 text-xs uppercase tracking-[0.2em] text-[#ede6d3]">
                {getArcanaLabel(card.arcana)}
              </span>
              <span className="rounded-full border border-white/10 px-4 py-2 text-xs uppercase tracking-[0.2em] text-[#ede6d3]">
                {getSuitLabel(card.suit)}
              </span>
            </div>
            <div className="mt-8 rounded-[24px] border border-dashed border-white/10 bg-[#120d22] p-6">
              <p className="text-xs uppercase tracking-[0.25em] text-[#b8955a]">Image Placeholder</p>
              <p className="mt-3 text-sm leading-7 text-[#c8bfa8]">
                当前仓库尚未接入正式卡面图片。页面结构已经预留，后续只需要补齐
                {" "}
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">{card.imagePath}</code>
                {" "}
                对应资源即可。
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <section className="rounded-[28px] border border-white/10 bg-[#16112a]/80 p-6">
              <p className="text-xs uppercase tracking-[0.3em] text-[#b8955a]">Keywords</p>
              <div className="mt-5 flex flex-wrap gap-3">
                {card.keywords.map((keyword) => (
                  <span
                    className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-[#ede6d3]"
                    key={keyword}
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </section>

            <section className="grid gap-6 xl:grid-cols-2">
              <article className="rounded-[28px] border border-white/10 bg-[#16112a]/80 p-6">
                <p className="text-xs uppercase tracking-[0.3em] text-[#b8955a]">Upright</p>
                <h2 className="mt-3 text-2xl text-[#f5f0e8]">正位释义</h2>
                <p className="mt-5 text-sm leading-8 text-[#c8bfa8]">{card.uprightMeaning}</p>
              </article>
              <article className="rounded-[28px] border border-white/10 bg-[#16112a]/80 p-6">
                <p className="text-xs uppercase tracking-[0.3em] text-[#b8955a]">Reversed</p>
                <h2 className="mt-3 text-2xl text-[#f5f0e8]">逆位释义</h2>
                <p className="mt-5 text-sm leading-8 text-[#c8bfa8]">{card.reversedMeaning}</p>
              </article>
            </section>

            <section className="rounded-[28px] border border-white/10 bg-[#16112a]/80 p-6">
              <p className="text-xs uppercase tracking-[0.3em] text-[#b8955a]">Reading Notes</p>
              <h2 className="mt-3 text-2xl text-[#f5f0e8]">当前可用于什么内容场景</h2>
              <p className="mt-5 text-sm leading-8 text-[#c8bfa8]">
                这张牌当前已经可以参与牌义百科浏览、SEO 页面索引和后续的占卜结果联动。等正式文案与图片补齐后，
                它还可以继续承载更完整的单牌解释、组合牌关系和分享内容。
              </p>
            </section>
          </div>
        </div>
      </section>

      <section className="rounded-[28px] border border-white/10 bg-[#16112a]/75 p-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-[#b8955a]">Related</p>
            <h2 className="mt-2 text-2xl text-[#f5f0e8]">相关卡牌</h2>
          </div>
          <p className="text-sm text-[#c8bfa8]">
            {card.arcana === "major" ? "同属大阿尔卡那" : `同属${getSuitLabel(card.suit)}`}
          </p>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {relatedCards.map((relatedCard) => (
            <Link
              className="rounded-[24px] border border-white/10 bg-white/5 p-5 transition hover:border-[#b8955a]/35 hover:bg-white/10"
              href={`/cards/${relatedCard.slug}`}
              key={relatedCard.slug}
            >
              <p className="text-xs uppercase tracking-[0.2em] text-[#b8955a]">{relatedCard.nameEn}</p>
              <h3 className="mt-3 text-lg text-[#f5f0e8]">{relatedCard.name}</h3>
              <p className="mt-3 line-clamp-3 text-sm leading-7 text-[#c8bfa8]">
                {relatedCard.uprightMeaning}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
