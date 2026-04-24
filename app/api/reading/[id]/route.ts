import { NextResponse } from "next/server";
import { getReadingById } from "@/lib/db/readings";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  const reading = await getReadingById(id);

  if (!reading) {
    return NextResponse.json(
      {
        ok: false,
        error: "未找到对应的占卜记录。"
      },
      { status: 404 }
    );
  }

  if (!reading.isPublic && (!user || reading.userId !== user.id)) {
    return NextResponse.json(
      {
        ok: false,
        error: "你没有权限查看这条记录。"
      },
      { status: 403 }
    );
  }

  return NextResponse.json({
    ok: true,
    reading
  });
}
