import { NextResponse } from "next/server";
import type { UserTier } from "@/types";
import { getUserTierById } from "@/lib/db/users";
import { hasSupabaseEnv } from "@/lib/env";
import { getDailyQuota, getQuotaIdentity } from "@/lib/quota";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  let userId: string | null = null;
  let userTier: UserTier = "free";

  if (hasSupabaseEnv()) {
    try {
      const supabase = await createSupabaseServerClient();
      const {
        data: { user }
      } = await supabase.auth.getUser();

      userId = user?.id ?? null;
      if (userId) {
        userTier = await getUserTierById(userId);
      }
    } catch (error) {
      console.error("Failed to load session for quota", error);
    }
  }

  const identity = getQuotaIdentity({
    request,
    userId
  });
  const quota = await getDailyQuota(identity, userTier);

  return NextResponse.json({
    ok: true,
    quota,
    tier: userTier
  });
}
