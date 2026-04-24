import { NextResponse } from "next/server";
import { ensureBusinessUser } from "@/lib/db/users";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST() {
  try {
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

    const syncedUser = await ensureBusinessUser(user);

    return NextResponse.json({
      ok: true,
      user: syncedUser
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "用户同步失败。"
      },
      { status: 500 }
    );
  }
}
