const milestones = [
  "Phase 0: 项目初始化完成",
  "Phase 1: 构建抽牌、牌阵与 AI 解读 MVP",
  "Phase 2: 接入用户、配额与付费",
  "Phase 3: 增加分享、每日运势与 SEO"
];

export default function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-20">
      <div className="w-full max-w-5xl rounded-[32px] border border-[#b8955a]/20 bg-[#16112a]/80 p-10 shadow-2xl shadow-black/30 backdrop-blur">
        <div className="mb-10 inline-flex rounded-full border border-[#b8955a]/30 px-4 py-1 text-xs uppercase tracking-[0.35em] text-[#b8955a]">
          Arcana / Phase 0
        </div>
        <div className="grid gap-10 lg:grid-cols-[1.35fr_0.9fr]">
          <section>
            <h1 className="max-w-3xl font-serif text-5xl leading-tight text-[#f5f0e8] sm:text-6xl">
              塔罗心理探索平台的 Next.js 全栈骨架已经就位
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-[#c8bfa8]">
              当前仓库已统一为 Next.js App Router 架构，后续将在这个单仓内继续落地抽牌流程、AI 解读、
              用户系统与商业化能力。
            </p>
            <div className="mt-8">
              <a
                className="inline-flex rounded-full bg-[#b8955a] px-6 py-3 text-sm font-medium text-[#16112a] transition hover:opacity-90"
                href="/reading"
              >
                进入占卜流程
              </a>
            </div>
          </section>
          <aside className="rounded-[24px] border border-white/10 bg-black/10 p-6">
            <p className="text-sm uppercase tracking-[0.3em] text-[#b8955a]">Roadmap</p>
            <ul className="mt-5 space-y-4 text-sm text-[#ede6d3]">
              {milestones.map((item) => (
                <li key={item} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  {item}
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </main>
  );
}
