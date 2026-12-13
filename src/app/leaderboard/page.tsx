import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { diveNumber, isDayKey, shiftDay, todayKey } from "@/lib/daily";
import { leaderboard } from "@/lib/social";
import { MAX_SCORE, formatMs, tierInfo } from "@/lib/game-shared";

export const metadata: Metadata = { alternates: { canonical: "/leaderboard" }, title: "Leaderboard — Techillion" };

type Search = { scope?: string; day?: string };

export default async function LeaderboardPage({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams;
  const today = todayKey();
  const scope = params.scope === "friends" ? "friends" : "global";
  const day = isDayKey(params.day) ? params.day : today;

  const user = await getCurrentUser();
  const signedIn = Boolean(user);
  const entries = scope === "friends" && !user ? [] : await leaderboard(day, scope, user?.id ?? null);

  const isToday = day === today;
  const topScore = entries[0]?.score ?? null;
  const average =
    entries.length > 0 ? Math.round((entries.reduce((sum, entry) => sum + entry.score, 0) / entries.length) * 10) / 10 : null;

  const tabHref = (nextScope: "global" | "friends") =>
    `/leaderboard?scope=${nextScope}${isToday ? "" : `&day=${day}`}`;

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="mono text-xs tracking-[0.2em] text-muted uppercase">
            {isToday ? "Daily beta · estimated tiers" : "Archive board"}
          </span>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            {isToday ? `Dive #${diveNumber(day)}` : day}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {entries.length} finisher{entries.length === 1 ? "" : "s"}
            {topScore !== null ? ` · top ${topScore}/${MAX_SCORE}` : ""}
            {average !== null ? ` · avg ${average}` : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex border border-line bg-abyss-900 p-1">
            <Link
              href={tabHref("global")}
              className={`px-3 py-1.5 text-sm ${scope === "global" ? "bg-sand text-abyss font-semibold" : "text-muted hover:text-ink"}`}
            >
              Global
            </Link>
            <Link
              href={tabHref("friends")}
              className={`px-3 py-1.5 text-sm ${scope === "friends" ? "bg-sand text-abyss font-semibold" : "text-muted hover:text-ink"}`}
            >
              Friends
            </Link>
          </div>
          <div className="flex items-center gap-1">
            <Link
              href={`/leaderboard?scope=${scope}&day=${shiftDay(day, -1)}`}
              className="btn btn-ghost !px-2.5 !py-1.5 text-xs"
              aria-label="Previous day"
            >
              ←
            </Link>
            {!isToday ? (
              <Link href={`/leaderboard?scope=${scope}&day=${shiftDay(day, 1)}`} className="btn btn-ghost !px-2.5 !py-1.5 text-xs">
                →
              </Link>
            ) : null}
            {!isToday ? (
              <Link href={`/leaderboard?scope=${scope}`} className="btn btn-ghost !px-2.5 !py-1.5 text-xs">
                Today
              </Link>
            ) : null}
          </div>
        </div>
      </div>

      <div className="panel mt-7 overflow-hidden">
        {scope === "friends" && !signedIn ? (
          <div className="px-6 py-16 text-center">
            <p className="text-sm text-muted">Sign in to see how your friends are diving.</p>
            <Link href="/login" className="btn btn-primary mt-5">
              Log in
            </Link>
          </div>
        ) : entries.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-sm text-muted">
              {scope === "friends"
                ? "No friends on this board yet. Follow some divers and check back."
                : isToday
                  ? "No finishers yet today. The water is open."
                  : "Nobody finished a dive on this day."}
            </p>
            <div className="mt-5 flex justify-center gap-2">
              {isToday ? (
                <Link href="/play" className="btn btn-primary">
                  Take the first slot
                </Link>
              ) : null}
              {scope === "friends" ? (
                <Link href="/friends" className="btn btn-ghost">
                  Find friends
                </Link>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="divide-y divide-line/60">
            <div className="mono hidden grid-cols-[2.5rem_1fr_auto_5rem_4.5rem] gap-3 px-5 py-3 text-[10px] tracking-[0.14em] text-muted uppercase sm:grid">
              <span>#</span>
              <span>Diver</span>
              <span>Depth</span>
              <span className="text-right">Score</span>
              <span className="text-right">Time</span>
            </div>
            {entries.map((entry) => (
              <div
                key={`${entry.rank}-${entry.username}`}
                className={`grid grid-cols-[2rem_1fr_auto] items-center gap-3 px-5 py-3 sm:grid-cols-[2.5rem_1fr_auto_5rem_4.5rem] ${
                  entry.isMe ? "bg-mint/[0.07]" : ""
                }`}
              >
                <span className={`mono text-sm ${entry.rank <= 3 ? "text-mint" : "text-muted"}`}>{entry.rank}</span>
                <div className="min-w-0">
                  <Link
                    href={`/users/${entry.username}`}
                    className={`truncate text-sm hover:text-mint ${entry.isMe ? "font-semibold text-mint" : ""}`}
                  >
                    {entry.username}
                    {entry.isMe ? <span className="ml-2 text-[10px] text-muted uppercase">you</span> : null}
                  </Link>
                  <p className="mono mt-0.5 text-xs tracking-[0.12em] sm:hidden">
                    {entry.grid.map((tier, i) => (
                      <span key={i} title={tierInfo(tier).name}>
                        {tierInfo(tier).square}
                      </span>
                    ))}
                  </p>
                </div>
                <span className="mono hidden text-sm tracking-[0.12em] sm:block">
                  {entry.grid.map((tier, i) => (
                    <span key={i} title={tierInfo(tier).name}>
                      {tierInfo(tier).square}
                    </span>
                  ))}
                </span>
                <span className="mono text-right text-sm font-semibold text-ink">{entry.score}</span>
                <span className="mono hidden text-right text-xs text-muted sm:block">{formatMs(entry.totalMs)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
        <span>Scores tie-break on total answer time.</span>
        <Link href="/archive" className="text-mint hover:underline">
          Browse the archive →
        </Link>
      </div>
    </div>
  );
}
