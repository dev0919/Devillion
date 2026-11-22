import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { LogoutButton } from "./logout-button";

const links = [
  { href: "/play", label: "Daily" },
  { href: "/unlimited", label: "Unlimited" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/friends", label: "Friends" },
  { href: "/rooms", label: "Rooms" },
];

export async function SiteNav() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-abyss/85 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3 sm:flex-nowrap sm:px-8">
        <Link href="/" className="mono flex shrink-0 items-center gap-2 text-sm font-semibold tracking-[0.22em] text-ink">
          <span className="inline-block h-2 w-2 rounded-full bg-mint shadow-[0_0_16px_rgba(93,242,179,0.9)]" />
          DEVILION
        </Link>

        <nav className="order-3 -mx-1 flex w-full min-w-0 items-center gap-1 overflow-x-auto text-[13px] sm:order-2 sm:mx-0 sm:w-auto sm:flex-1 sm:text-sm">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="shrink-0 rounded-md px-2.5 py-1.5 text-muted transition-colors hover:bg-white/5 hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="order-2 ml-auto flex shrink-0 items-center gap-2 sm:order-3">
          {user ? (
            <>
              <Link
                href="/me"
                className="mono rounded-md px-2 py-1.5 text-xs text-mint transition-colors hover:bg-white/5"
              >
                @{user.username}
              </Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost !px-3 !py-2 text-xs">
                Log in
              </Link>
              <Link href="/signup" className="btn btn-primary !px-3 !py-2 text-xs">
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
