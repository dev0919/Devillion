"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { GameWorld } from "@/components/game-world";
import { METERS_PER_POINT } from "@/components/use-dive-motion";
import { depthZone } from "@/lib/depth-zones";
import { tierInfo, type DiveSummary, type RoundResult } from "@/lib/game-shared";

type FinishProps = {
  summary: DiveSummary;
  diveNumber: number | null;
  isGuest: boolean;
  copied: boolean;
  linkCopied: boolean;
  error: string | null;
  onCopy: () => void;
  onCopyLink: () => void;
  onNewDive: () => void;
  onNextDaily: () => void;
  onReportAnswer: (round: RoundResult) => Promise<void>;
};

const depthFormat = new Intl.NumberFormat("en-US");

function roundOutcome(round: RoundResult): string {
  if (round.matched) return round.points === 0 ? "Accepted · common answer" : "Accepted";
  if (!round.answer || round.answer === "No answer") return "No answer";
  return round.timedOut ? "Time expired" : "Unrecognized";
}

export function DiveFinish({
  summary, diveNumber, isGuest, copied, linkCopied, error, onCopy, onCopyLink, onNewDive, onNextDaily, onReportAnswer,
}: FinishProps) {
  const [selectedRound, setSelectedRound] = useState(0);
  const daily = summary.mode === "daily";
  const depth = summary.score * METERS_PER_POINT;
  const zone = depthZone(depth);
  const roundRows = useRef<(HTMLLIElement | null)[]>([]);
  const stops = summary.rounds.reduce<{ round: RoundResult; depth: number }[]>((trail, round) => {
    const depthAtRound = (trail.at(-1)?.depth ?? 0) + round.points * METERS_PER_POINT;
    trail.push({ round, depth: depthAtRound });
    return trail;
  }, []);
  // Choose from a consistent set of scales so shallow dives still have a legible trail.
  const scale = [200, 600, 1200, 2400, 4800, 7000].find((limit) => limit >= depth) ?? 7000;

  return (
    <GameWorld phase="finished" depth={depth}>
      <section className="dive-finish" aria-labelledby="finish-title" style={{ "--finish-accent": zone.color } as CSSProperties}>
        <header className="dive-finish-header">
          <p className="dive-finish-label">{daily && diveNumber !== null ? `Daily dive #${diveNumber}` : "Unlimited dive"}</p>
          <h1 id="finish-title">Dive complete</h1>
          <dl className="dive-finish-metrics">
            <div><dt>Score</dt><dd>{summary.score} <small>/ {summary.maxScore}</small></dd></div>
            <div><dt>Final depth</dt><dd>{depthFormat.format(depth)}<small>m</small></dd></div>
          </dl>
          <p className="dive-finish-zone">{zone.name}</p>
          {daily && summary.rank && summary.totalPlayers ? (
            <p className="dive-finish-rank">Rank #{summary.rank} of {summary.totalPlayers}{summary.streak ? ` · ${summary.streak}-day streak` : ""}</p>
          ) : null}
        </header>

        {daily && summary.comparison && <ScoreComparison comparison={summary.comparison} score={summary.score} maxScore={summary.maxScore} />}

        <div className="dive-finish-actions">
          <button type="button" className="btn btn-primary" onClick={onCopyLink}>{linkCopied ? "Link copied!" : "Share link"}</button>
          <button type="button" className="btn btn-ghost" onClick={onCopy}>{copied ? "Copied!" : "Copy score grid"}</button>
          {daily ? (
            <Link href={isGuest ? "/signup" : "/leaderboard"} className="btn btn-ghost">{isGuest ? "Save my score" : "Leaderboard"}</Link>
          ) : (
            <button type="button" className="btn btn-ghost" onClick={onNewDive}>New dive</button>
          )}
        </div>
        {error && <p className="dive-finish-error" role="alert">{error} <Link href={`/share/${summary.runId}`}>Open share page</Link></p>}

        <section className="dive-finish-log" aria-labelledby="dive-log-title">
          <div className="dive-finish-log-heading">
            <h2 id="dive-log-title">Dive log</h2>
            <p>Depth after each round</p>
          </div>
          <div className="dive-finish-plot">
            <div className="dive-finish-axis" aria-hidden="true"><span>0m</span><span>{depthFormat.format(scale)}m</span></div>
            <ol className="dive-finish-trail" aria-label="Dive depth by round">
              {stops.map(({ round, depth: stopDepth }, index) => {
                const tier = tierInfo(round.tier);
                return (
                  <li key={round.index}>
                    <button
                      type="button"
                      className="dive-finish-stop"
                      aria-pressed={selectedRound === index}
                      aria-controls={`dive-round-${round.index}`}
                      aria-label={`Round ${round.index + 1}, ${roundOutcome(round)}, ${round.points} points, ${depthFormat.format(stopDepth)} metres`}
                      data-matched={round.matched}
                      style={{
                        "--stop-depth": `clamp(5px, ${stopDepth / scale * 100}%, 91px)`,
                        "--previous-depth": `clamp(5px, ${(stops[index - 1]?.depth ?? 0) / scale * 100}%, 91px)`,
                        "--stop-color": tier.color,
                      } as CSSProperties}
                      onClick={() => {
                        setSelectedRound(index);
                        roundRows.current[index]?.scrollIntoView({ block: "nearest" });
                      }}
                    >
                      <span className="dive-finish-stop-graph" aria-hidden="true"><span className="dive-finish-stem" /><span className="dive-finish-marker" /></span>
                      <span className="dive-finish-stop-number" aria-hidden="true">{round.index + 1}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          <ol className="dive-finish-rounds" aria-label="Round results">
            {summary.rounds.map((round, index) => (
              <li
                key={round.index}
                className="dive-finish-round"
                id={`dive-round-${round.index}`}
                data-selected={selectedRound === index}
                ref={(element) => { roundRows.current[index] = element; }}
              >
                <span className="dive-finish-round-index" aria-label={`Round ${round.index + 1}`}>{round.index + 1}</span>
                <div>
                  <h3>{round.prompt}</h3>
                 <p className="dive-finish-round-outcome">
                    {round.answer && round.answer !== "No answer" && <><strong>{round.answer}</strong><span aria-hidden="true"> · </span></>}
                    <span>{roundOutcome(round)}</span>
                 </p>
                 {!round.matched && round.answer && round.answer !== "No answer" ? (
                   <button type="button" className="dive-finish-report" onClick={() => void onReportAnswer(round)}>
                     Report a valid answer
                   </button>
                 ) : null}
                </div>
                <span className="dive-finish-round-points" style={{ color: tierInfo(round.tier).color }}>{round.matched ? `+${round.points}` : "—"}</span>
              </li>
            ))}
          </ol>
        </section>

        {daily && summary.day && <NextDaily day={summary.day} onReady={onNextDaily} />}
        {daily && !isGuest && (
          <div className="dive-finish-secondary">
            <Link href="/unlimited">Dive unlimited</Link>
            <Link href="/friends">Friends</Link>
          </div>
        )}
      </section>
    </GameWorld>
  );
}

function ScoreComparison({ comparison, score, maxScore }: {
  comparison: NonNullable<DiveSummary["comparison"]>;
  score: number;
  maxScore: number;
}) {
  if (comparison.otherDives === 0) {
    return <p className="dive-finish-position">First finished dive today</p>;
  }

  const { scoreBands, otherDives, lowerScores } = comparison;
  const bandWidth = Math.floor(maxScore / scoreBands.length);
  const peak = Math.max(...scoreBands);
  const ownBand = Math.min(scoreBands.length - 1, Math.floor(score / bandWidth));
  const percent = Math.floor(lowerScores / otherDives * 100);

  return (
    <section className="dive-finish-comparison" aria-label="Daily score comparison">
      <p>Better than <strong>{percent}%</strong> of other dives <span>· {otherDives} {otherDives === 1 ? "finish" : "finishes"}</span></p>
      <ol className="dive-finish-distribution" aria-label="Score distribution of other finished dives">
        {scoreBands.map((count, index) => (
          <li
            key={index}
            data-you={index === ownBand}
            aria-label={`${index * bandWidth}–${index === scoreBands.length - 1 ? maxScore : (index + 1) * bandWidth - 1} points, ${count} other ${count === 1 ? "finish" : "finishes"}${index === ownBand ? ", your score band" : ""}`}
          >
            <span style={{ height: `${count / peak * 100}%` }} aria-hidden="true" />
          </li>
        ))}
      </ol>
      <div className="dive-finish-distribution-axis"><span>0 pts</span><span>Your band in cyan</span><span>{maxScore} pts</span></div>
    </section>
  );
}

function NextDaily({ day, onReady }: { day: string; onReady: () => void }) {
  const opensAt = Date.parse(`${day}T00:00:00Z`) + 86_400_000;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const left = Math.max(0, Math.ceil((opensAt - now) / 1000));
  if (left === 0) {
    return <button type="button" className="btn btn-ghost dive-finish-next" onClick={onReady}>Play the next daily dive</button>;
  }
  const time = [Math.floor(left / 3600), Math.floor(left / 60) % 60, left % 60]
    .map((part) => String(part).padStart(2, "0")).join(":");
  return <p className="dive-finish-next">Next daily dive in <time>{time}</time></p>;
}
