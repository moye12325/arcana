import { AuthForm } from "@/components/auth/AuthForm";

export default async function LoginPage({
  searchParams
}: {
  searchParams: Promise<{ redirectTo?: string }>;
}) {
  const resolvedSearchParams = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-16">
      <AuthForm mode="login" redirectTo={resolvedSearchParams.redirectTo} />
    </main>
  );
}
