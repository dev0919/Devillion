import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { dayBoard, dayRecap } from "@/lib/share";
import { getCurrentUser } from "@/lib/auth";
import { formatMs, tierInfo } from "@/lib/game-shared";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ day: string }>;
}): Promise<Metadata> {
  const { day } = await params;
  const recap = await dayRecap(day);
  if (!recap) return { title: "Day not found — Techillion" };
  return {
    alternates: { canonical: `/archive/${day}` },
    title: `Dive #${recap.number} (${day}) — Techillion`,
    description: recap.reveal
      ? `The seven prompts from Techillion dive #${recap.number}, the rare references, and how everyone answered.`
      : `The board for today's Techillion dive #${recap.number}. Prompts stay sealed until the day ends.`,
  };
}

export default async function DayPage({ params }: { params: Promise<{ day: string }> }) {
  const { day } = await params;
  const recap = await dayRecap(day);
  if (!recap) notFound();

  const viewer = await getCurrentUser();
  const board = await dayBoard(day, viewer?.id ?? null);

  return (
    <div className="mx-auto max-w-3xl">
      <span className="mono text-xs tracking-[0.2em] text-muted uppercase">
        {recap.isToday ? "In progress" : "The descent log"}
      </span>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
        Dive #{recap.number} · {recap.day}
      </h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
        {recap.reveal
          ? "The seven prompts of the day, the reference answers, and how the field answered."
          : "Prompts stay sealed until the day ends at midnight UTC — no spoilers. The board is live."}
      </p>

      <div className="mt-8 space-y-8">
        {recap.reveal ? (
          <section className="panel p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold tracking-wide">The seven prompts</h2>
              <span className="mono text-xs text-muted">
                {recap.players} finisher{recap.players === 1 ? "" : "s"}
                {recap.topScore !== null ? ` · top ${recap.topScore}` : ""}
              </span>
            </div>
            <ol className="mt-4 space-y-2">
              {recap.prompts.map((prompt) => (
                <li key={prompt.index} className="rounded-xl border border-line/70 bg-white/[0.02] px-4 py-3">
                  <div className="flex items-start gap-3">
                    <span className="mono mt-0.5 text-xs text-muted">{prompt.index + 1}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{prompt.text}</p>
                      <p className="mono mt-1 text-xs text-muted">
                        reference: {prompt.source ? (
                          <a className="text-lilac underline" href={prompt.source}>{prompt.reference}</a>
                        ) : <span className="text-lilac">{prompt.reference}</span>}
                        {prompt.topAnswer ? (
                          <>
                            {" "}· most matched:{" "}
                            <span className="text-ink">{prompt.topAnswer.value}</span>{" "}
                            ({prompt.topAnswer.count}× · {tierInfo(prompt.topAnswer.tier).name})
                          </>
                        ) : (
                          " · no one matched a listed answer"
                        )}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        ) : (
          <div className="panel px-6 py-10 text-center">
            <p className="mono text-3xl tracking-[0.3em] text-muted">✕ ✕ ✕ ✕ ✕ ✕ ✕</p>
            <p className="mt-4 text-sm text-muted">
              Sealed until midnight UTC. Come back to see the prompts, references, and what everyone answered.
            </p>
            <Link href="/play" className="btn btn-primary mt-6">
              Play today&apos;s dive
            </Link>
          </div>
        )}

        <section className="panel overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4">
            <h2 className="text-sm font-semibold tracking-wide">Board</h2>
            <span className="mono text-xs text-muted">
              {board.length} finisher{board.length === 1 ? "" : "s"}
            </span>
          </div>
          {board.length === 0 ? (
            <p className="px-6 pb-8 text-sm text-muted">No one has finished this dive yet.</p>
          ) : (
            <div className="divide-y divide-line/60">
              {board.map((entry) => (
                <div key={entry.rank} className="flex items-center gap-3 px-6 py-3">
                  <span className="mono w-6 text-xs text-muted">{entry.rank}</span>
                  <Link
                    href={`/users/${entry.username}`}
                    className={`min-w-0 flex-1 truncate text-sm hover:text-mint ${entry.isMe ? "font-semibold text-mint" : ""}`}
                  >
                    {entry.username}
                  </Link>
                  <span className="mono hidden text-xs tracking-[0.12em] sm:block">
                    {entry.grid.map((tier) => tierInfo(tier).square).join("")}
                  </span>
                  <span className="mono w-16 text-right text-xs text-muted">{formatMs(entry.totalMs)}</span>
                  <span className="mono w-10 text-right text-sm font-semibold text-mint">{entry.score}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="flex items-center justify-between text-xs text-muted">
          <Link href="/archive" className="hover:text-ink">
            ← All dives
          </Link>
          <Link href={`/leaderboard?day=${recap.day}`} className="hover:text-ink">
            Full leaderboard →
          </Link>
        </div>
      </div>
    </div>
  );
}
