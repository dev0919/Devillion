"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  CATEGORY_LABELS,
  MAX_SCORE,
  ROUND_MS,
  type DiveSummary,
  type Mode,
  type PlayState,
  type RoundResult,
  shareText,
  tierInfo,
} from "@/lib/game-shared";

export function PlayClient({ mode }: { mode: Mode }) {
  const router = useRouter();
  const [state, setState] = useState<PlayState | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [answer, setAnswer] = useState("");
  const [reveal, setReveal] = useState<RoundResult | null>(null);
  const [score, setScore] = useState(0);
  const [summary, setSummary] = useState<DiveSummary | null>(null);
  const [remaining, setRemaining] = useState(ROUND_MS / 1000);
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  const deadlineRef = useRef(0);
  const busyRef = useRef(false);
  const revealRef = useRef(false);
  const stateRef = useRef<PlayState | null>(null);
  const sendRef = useRef<(raw: string) => Promise<void>>(async () => {});

  useEffect(() => {
    stateRef.current = state;
  }, [state]);
  useEffect(() => {
    revealRef.current = reveal !== null;
  }, [reveal]);

  const refresh = useCallback(async () => {
    setError(null);
    try {
      const response = await fetch(`/api/play?mode=${mode}`, { cache: "no-store" });
      if (response.status === 401) {
        router.push("/login");
        return;
      }
      const data = (await response.json()) as PlayState & { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Could not load your dive.");
        return;
      }
      setState(data);
      setReveal(null);
      setAnswer("");
      if (data.status === "playing") {
        setScore(data.score);
        setSummary(null);
        deadlineRef.current = Date.now() + data.prompt.secondsLeft * 1000;
        setRemaining(data.prompt.secondsLeft);
      }
      if (data.status === "finished") setSummary(data.summary);
    } catch {
      setError("Could not reach the server.");
    } finally {
      setLoading(false);
    }
  }, [mode, router]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function send(raw: string) {
    const current = stateRef.current;
    if (!current || current.status !== "playing" || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setError(null);
    deadlineRef.current = Number.POSITIVE_INFINITY;
    try {
      const response = await fetch("/api/play/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ runId: current.runId, answer: raw }),
      });
      const data = (await response.json()) as {
        result?: RoundResult;
        score?: number;
        finished?: boolean;
        summary?: DiveSummary;
        error?: string;
      };
      if (!response.ok || !data.result) {
        setError(data.error ?? "Could not lock in that answer.");
        deadlineRef.current = Date.now() + 5_000;
        return;
      }
      setReveal(data.result);
      setScore(data.score ?? current.score);
      setState((previous) =>
        previous && previous.status === "playing"
          ? {
              ...previous,
              score: data.score ?? previous.score,
              results: [...previous.results, data.result!],
            }
          : previous,
      );
      setAnswer("");
      if (data.finished && data.summary) {
        window.setTimeout(() => setSummary(data.summary ?? null), 1900);
      } else {
        window.setTimeout(() => void refresh(), 1900);
      }
    } catch {
      setError("Could not reach the server.");
      deadlineRef.current = Date.now() + 5_000;
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  // Keep the latest send for the interval timer without re-subscribing.
  useEffect(() => {
    sendRef.current = send;
  });

  useEffect(() => {
    const id = window.setInterval(() => {
      const current = stateRef.current;
      if (!current || current.status !== "playing" || revealRef.current || busyRef.current) return;
      const ms = deadlineRef.current - Date.now();
      const seconds = Math.max(0, Math.ceil(ms / 1000));
      setRemaining(seconds);
      if (ms <= 0) void sendRef.current("");
    }, 200);
    return () => window.clearInterval(id);
  }, []);

  async function start() {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/play", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode }),
      });
      if (response.status === 401) {
        router.push("/login");
        return;
      }
      const data = (await response.json()) as PlayState & { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Could not start the dive.");
        return;
      }
      setState(data);
      if (data.status === "playing") {
        setSummary(null);
        setScore(data.score);
        deadlineRef.current = Date.now() + data.prompt.secondsLeft * 1000;
        setRemaining(data.prompt.secondsLeft);
      }
      if (data.status === "finished") setSummary(data.summary);
    } catch {
      setError("Could not reach the server.");
    } finally {
      setBusy(false);
    }
  }

  async function copyShare() {
    if (!summary) return;
    try {
      await navigator.clipboard.writeText(shareText(summary, diveNo(summary.day)));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Clipboard unavailable. Select the grid and copy it manually.");
    }
  }

  async function copyLink() {
    if (!summary) return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/share/${summary.runId}`);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 1800);
    } catch {
      setError("Clipboard unavailable. Copy the link from the address bar instead.");
    }
  }

  if (loading) {
    return (
      <div className="panel mx-auto mt-16 max-w-2xl animate-pulse p-10">
        <div className="h-3 w-24 rounded bg-white/10" />
        <div className="mt-6 h-8 w-3/4 rounded bg-white/10" />
        <div className="mt-3 h-8 w-1/2 rounded bg-white/10" />
        <div className="mt-10 h-12 w-full rounded bg-white/5" />
      </div>
    );
  }

  if (summary) {
    return (
      <SummaryView
        summary={summary}
        mode={mode}
        copied={copied}
        linkCopied={linkCopied}
        onCopy={copyShare}
        onCopyLink={copyLink}
        onNewDive={() => void start()}
      />
    );
  }

  if (!state) {
    return (
      <div className="panel mx-auto mt-16 max-w-xl p-8 text-center">
        <p className="text-sm text-coral">{error ?? "Could not load your dive."}</p>
        <button type="button" className="btn btn-ghost mt-5" onClick={() => void refresh()}>
          Try again
        </button>
      </div>
    );
  }

  if (state.status === "intro") {
    const isDaily = mode === "daily";
    return (
      <div className="mx-auto max-w-2xl">
        <div className="panel relative overflow-hidden p-8 sm:p-10">
          <div className="hero-grid pointer-events-none absolute inset-0 opacity-50" />
          <div className="relative">
            <span className="chip">
              <span className="h-1.5 w-1.5 rounded-full bg-mint breathe" />
              {isDaily ? `Daily dive #${state.diveNumber}` : "Unlimited dive"}
            </span>
            <h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">
              {isDaily ? "Today's seven." : "Go as deep as you want."}
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
              {isDaily
                ? "The same seven prompts for everyone. Twenty-five seconds each. Obvious answers score zero, rare ones score up to 25."
                : "Seven random prompts from the bank. No leaderboard, no streak — just you and the depths. Play again as often as you like."}
            </p>

            <dl className="mt-8 grid grid-cols-3 gap-3 text-center">
              {[
                ["Rounds", "7"],
                ["Per prompt", "25s"],
                ["Max score", String(MAX_SCORE)],
              ].map(([label, value]) => (
                <div key={label} className="panel-flat px-3 py-4">
                  <dt className="mono text-[10px] tracking-[0.16em] text-muted uppercase">{label}</dt>
                  <dd className="mt-1 text-xl font-semibold text-mint">{value}</dd>
                </div>
              ))}
            </dl>

            {state.bestScore !== null ? (
              <p className="mono mt-5 text-xs text-muted">
                Your best {isDaily ? "daily" : "unlimited"} score: <span className="text-ink">{state.bestScore}</span>
              </p>
            ) : null}

            {error ? <p className="mt-4 text-sm text-coral">{error}</p> : null}

            <button type="button" onClick={() => void start()} disabled={busy} className="btn btn-primary mt-8 !px-7 !py-3.5 text-base">
              {busy ? "Descending…" : isDaily ? "Begin the dive" : "Start a dive"}
            </button>
            {isDaily ? (
              <p className="mt-4 text-xs text-muted">
                One shot per day. Want more?{" "}
                <Link href="/unlimited" className="text-mint hover:underline">
                  Dive unlimited
                </Link>
                .
              </p>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  if (state.status === "finished") {
    return (
      <SummaryView
        summary={state.summary}
        mode={mode}
        copied={copied}
        linkCopied={linkCopied}
        onCopy={copyShare}
        onCopyLink={copyLink}
        onNewDive={() => void start()}
      />
    );
  }

  const prompt = state.prompt;
  const tier = reveal ? tierInfo(reveal.tier) : null;
  const pct = Math.max(0, Math.min(100, (remaining / (ROUND_MS / 1000)) * 100));
  const urgent = remaining <= 5;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="chip">{mode === "daily" ? `Daily #${state.diveNumber}` : "Unlimited"}</span>
          <span className="mono text-xs text-muted">
            {prompt.index + 1} / {prompt.total}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-1 sm:flex">
            {state.results.map((result) => (
              <span
                key={result.index}
                title={tierInfo(result.tier).name}
                className="h-2.5 w-2.5 rounded-sm"
                style={{ backgroundColor: tierInfo(result.tier).color }}
              />
            ))}
            {Array.from({ length: prompt.total - state.results.length }).map((_, i) => (
              <span key={`empty-${i}`} className="h-2.5 w-2.5 rounded-sm bg-white/10" />
            ))}
          </div>
          <span className="mono text-sm">
            <span className="text-muted">Score </span>
            <span className="text-mint">{score}</span>
          </span>
        </div>
      </div>

      <div className="panel overflow-hidden">
        <div className="h-1 w-full bg-white/5">
          <div
            className="h-full transition-[width] duration-200 ease-linear"
            style={{
              width: `${reveal ? 0 : pct}%`,
              backgroundColor: urgent ? "#ff7a6b" : "#5df2b3",
              boxShadow: urgent ? "0 0 14px rgba(255,122,107,0.7)" : "0 0 14px rgba(93,242,179,0.5)",
            }}
          />
        </div>

        <div className="p-7 sm:p-9">
          <div className="flex items-center justify-between gap-3">
            <span className="chip">{categoryLabel(prompt.category)}</span>
            {reveal ? null : (
              <span
                className="mono text-3xl font-semibold tabular-nums"
                style={{ color: urgent ? "#ff7a6b" : "#dcebe8" }}
              >
                {remaining}s
              </span>
            )}
          </div>

          <h1 className="mono mt-6 text-balance text-2xl leading-snug sm:text-3xl">{prompt.text}</h1>

          {reveal && tier ? (
            <div key={reveal.index} className="rise mt-8 rounded-2xl border p-6" style={{ borderColor: `${tier.color}55`, backgroundColor: `${tier.color}0f` }}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{tier.square}</span>
                  <div>
                    <p className="text-lg font-semibold" style={{ color: tier.color }}>
                      {tier.name}
                    </p>
                    <p className="text-xs text-muted">{reveal.timedOut ? "Timer expired — no points." : tier.blurb}</p>
                  </div>
                </div>
                <span className="mono text-2xl font-semibold" style={{ color: tier.color }}>
                  +{reveal.points}
                </span>
              </div>

              <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="panel-flat px-4 py-3">
                  <dt className="label !mb-1">You said</dt>
                  <dd className="mono text-sm break-words text-ink">{reveal.answer || "—"}</dd>
                </div>
                <div className="panel-flat px-4 py-3">
                  <dt className="label !mb-1">One-in-a-devillion answer</dt>
                  <dd className="mono text-sm text-lilac">{reveal.reference}</dd>
                </div>
              </dl>

              <p className="mt-4 text-xs text-muted">
                {reveal.timedOut
                  ? "The clock ran out."
                  : !reveal.matched
                    ? "Not in the accepted answer set — counts as Surface."
                    : reveal.tier === 0
                      ? "Recognized, but every diver knows this one. Surface scores zero."
                      : "Locked in. Loading the next prompt…"}
              </p>
            </div>
          ) : (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void send(answer);
              }}
              className="mt-8"
            >
              <label className="label" htmlFor="answer">
                Your answer
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  id="answer"
                  key={prompt.index}
                  autoFocus
                  className="input !py-3.5 mono"
                  value={answer}
                  onChange={(event) => setAnswer(event.target.value)}
                  placeholder="Type the deepest answer you know…"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  maxLength={120}
                />
                <button type="submit" className="btn btn-primary !px-6 !py-3.5" disabled={busy}>
                  {busy ? "Locking…" : "Lock in"}
                </button>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                <span>Enter to lock in. Spelling is forgiving; obscurity is not.</span>
                {error ? <span className="text-coral">{error}</span> : null}
              </div>
            </form>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 text-xs text-muted">
        <span className="mono">{mode === "daily" ? "ONE DIVE PER DAY" : "NO LIMITS"}</span>
        <Link href="/unlimited" className="hover:text-ink">
          {mode === "daily" ? "Try unlimited →" : "Back to daily →"}
        </Link>
      </div>
    </div>
  );
}

function SummaryView({
  summary,
  mode,
  copied,
  linkCopied,
  onCopy,
  onCopyLink,
  onNewDive,
}: {
  summary: DiveSummary;
  mode: Mode;
  copied: boolean;
  linkCopied: boolean;
  onCopy: () => void;
  onCopyLink: () => void;
  onNewDive: () => void;
}) {
  const grid = summary.rounds.map((round) => tierInfo(round.tier).square).join("");

  return (
    <div className="mx-auto max-w-3xl">
      <div className="panel overflow-hidden">
        <div className="border-b border-line/70 bg-gradient-to-br from-mint/[0.08] via-transparent to-transparent p-8 text-center sm:p-10">
          <span className="chip">{mode === "daily" ? `Daily dive #${diveNo(summary.day) ?? "—"}` : "Unlimited dive"}</span>
          <div className="mt-5 flex items-end justify-center gap-2">
            <span className="text-6xl font-semibold tracking-tight text-mint">{summary.score}</span>
            <span className="mono pb-2 text-sm text-muted">/ {summary.maxScore}</span>
          </div>
          <p className="mono mt-3 text-lg tracking-[0.18em]">{grid}</p>
          <p className="mt-4 text-sm text-muted">
            {summary.rank && summary.totalPlayers
              ? `Rank #${summary.rank} of ${summary.totalPlayers} today`
              : "Seven prompts. One more devillion."}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-6 text-center">
            {[
              ["Streak", summary.streak === null ? "—" : `${summary.streak}d`],
              ["Best", summary.bestScore === null ? "—" : String(summary.bestScore)],
              ["Average", summary.avgScore === null ? "—" : String(summary.avgScore)],
            ].map(([label, value]) => (
              <div key={label}>
                <p className="mono text-[10px] tracking-[0.16em] text-muted uppercase">{label}</p>
                <p className="mt-1 text-lg font-semibold">{value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <ol className="space-y-2">
            {summary.rounds.map((round) => {
              const tier = tierInfo(round.tier);
              return (
                <li key={round.index} className="rounded-xl border border-line/70 bg-white/[0.02] px-4 py-3">
                  <div className="flex items-start gap-3">
                    <span className="text-lg leading-none">{tier.square}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{round.prompt}</p>
                      <p className="mono mt-1 text-xs text-muted">
                        you: <span className="text-ink">{round.answer || "—"}</span> · reference:{" "}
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
          </ol>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button type="button" onClick={onCopy} className="btn btn-primary">
              {copied ? "Copied!" : "Copy result"}
            </button>
            <button type="button" onClick={onCopyLink} className="btn btn-ghost">
              {linkCopied ? "Link copied!" : "Share link"}
            </button>
            <Link href="/leaderboard" className="btn btn-ghost">
              Leaderboard
            </Link>
            <Link href="/friends" className="btn btn-ghost">
              Friends
            </Link>
            {mode === "unlimited" ? (
              <button type="button" onClick={onNewDive} className="btn btn-ghost">
                New dive
              </button>
            ) : (
              <Link href="/unlimited" className="btn btn-ghost">
                Dive unlimited
              </Link>
            )}
          </div>

          {mode === "daily" ? (
            <p className="mt-5 text-xs text-muted">A new set drops at midnight UTC. Your streak is safe until then.</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function diveNo(day: string | null): number | null {
  if (!day) return null;
  const diff = Date.parse(`${day}T00:00:00Z`) - Date.parse("2026-01-01T00:00:00Z");
  return Math.floor(diff / 86_400_000) + 1;
}

function categoryLabel(category: string): string {
  return CATEGORY_LABELS[category] ?? category;
}
