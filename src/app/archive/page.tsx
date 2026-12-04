import type { Metadata } from "next";
import Link from "next/link";
import { archiveDays } from "@/lib/social";
import { todayKey } from "@/lib/daily";
import { MAX_SCORE } from "@/lib/game-shared";

export const metadata: Metadata = { alternates: { canonical: "/archive" }, title: "Archive — Techillion" };

export default async function ArchivePage() {
  const days = await archiveDays(30);
  const today = todayKey();

  return (
    <div className="mx-auto max-w-3xl">
      <span className="mono text-xs tracking-[0.2em] text-muted uppercase">Every descent</span>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Archive</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
        Past daily dives, their prompts and how the field answered. Today&apos;s prompts stay sealed
        until the day ends.
      </p>

      <div className="panel mt-8 overflow-hidden">
        {days.length === 0 ? (
          <p className="px-6 py-14 text-center text-sm text-muted">No dives have been played yet.</p>
        ) : (
          <div className="divide-y divide-line/60">
            {days.map((day) => (
              <Link
                key={day.day}
                href={`/archive/${day.day}`}
                className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-white/[0.03]"
              >
                <div className="w-16 shrink-0">
                  <p className="mono text-xs text-muted">#{day.number}</p>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm">
                    {day.day}
                    {day.day === today ? <span className="ml-2 text-[10px] text-mint uppercase">today</span> : null}
                    {day.day < today ? <span className="ml-2 text-[10px] text-lilac uppercase">recap</span> : null}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    {day.players} finisher{day.players === 1 ? "" : "s"}
                    {day.topScore !== null ? ` · top ${day.topScore}/${MAX_SCORE}` : ""}
                  </p>
                </div>
                <span className="text-xs text-muted">Recap →</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
