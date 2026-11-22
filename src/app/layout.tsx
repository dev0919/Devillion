import type { Metadata } from "next";
import "./globals.css";
import { SiteNav } from "@/components/site-nav";

const description =
  "Seven tech questions a day. Twenty-five seconds each. The obvious answer scores nothing. Find the one-in-a-devillion answer.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.DEVILION_SITE_URL ?? "http://localhost:3000"),
  title: "Devillion — one in a devillion",
  description,
  openGraph: {
    title: "Devillion — one in a devillion",
    description,
    siteName: "Devillion",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Devillion — one in a devillion",
    description,
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <SiteNav />
        <main className="mx-auto w-full max-w-5xl px-5 pb-24 pt-8 sm:px-8">{children}</main>
        <footer className="border-t border-line/70">
          <div className="mx-auto flex w-full max-w-5xl flex-col gap-2 px-5 py-8 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <span className="mono tracking-[0.18em] uppercase">Devillion · one in a devillion</span>
            <span>7 prompts · 25s each · 175 max · one in a devillion</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
