import type { User as AuthUser } from "@supabase/supabase-js";
import { createSupabaseAdminClient } from "@/lib/db";
import { hasSupabaseEnv } from "@/lib/env";
import type { User } from "@/types";

type DbUserRow = {
  id: string;
  email: string;
  nickname: string | null;
  avatar_url: string | null;
  tier: "free" | "pro" | "premium";
  locale: string;
  disclaimer_accepted_at: string | null;
  last_active_at: string | null;
  created_at: string;
};

function mapDbUser(row: DbUserRow): User {
  return {
    id: row.id,
    email: row.email,
    nickname: row.nickname,
    avatarUrl: row.avatar_url,
    tier: row.tier,
    locale: row.locale,
    disclaimerAcceptedAt: row.disclaimer_accepted_at,
    lastActiveAt: row.last_active_at,
    createdAt: row.created_at
  };
}

export async function ensureBusinessUser(authUser: AuthUser): Promise<User | null> {
  if (!hasSupabaseEnv() || !authUser.email) {
    return null;
  }

  const supabase = createSupabaseAdminClient();
  const { data: existing } = await supabase
    .from("users")
    .select("*")
    .eq("id", authUser.id)
    .maybeSingle<DbUserRow>();

  const payload = {
    id: authUser.id,
    email: authUser.email,
    nickname:
      typeof authUser.user_metadata.nickname === "string"
        ? authUser.user_metadata.nickname
        : existing?.nickname ?? null,
    avatar_url:
      typeof authUser.user_metadata.avatar_url === "string"
        ? authUser.user_metadata.avatar_url
        : existing?.avatar_url ?? null,
    tier: existing?.tier ?? ("free" as const),
    locale: existing?.locale ?? "zh-CN",
    last_active_at: new Date().toISOString()
  };

  const { data, error } = await supabase
    .from("users")
    .upsert(payload, { onConflict: "id" })
    .select("*")
    .single<DbUserRow>();

  if (error) {
    throw error;
  }

  return mapDbUser(data);
}

export async function getUserTierById(userId: string): Promise<User["tier"]> {
  const user = await getBusinessUserById(userId);
  return user?.tier ?? "free";
}

export async function getBusinessUserById(userId: string): Promise<User | null> {
  if (!hasSupabaseEnv()) {
    return null;
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("id", userId)
    .single<DbUserRow>();

  if (error) {
    return null;
  }

  return mapDbUser(data);
}
