import { NextResponse } from "next/server";
import { listReadingsByUser } from "@/lib/db/readings";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      {
        ok: false,
        error: "当前没有登录会话。"
      },
      { status: 401 }
    );
  }

  const readings = await listReadingsByUser(user.id);

  return NextResponse.json({
    ok: true,
    readings
  });
}
