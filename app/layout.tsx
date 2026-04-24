import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ARCANA",
  description: "Tarot-based self-exploration with AI-guided interpretation."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
