import Link from "next/link";

const links = [
  { href: "/", label: "首页" },
  { href: "/reading", label: "占卜" },
  { href: "/cards", label: "牌义" },
  { href: "/daily", label: "每日运势" },
  { href: "/pricing", label: "订阅" },
  { href: "/profile", label: "我的" }
] as const;

export default function MainLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#120f1f]/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link className="text-sm uppercase tracking-[0.35em] text-[#b8955a]" href="/">
            Arcana
          </Link>
          <nav className="flex items-center gap-5 text-sm text-[#c8bfa8]">
            {links.map((link) => (
              <Link className="transition hover:text-[#f5f0e8]" href={link.href} key={link.href}>
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      {children}
    </div>
  );
}
