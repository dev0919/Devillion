import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { LogoutButton } from "./logout-button";
import { SiteNavVisibility } from "./site-nav-visibility";

const links = [
  { href: "/play", label: "Daily" },
  { href: "/questions", label: "Questions" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/friends", label: "Friends" },
  { href: "/rooms", label: "Rooms" },
];

export async function SiteNav() {
  const user = await getCurrentUser();

  return (
    <SiteNavVisibility>
      <header className="sticky top-0 z-40 border-b border-line/80 bg-abyss/95">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-2 px-4 py-3 md:gap-4 md:px-8">
          <Link href="/" className="site-logo shrink-0" aria-label="Techillion home" />
          <nav className="order-3 flex w-full min-w-0 items-center justify-between overflow-x-auto text-xs max-[350px]:text-[11px] md:order-2 md:w-auto md:flex-1 md:justify-start md:gap-2 lg:text-sm">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="shrink-0 border border-transparent px-0.5 py-2 lg:px-2 text-muted transition-colors hover:border-line hover:bg-abyss-800 hover:text-mint"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="order-2 ml-auto flex shrink-0 items-center gap-2 md:order-3">
            {user && !user.isGuest ? (
              <>
                <Link
                  href="/me"
                  className="mono max-w-24 truncate border border-line px-2 py-1.5 text-[11px] text-mint transition-colors hover:bg-abyss-800"
                >
                  @{user.username}
                </Link>
                <LogoutButton />
              </>
            ) : (
              <>
                <Link href="/login" className="btn btn-ghost !px-2 !py-2 sm:!px-3 text-xs">
                  Log in
                </Link>
                <Link href="/signup" className="btn btn-primary !px-2 !py-2 sm:!px-3 text-xs">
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
