import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser, findUserByName } from "@/lib/auth";
import { isFollowing, profileStats } from "@/lib/social";
import { MAX_SCORE, tierInfo } from "@/lib/game-shared";
import { FollowButton } from "@/components/follow-button";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const handle = decodeURIComponent(username);
  return {
    title: `@${handle} — Techillion`,
    description: `Techillion profile for @${handle}: streak, best score, and dive history.`,
  };
}

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const handle = decodeURIComponent(username);
  const row = await findUserByName(handle);
  if (!row) notFound();

  const viewer = await getCurrentUser();
  const stats = await profileStats(row.id, row.username, row.created_at);
  const isMe = viewer?.id === row.id;
  const viewerFollowing = viewer && !isMe ? await isFollowing(viewer.id, row.id) : false;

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
              {row.username.slice(0, 1).toUpperCase()}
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
          <div className="flex flex-wrap gap-2">
            {isMe ? (
              <>
                <Link href="/play" className="btn btn-primary">
                  Daily dive
                </Link>
                <Link href="/me" className="btn btn-ghost">
                  Your stats
                </Link>
              </>
            ) : viewer ? (
              <FollowButton userId={row.id} username={row.username} initialFollowing={viewerFollowing} />
            ) : null}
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

      <section className="panel p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold tracking-wide">Recent dives</h2>
          <span className="mono text-xs text-muted">{stats.totalDives} total</span>
        </div>
        {stats.recent.length === 0 ? (
          <p className="mt-5 text-sm text-muted">
            {isMe ? "No finished dives yet. Your history will land here." : "No finished dives yet."}
          </p>
        ) : (
          <ul className="mt-4 space-y-2">
            {stats.recent.map((dive) => (
              <li key={dive.day} className="flex items-center gap-3 rounded-lg bg-white/[0.02] px-3 py-2.5">
                <Link
                  href={`/leaderboard?day=${dive.day}`}
                  className="mono w-24 shrink-0 text-xs text-muted hover:text-mint"
                >
                  {dive.day}
                </Link>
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
  );
}
