import { redirect } from "next/navigation";
import Link from "next/link";
import { listReadingsByUser } from "@/lib/db/readings";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function JournalPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const readings = await listReadingsByUser(user.id);

  return (
    <main className="mx-auto flex min-h-[calc(100vh-73px)] w-full max-w-5xl px-6 py-12">
      <section className="w-full rounded-[28px] border border-white/10 bg-[#16112a]/80 p-8">
        <p className="text-xs uppercase tracking-[0.35em] text-[#b8955a]">Journal</p>
        <h1 className="mt-4 text-3xl text-[#f5f0e8]">占卜日记</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-[#c8bfa8]">
          当前页面已经开始读取 `readings` 表。后续还会继续补筛选、情绪标记、公开分享和完整解读状态。
        </p>

        {readings.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-lg text-[#f5f0e8]">还没有历史记录</p>
            <p className="mt-3 text-sm leading-7 text-[#c8bfa8]">
              先去完成一次占卜；如果你已经占卜过但这里为空，通常表示数据库 migration 还没有真正执行。
            </p>
            <Link
              className="mt-5 inline-flex rounded-full bg-[#b8955a] px-5 py-3 text-sm font-medium text-[#16112a]"
              href="/reading"
            >
              开始占卜
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {readings.map((reading) => (
              <Link
                className="block rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:border-[#b8955a]/35 hover:bg-white/10"
                href={`/reading/${reading.id}`}
                key={reading.id}
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.25em] text-[#b8955a]">
                      {reading.spreadType} / {reading.direction}
                    </p>
                    <h2 className="mt-3 text-xl text-[#f5f0e8]">
                      {reading.keyQuote ?? "暂无核心金句"}
                    </h2>
                  </div>
                  <p className="text-sm text-[#c8bfa8]">
                    {new Date(reading.createdAt).toLocaleString("zh-CN")}
                  </p>
                </div>
                <p className="mt-4 line-clamp-2 text-sm leading-7 text-[#c8bfa8]">
                  {reading.resultFree ?? "暂无摘要"}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
