import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { diveNumber, todayKey } from "@/lib/daily";
import { leaderboard } from "@/lib/social";
import { MAX_SCORE, ROUNDS_PER_DIVE, ROUND_MS, TIERS, formatMs } from "@/lib/game-shared";

export default async function Home() {
  const day = todayKey();
  const user = await getCurrentUser();
  const board = leaderboard(day, "global", user?.id ?? null);
  const top = board.slice(0, 5);
  const number = diveNumber(day);

  return (
    <div className="flex flex-col gap-20">
      <section className="relative overflow-hidden rounded-3xl border border-line/80 px-6 py-16 sm:px-12 sm:py-24">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-70" />
        <div className="relative mx-auto max-w-3xl text-center">
          <span className="chip mx-auto mb-6">
            <span className="h-1.5 w-1.5 rounded-full bg-mint breathe" />
            Dive #{number} is live
          </span>
          <h1 className="text-balance text-5xl font-semibold tracking-tight sm:text-7xl">
            One in a <span className="text-mint glow-mint">devillion</span>.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted">
            Seven tech questions a day. Twenty-five seconds each. Everyone gets the same prompts.
            The obvious answer scores nothing — the deeper you go, the more it&apos;s worth.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link href={user ? "/play" : "/signup"} className="btn btn-primary !px-6 !py-3 text-base">
              {user ? "Start today's dive" : "Create your account"}
            </Link>
            <Link href="/leaderboard" className="btn btn-ghost !px-6 !py-3 text-base">
              Today&apos;s leaderboard
            </Link>
          </div>
          <p className="mono mt-6 text-xs tracking-[0.16em] text-muted uppercase">
            {board.length} diver{board.length === 1 ? "" : "s"} today
            {board[0] ? ` · best ${board[0].score}/${MAX_SCORE}` : " · be the first"}
          </p>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          {
            step: "01",
            title: "Same seven prompts",
            body: "A fresh, category-balanced set drops every day. No practice run, no second attempt.",
          },
          {
            step: "02",
            title: "25 seconds each",
            body: "Answer fast. The timer is server-enforced, so reloading the page will not buy you time.",
          },
          {
            step: "03",
            title: "Rare answers win",
            body: "Name the obvious thing and score zero. Reach the abyss and each answer is worth 25.",
          },
        ].map((item) => (
          <div key={item.step} className="panel p-6">
            <span className="mono text-xs tracking-[0.2em] text-mint-dim">{item.step}</span>
            <h2 className="mt-3 text-lg font-semibold">{item.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <span className="mono text-xs tracking-[0.2em] text-muted uppercase">The depth scale</span>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight">How deep can you go?</h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
            Every answer lands on a tier. Surface answers are the ones everyone shouts first. A
            Devillion answer is the one that makes the group chat go quiet.
          </p>
          <div className="mt-7 space-y-2">
            {TIERS.map((tier) => (
              <div
                key={tier.id}
                className="flex items-center gap-4 rounded-xl border border-line/70 bg-white/[0.02] px-4 py-3"
              >
                <span className="text-xl leading-none">{tier.square}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm font-semibold" style={{ color: tier.color }}>
                      {tier.name}
                    </span>
                    <span className="mono text-xs text-muted">{tier.points} pts</span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted">{tier.blurb}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel p-6 sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="mono text-xs tracking-[0.2em] text-muted uppercase">Today</span>
              <h2 className="mt-1 text-xl font-semibold">Top of the water</h2>
            </div>
            <span className="chip">{roundsLabel()}</span>
          </div>

          {top.length === 0 ? (
            <div className="mt-8 rounded-xl border border-dashed border-line px-5 py-10 text-center">
              <p className="text-sm text-muted">Nobody has finished today&apos;s dive yet.</p>
              <Link href={user ? "/play" : "/signup"} className="btn btn-primary mt-5">
                Take the first slot
              </Link>
            </div>
          ) : (
            <ol className="mt-6 space-y-2">
              {top.map((entry) => (
                <li
                  key={`${entry.rank}-${entry.username}`}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 ${
                    entry.isMe ? "bg-mint/10 ring-1 ring-mint/25" : "bg-white/[0.02]"
                  }`}
                >
                  <span className="mono w-6 text-xs text-muted">{entry.rank}</span>
                  <Link
                    href={`/users/${entry.username}`}
                    className="min-w-0 flex-1 truncate text-sm hover:text-mint"
                  >
                    {entry.username}
                  </Link>
                  <span className="mono text-xs text-muted">{entry.grid.map((t) => TIERS[t]?.square).join("")}</span>
                  <span className="mono w-10 text-right text-sm font-semibold text-mint">{entry.score}</span>
                </li>
              ))}
            </ol>
          )}

          <div className="mt-6 flex items-center justify-between border-t border-line/70 pt-4">
            <Link href="/leaderboard" className="text-xs text-mint hover:underline">
              Full leaderboard →
            </Link>
            <span className="mono text-[11px] text-muted">{formatMs(ROUND_MS)} per prompt</span>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden rounded-3xl border border-mint/20 bg-gradient-to-br from-mint/[0.09] via-transparent to-lilac/[0.06] px-6 py-12 text-center sm:px-12">
        <h2 className="text-3xl font-semibold tracking-tight">Think you know tech?</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted">
          Prove it against the daily set, your friends, or a live room of up to eight people.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href={user ? "/play" : "/signup"} className="btn btn-primary !px-6 !py-3">
            {user ? `Play dive #${number}` : "Start diving"}
          </Link>
          <Link href="/rooms" className="btn btn-ghost !px-6 !py-3">
            Host a live room
          </Link>
        </div>
      </section>
    </div>
  );
}

function roundsLabel(): string {
  return `${ROUNDS_PER_DIVE} rounds`;
}
