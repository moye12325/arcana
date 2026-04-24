"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type AuthMode = "login" | "register";

type AuthFormProps = {
  mode: AuthMode;
  redirectTo?: string;
};

export function AuthForm({ mode, redirectTo = "/profile" }: AuthFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function syncBusinessUser() {
    await fetch("/api/auth/sync", {
      method: "POST"
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const supabase = createSupabaseBrowserClient();

      if (mode === "register") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: nickname ? { nickname } : undefined
          }
        });

        if (signUpError) {
          throw signUpError;
        }

        if (data.session) {
          await syncBusinessUser();
        }

        setSuccess("注册请求已提交。如果当前项目启用了邮箱确认，请先完成邮箱验证。");
      } else {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (signInError) {
          throw signInError;
        }

        if (data.session) {
          await syncBusinessUser();
        }

        router.replace(redirectTo);
        router.refresh();
      }
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "认证失败。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-[28px] border border-white/10 bg-[#16112a]/80 p-8 shadow-2xl shadow-black/30">
      <p className="text-xs uppercase tracking-[0.35em] text-[#b8955a]">
        {mode === "login" ? "Login" : "Register"}
      </p>
      <h1 className="mt-4 text-3xl text-[#f5f0e8]">
        {mode === "login" ? "登录 ARCANA" : "创建 ARCANA 账户"}
      </h1>
      <p className="mt-3 text-sm leading-7 text-[#c8bfa8]">
        {mode === "login"
          ? "登录后可进入个人中心与后续的占卜记录系统。"
          : "当前先完成 Supabase Auth 基础注册流程，业务资料页后续再扩展。"}
      </p>

      <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
        {mode === "register" ? (
          <label className="block">
            <span className="mb-2 block text-sm text-[#c8bfa8]">昵称</span>
            <input
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-[#f5f0e8] outline-none focus:border-[#b8955a]/50"
              onChange={(event) => setNickname(event.target.value)}
              placeholder="例如：Sirius"
              value={nickname}
            />
          </label>
        ) : null}

        <label className="block">
          <span className="mb-2 block text-sm text-[#c8bfa8]">邮箱</span>
          <input
            autoComplete="email"
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-[#f5f0e8] outline-none focus:border-[#b8955a]/50"
            onChange={(event) => setEmail(event.target.value)}
            required
            type="email"
            value={email}
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm text-[#c8bfa8]">密码</span>
          <input
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-[#f5f0e8] outline-none focus:border-[#b8955a]/50"
            minLength={6}
            onChange={(event) => setPassword(event.target.value)}
            required
            type="password"
            value={password}
          />
        </label>

        {error ? <p className="text-sm text-[#f4a7a7]">{error}</p> : null}
        {success ? <p className="text-sm text-[#b9ddb0]">{success}</p> : null}

        <button
          className="w-full rounded-full bg-[#b8955a] px-6 py-3 text-sm font-medium text-[#16112a] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={loading}
          type="submit"
        >
          {loading
            ? "处理中..."
            : mode === "login"
              ? "登录"
              : "创建账户"}
        </button>
      </form>

      <div className="mt-6 text-sm text-[#c8bfa8]">
        {mode === "login" ? "还没有账户？" : "已经有账户？"}
        {" "}
        <Link
          className="text-[#f5f0e8] underline decoration-[#b8955a]/40 underline-offset-4"
          href={mode === "login" ? "/register" : "/login"}
        >
          {mode === "login" ? "去注册" : "去登录"}
        </Link>
      </div>
    </div>
  );
}
