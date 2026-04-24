import { createClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "@/lib/env";

export function createSupabaseAdminClient() {
  const supabaseEnv = getSupabaseEnv();

  return createClient(supabaseEnv.supabaseUrl, supabaseEnv.supabaseServiceRoleKey, {
    auth: {
      persistSession: false
    }
  });
}
