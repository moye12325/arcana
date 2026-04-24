import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ReadingResultPanel } from "@/components/reading/ReadingResultPanel";
import { getReadingById } from "@/lib/db/readings";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function ReadingDetailPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?redirectTo=/reading/${id}`);
  }

  const reading = await getReadingById(id);

  if (!reading || (!reading.isPublic && reading.userId !== user.id)) {
    notFound();
  }

  return (
    <main className="mx-auto flex min-h-[calc(100vh-73px)] w-full max-w-7xl flex-col gap-10 px-6 py-12">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-[#b8955a]">Reading Detail</p>
          <h1 className="mt-3 text-4xl text-[#f5f0e8]">占卜记录详情</h1>
          <p className="mt-3 text-sm leading-7 text-[#c8bfa8]">
            这条记录已经从数据库读取，后续会在这里继续扩展完整解读、分享和追踪能力。
          </p>
        </div>
        <Link
          className="rounded-full border border-white/10 px-5 py-3 text-sm text-[#ede6d3] transition hover:border-[#b8955a]/35 hover:text-[#f5f0e8]"
          href="/journal"
        >
          返回占卜日记
        </Link>
      </section>
      <ReadingResultPanel reading={reading} />
    </main>
  );
}
