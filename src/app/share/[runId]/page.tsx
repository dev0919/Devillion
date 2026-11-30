import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { publicRun } from "@/lib/share";
import { CATEGORY_LABELS, tierInfo } from "@/lib/game-shared";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ runId: string }>;
}): Promise<Metadata> {
  const { runId } = await params;
  const run = publicRun(runId);
  if (!run) return { title: "Dive not found — Techillion" };
  const label = run.mode === "daily" && run.diveNumber ? `Daily dive #${run.diveNumber}` : "Unlimited dive";
  return {
    robots: { index: false, follow: true },
    title: `@${run.username} scored ${run.score} — Techillion`,
    description: `${label}: ${run.score}/${run.maxScore} across seven tech prompts. Can you go deeper?`,
  };
}

export default async function SharePage({ params }: { params: Promise<{ runId: string }> }) {
  const { runId } = await params;
  const run = publicRun(runId);
  if (!run) notFound();

  const grid = run.grid.map((tier) => tierInfo(tier).square).join("");
  const label =
    run.mode === "daily" && run.diveNumber ? `Daily dive #${run.diveNumber}` : "Unlimited dive";

  return (
    <div className="mx-auto max-w-3xl">
      <div className="panel overflow-hidden">
        <div className="border-b border-line/70 bg-gradient-to-br from-mint/[0.08] via-transparent to-transparent p-8 text-center sm:p-10">
          <span className="chip">{label}</span>
          <p className="mt-5 text-sm text-muted">
            <Link href={`/users/${run.username}`} className="text-ink hover:text-mint">
              @{run.username}
            </Link>{" "}
            descended and surfaced with
          </p>
          <div className="mt-3 flex items-end justify-center gap-2">
            <span className="text-6xl font-semibold tracking-tight text-mint">{run.score}</span>
            <span className="mono pb-2 text-sm text-muted">/ {run.maxScore}</span>
          </div>
          <p className="mono mt-3 text-lg tracking-[0.18em]">{grid}</p>
          {run.rank && run.totalPlayers ? (
            <p className="mt-4 text-sm text-muted">
              Rank #{run.rank} of {run.totalPlayers} that day
            </p>
          ) : null}
        </div>

        <div className="p-6 sm:p-8">
          {run.reveal ? <ol className="space-y-2">
            {run.rounds.map((round) => {
              const tier = tierInfo(round.tier);
              return (
                <li key={round.index} className="rounded-xl border border-line/70 bg-white/[0.02] px-4 py-3">
                  <div className="flex items-start gap-3">
                    <span className="text-lg leading-none">{tier.square}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{round.prompt}</p>
                      <p className="mono mt-1 text-xs text-muted">
                        <span className="tracking-[0.14em] uppercase">{CATEGORY_LABELS[round.category] ?? round.category}</span>
                      </p>
                      <p className="mono mt-1 text-xs text-muted">
                        answer: <span className="text-ink">{round.answer || "—"}</span> · reference:{" "}
                        <span className="text-lilac">{round.reference}</span>
                      </p>
                    </div>
                    <span className="mono shrink-0 text-sm" style={{ color: tier.color }}>
                      +{round.points}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol> : run.mode === "daily" ? (
            <p className="text-center text-sm text-muted">Round details unlock after the daily reset.</p>
          ) : null}

          <p className="mt-6 text-center text-xs text-muted">
            The obvious answer scores nothing. The rare one is one in a techillion.
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link href="/play" className="btn btn-primary">
          Play today&apos;s dive
        </Link>
        <Link href={`/users/${run.username}`} className="btn btn-ghost">
          @{run.username}&apos;s profile
        </Link>
      </div>
    </div>
  );
}
