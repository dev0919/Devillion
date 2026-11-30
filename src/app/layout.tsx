import Link from "next/link";
import type { Metadata } from "next";
import "./globals.css";
import { SiteNav } from "@/components/site-nav";
import { GameFooterVisibility } from "@/components/game-footer-visibility";

const description =
  "Seven tech questions a day. Twenty-five seconds each. The obvious answer scores nothing. Find the one-in-a-techillion answer.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.DEVILION_SITE_URL ?? "http://localhost:3000"),
  title: "Techillion — one in a techillion",
  description,
  openGraph: {
    title: "Techillion — one in a techillion",
    description,
    siteName: "Techillion",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Techillion — one in a techillion",
    description,
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <SiteNav />
        <main className="mx-auto min-h-[calc(100vh-1rem)] w-full max-w-6xl px-5 pb-8 pt-4 sm:px-8">{children}</main>
        <GameFooterVisibility>
          <footer className="border-t border-line/70">
            <div className="mx-auto flex w-full max-w-5xl flex-col gap-2 px-5 py-8 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
              <span className="mono tracking-[0.18em] uppercase">Techillion · one in a techillion</span>
              <Link href="/rules" className="hover:text-ink">How to play</Link>
            </div>
          </footer>
        </GameFooterVisibility>
      </body>
    </html>
  );
}
