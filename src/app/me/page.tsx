import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { profileStats } from "@/lib/social";
import { MAX_SCORE, tierInfo } from "@/lib/game-shared";

export const metadata: Metadata = { title: "Your profile — Techillion" };

export default async function MePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const stats = profileStats(user.id, user.username, user.createdAt);
  const joined = new Date(stats.createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="panel relative overflow-hidden p-7 sm:p-9">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-mint/30 bg-mint/10 text-2xl font-semibold text-mint">
              {user.username.slice(0, 1).toUpperCase()}
            </div>
            <div>
              <p className="mono text-xs tracking-[0.2em] text-muted uppercase">Diver profile</p>
              <h1 className="mt-1 text-3xl font-semibold tracking-tight">@{stats.username}</h1>
              <p className="mt-1 text-xs text-muted">
                Joined {joined} · {stats.followers} follower{stats.followers === 1 ? "" : "s"} · following{" "}
                {stats.following}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href="/friends" className="btn btn-ghost">
              Friends
            </Link>
            <Link href="/play" className="btn btn-primary">
              Daily dive
            </Link>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        {[
          { label: "Streak", value: `${stats.streak}d`, hint: "consecutive dives" },
          { label: "Best", value: stats.bestScore === null ? "—" : String(stats.bestScore), hint: `out of ${MAX_SCORE}` },
          { label: "Average", value: stats.avgScore === null ? "—" : String(stats.avgScore), hint: "daily score" },
          { label: "Dives", value: String(stats.totalDives), hint: "daily runs finished" },
        ].map((card) => (
          <div key={card.label} className="panel-flat px-4 py-4">
            <p className="mono text-[10px] tracking-[0.16em] text-muted uppercase">{card.label}</p>
            <p className="mt-1 text-2xl font-semibold text-mint">{card.value}</p>
            <p className="mt-1 text-[11px] text-muted">{card.hint}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="panel p-6">
          <h2 className="text-sm font-semibold tracking-wide">Today</h2>
          {stats.todayScore === null ? (
            <div className="mt-5 rounded-xl border border-dashed border-line px-5 py-8 text-center">
              <p className="text-sm text-muted">You have not finished today&apos;s dive.</p>
              <Link href="/play" className="btn btn-primary mt-4">
                Start dive
              </Link>
            </div>
          ) : (
            <div className="mt-5">
              <div className="flex items-end gap-2">
                <span className="text-5xl font-semibold text-mint">{stats.todayScore}</span>
                <span className="mono pb-1.5 text-xs text-muted">/ {MAX_SCORE}</span>
              </div>
              <p className="mt-2 text-sm text-muted">
                {stats.todayRank ? `Currently rank #${stats.todayRank} on today's board.` : "Finished today's dive."}
              </p>
              <div className="mt-5 flex gap-2">
                <Link href="/leaderboard" className="btn btn-ghost !py-2 text-xs">
                  See today&apos;s board
                </Link>
                <Link href="/unlimited" className="btn btn-ghost !py-2 text-xs">
                  Unlimited
                </Link>
              </div>
            </div>
          )}
        </section>

        <section className="panel p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold tracking-wide">Recent dives</h2>
            <Link href="/archive" className="text-xs text-mint hover:underline">
              Archive
            </Link>
          </div>
          {stats.recent.length === 0 ? (
            <p className="mt-5 text-sm text-muted">No finished dives yet. Your history will land here.</p>
          ) : (
            <ul className="mt-4 space-y-2">
              {stats.recent.map((dive) => (
                <li key={dive.day} className="flex items-center gap-3 rounded-lg bg-white/[0.02] px-3 py-2.5">
                  <span className="mono w-24 text-xs text-muted">{dive.day}</span>
                  <span className="flex-1 text-sm tracking-[0.12em]">
                    {dive.grid.map((tier, i) => (
                      <span key={i} title={tierInfo(tier).name}>
                        {tierInfo(tier).square}
                      </span>
                    ))}
                  </span>
                  <span className="mono text-sm font-semibold text-mint">{dive.score}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
