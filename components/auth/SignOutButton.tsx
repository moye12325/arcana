"use client";

import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function SignOutButton() {
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <button
      className="rounded-full border border-white/10 px-4 py-2 text-sm text-[#ede6d3] transition hover:border-[#b8955a]/35 hover:text-[#f5f0e8]"
      onClick={handleSignOut}
      type="button"
    >
      退出登录
    </button>
  );
}
