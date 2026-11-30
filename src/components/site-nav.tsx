import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { LogoutButton } from "./logout-button";
import { SiteNavVisibility } from "./site-nav-visibility";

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
    <SiteNavVisibility>
    <header className="sticky top-0 z-40 border-b border-line/80 bg-abyss/95">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-4 px-5 py-3 sm:px-8">
        <Link href="/" className="mono flex shrink-0 items-center gap-2 text-sm font-bold tracking-[0.2em] text-ink">
          <span className="inline-block h-2 w-2 bg-mint" />
          TECHILLION
        </Link>

        <nav className="order-3 -mx-1 flex w-full min-w-0 items-center gap-1 overflow-x-auto text-[11px] sm:order-2 sm:mx-0 sm:w-auto sm:flex-1 sm:text-xs">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="shrink-0 border border-transparent px-2.5 py-1.5 text-muted transition-colors hover:border-line hover:bg-abyss-800 hover:text-mint"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="order-2 ml-auto flex shrink-0 items-center gap-2 sm:order-3">
          {user && !user.isGuest ? (
            <>
              <Link
                href="/me"
                className="mono border border-line px-2 py-1.5 text-[11px] text-mint transition-colors hover:bg-abyss-800"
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
    </SiteNavVisibility>
  );
}
