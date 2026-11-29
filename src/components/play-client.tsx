"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { GameWorld } from "@/components/game-world";
import { AnswerCorrection } from "@/components/answer-correction";
import { TechIcon } from "@/components/tech-icon";
import { useGameAudio } from "@/components/use-game-audio";
import { METERS_PER_POINT, useDiveMotion } from "@/components/use-dive-motion";
import { depthZone } from "@/lib/depth-zones";
import {
  CATEGORY_LABELS,
  ROUND_MS,
  TIERS,
  type DiveSummary,
  type Mode,
  type PlayState,
  type RoundResult,
  shareText,
  tierInfo,
} from "@/lib/game-shared";

export function PlayClient({ mode, isGuest: initialGuest = false }: { mode: Mode; isGuest?: boolean }) {
  const router = useRouter();
  const audio = useGameAudio();
  const [state, setState] = useState<PlayState | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [answer, setAnswer] = useState("");
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [reveal, setReveal] = useState<RoundResult | null>(null);
  const [score, setScore] = useState(0);
  const [summary, setSummary] = useState<DiveSummary | null>(null);
  const [remaining, setRemaining] = useState(ROUND_MS / 1000);
  const [entering, setEntering] = useState(false);
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [isGuest, setIsGuest] = useState(initialGuest);
  const { depth, descending } = useDiveMotion(score * METERS_PER_POINT, reveal !== null);
  const soundedReveal = useRef<RoundResult | null>(null);
  const playSound = audio.play;

  useEffect(() => {
    if (reveal && !descending && soundedReveal.current !== reveal) {
      soundedReveal.current = reveal;
      playSound("reveal", reveal.tier);
    }
  }, [reveal, descending, playSound]);

  const deadlineRef = useRef(0);
  const opensRef = useRef(0);
  const answerRef = useRef("");
  const expiredRef = useRef(false);
  const busyRef = useRef(false);
  const revealRef = useRef(false);
  const finishedSummaryRef = useRef<DiveSummary | null>(null);
  const stateRef = useRef<PlayState | null>(null);
  const sendRef = useRef<(raw: string) => Promise<void>>(async () => {});

  const syncClock = useCallback((prompt: Extract<PlayState, { status: "playing" }>["prompt"], requestedAt: number) => {
    // Account conservatively for transit time; never round a fresh deadline up.
    const latency = performance.now() - requestedAt;
    const now = performance.now();
    opensRef.current = now + prompt.startsInMs;
    deadlineRef.current = now + prompt.startsInMs + prompt.remainingMs - latency;
    expiredRef.current = false;
    setEntering(opensRef.current > now);
    setRemaining(Math.max(0, Math.min(ROUND_MS, deadlineRef.current - Math.max(now, opensRef.current))) / 1000);
  }, []);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);
  useEffect(() => {
    revealRef.current = reveal !== null;
  }, [reveal]);

  const refresh = useCallback(async () => {
    setError(null);
    setSuggestion(null);
    try {
      const requestedAt = performance.now();
      const response = await fetch(`/api/play?mode=${mode}`, { cache: "no-store" });
      if (response.status === 401) {
        router.push(mode === "daily" ? "/" : "/login");
        return;
      }
       const data = (await response.json()) as PlayState & { error?: string; isGuest?: boolean };
      if (!response.ok) {
        setError(data.error ?? "Could not load your dive.");
        return;
      }
       setState(data);
       stateRef.current = data;
       setIsGuest(data.isGuest ?? false);
      setReveal(null);
      revealRef.current = false;
      setAnswer("");
      answerRef.current = "";
      if (data.status === "playing") {
        setScore(data.score);
        setSummary(null);
        syncClock(data.prompt, requestedAt);
      }
      if (data.status === "finished") setSummary(data.summary);
    } catch {
      setError("Could not reach the server.");
    } finally {
      setLoading(false);
    }
  }, [mode, router, syncClock]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function send(raw: string) {
    const current = stateRef.current;
    if (!current || current.status !== "playing" || busyRef.current || revealRef.current || performance.now() < opensRef.current) return;
    busyRef.current = true;
    audio.play("submit");
    setBusy(true);
    setError(null);
    setSuggestion(null);
    let finishExpiredRejection = false;
    try {
      const response = await fetch("/api/play/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ runId: current.runId, answer: raw, index: current.prompt.index }),
      });
      const data = (await response.json()) as {
        result?: RoundResult;
        score?: number;
        finished?: boolean;
        summary?: DiveSummary;
        error?: string;
        rejected?: boolean;
        suggestion?: string;
      };
      if (data.rejected) {
        setError(data.error ?? "Answer not recognized. Try another.");
        if (performance.now() < deadlineRef.current) setSuggestion(data.suggestion ?? null);
        finishExpiredRejection = expiredRef.current;
        return;
      }
      if (!response.ok || !data.result) {
        setError(data.error ?? "Could not lock in that answer.");
        return;
      }
      finishedSummaryRef.current = data.summary ?? null;
      setReveal(data.result);
      revealRef.current = true;
      if (data.result.points > 0) audio.play("start");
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
       // Stay on the reveal until the player chooses to continue. This is
       // deliberately explicit: the reveal is part of the game, not a
       // transition screen that disappears while the player is reading it.
    } catch {
      setError("Could not reach the server.");
    } finally {
      busyRef.current = false;
      setBusy(false);
      if (finishExpiredRejection) void sendRef.current("");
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
      const now = performance.now();
      const ms = deadlineRef.current - now;
      setEntering(now < opensRef.current);
      setRemaining(Math.max(0, Math.min(ROUND_MS, ms)) / 1000);
      if (ms <= 0 && !expiredRef.current) {
        expiredRef.current = true;
        void sendRef.current(answerRef.current);
      }
    }, 50);
    return () => window.clearInterval(id);
  }, []);

  async function start() {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    audio.play("start");
    setError(null);
    try {
      const requestedAt = performance.now();
      const response = await fetch("/api/play", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode }),
      });
      if (response.status === 401) {
        router.push("/login");
        return;
      }
       const data = (await response.json()) as PlayState & { error?: string; isGuest?: boolean };
      if (!response.ok) {
        setError(data.error ?? "Could not start the dive.");
        return;
      }
       setState(data);
       stateRef.current = data;
       setReveal(null);
       revealRef.current = false;
       setAnswer("");
       answerRef.current = "";
       setIsGuest(data.isGuest ?? false);
      if (data.status === "playing") {
        finishedSummaryRef.current = null;
        setSummary(null);
        setScore(data.score);
        syncClock(data.prompt, requestedAt);
      }
      if (data.status === "finished") setSummary(data.summary);
    } catch {
      setError("Could not reach the server.");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  async function continueAfterReveal() {
    if (!reveal || descending || busyRef.current) return;
    if (finishedSummaryRef.current) {
      setSummary(finishedSummaryRef.current);
      finishedSummaryRef.current = null;
      return;
    }
    busyRef.current = true;
    audio.play("next");
    setBusy(true);
    try {
      await refresh();
    } finally {
      busyRef.current = false;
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
      <GameWorld phase="intro">
        <p className="game-loading" role="status">Finding the surface…</p>
      </GameWorld>
    );
  }

  if (summary) {
    return (
         <SummaryView
           summary={summary}
           mode={mode}
           isGuest={isGuest}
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
      <GameWorld phase="intro">
        <SoundButton enabled={audio.enabled} onToggle={audio.toggle} />
        <header className="game-intro-title">
          <h1>DEVILLION</h1>
          <p className="game-subtitle">{isDaily ? "THE DAILY TECH DIVE" : "THE UNLIMITED DIVE"}</p>
          <p className="game-instructions">7 prompts · 25 seconds each<br className="sm:hidden" /> · rarer answers sink deeper</p>
        </header>
        <div className="game-intro-controls">
          {error ? <p className="mb-4 text-coral" role="alert">{error}</p> : null}
          <button type="button" onClick={() => void start()} disabled={busy} className="btn btn-primary game-descent-button">
            <span aria-hidden="true">▼</span>
            {busy ? "Descending…" : "Begin descent"}
            <span aria-hidden="true">▼</span>
          </button>
          <div className="game-intro-meta">
            <span>{isDaily ? `DIVE #${state.diveNumber}` : "UNLIMITED"}</span>
            <span>{isDaily ? "ONE DIVE PER DAY" : "NO LIMITS"}</span>
            {isDaily && <Link href="/rules" className="underline underline-offset-4">Rules</Link>}
          </div>
        </div>
      </GameWorld>
    );
  }

  if (state.status === "finished") {
    return (
      <SummaryView
        summary={state.summary}
        mode={mode}
        isGuest={isGuest}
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
    <GameWorld phase={reveal ? "reveal" : "playing"} depth={depth}>
      <SoundButton enabled={audio.enabled} onToggle={audio.toggle} />
      <header className="game-hud">
        <div className="game-hud-stat">
          <span>DEPTH</span>
          <strong className="game-depth-readout">{Math.round(depth).toLocaleString("en-US")}m</strong>
        </div>
        <div className="game-progress">
          <div aria-hidden="true">
            {Array.from({ length: prompt.total }, (_, index) => {
              const result = state.results.find((item) => item.index === index);
              return <span key={index} className={index === prompt.index ? "is-current" : ""} style={result ? { backgroundColor: tierInfo(result.tier).color } : undefined} />;
            })}
          </div>
          <span>PROMPT {prompt.index + 1} OF {prompt.total}</span>
        </div>
        <div className="game-hud-stat game-hud-score">
          <span>SCORE</span>
          <strong>{descending && reveal ? score - reveal.points : score}</strong>
        </div>
      </header>
      <div className="game-question-stage">
        <section className="game-question-panel" aria-labelledby="game-prompt">
          {!reveal ? <p className="game-prompt-label">{categoryLabel(prompt.category)}</p> : null}
          <h1 id="game-prompt" className="mono">{prompt.text}</h1>
          {!reveal ? <p className="game-prompt-hint">▼ rarer answers sink deeper ▼</p> : null}
        </section>
          {reveal && tier ? (
            <div key={reveal.index} className="game-reveal" data-descending={descending} style={{ "--reveal-color": tier.color } as CSSProperties}>
              {descending ? <div className="game-descent-status" role="status">
                <div className="game-answer-scale" aria-label="Answer rarity levels">
                  <div className="game-answer-scale-track" style={{ transform: `translateY(${-Math.max(0, depth / METERS_PER_POINT - (score - reveal.points)) * 48}px)` }}>
                    {TIERS.map((level) => <div key={level.id} className="game-answer-scale-level" style={{ top: level.points * 48, color: level.color }}>
                      <TechIcon level={level.id} /><span>{level.name} <b>· {level.points}</b></span>
                    </div>)}
                  </div>
                </div>
                <div className="game-descending-answer"><TechIcon level={5} /><p>“{reveal.answer}”</p></div>
                <span className="sr-only">Descending through {depthZone(depth).name}</span>
              </div> : <div className="game-reveal-landing" role="status" aria-live="polite">
                <div className="game-reveal-emblem"><TechIcon level={reveal.tier} /></div>
                <h2>{reveal.timedOut ? "Nothing landed" : tier.name}</h2>
                <p className="game-reveal-answer"><span className="sr-only">You said: </span>{reveal.answer ? `“${reveal.answer}”` : "—"}</p>
                {reveal.points > 0 ? <p className="game-reveal-points">+{reveal.points} <span>PTS · sink {reveal.points * METERS_PER_POINT}m</span></p> : null}
                <p className="game-reveal-blurb">
                  {reveal.timedOut ? "The clock beat you to it."
                     : !reveal.matched ? "No accepted answer this round."
                    : tier.blurb}
                </p>
                {reveal.tier < 5 ? <details className="game-reveal-reference"><summary>Reveal a 25-point answer</summary><p>{reveal.reference}</p></details> : null}
              </div>}
              <div className="game-reveal-continue">
                {error ? <p className="mb-3 text-coral" role="alert">{error}</p> : null}
                <button type="button" className="btn btn-primary game-descent-button" disabled={busy || descending} onClick={() => void continueAfterReveal()}>
                  {descending ? "Descending…" : busy ? "Loading…" : reveal.index + 1 >= prompt.total ? "See results" : "Next prompt"} <span aria-hidden="true">▼</span>
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void send(answer);
              }}
               className={`game-answer-controls${urgent ? " is-urgent" : ""}${entering ? " is-entering" : ""}`}
             >
               <label htmlFor="answer" className="sr-only">Your answer</label>
               {entering ? <p className="game-clock-entrance" role="status">Descending · the clock starts when you land</p> : null}
               <div className="game-answer-row">
                 <div className="game-sonar" role="timer" aria-label={entering ? "Round starting" : `${Math.ceil(remaining)} seconds remaining`}>
                   <div className="game-sonar-sweep" aria-hidden="true" />
                   <span>{entering ? "···" : Math.ceil(remaining)}</span>
                 </div>
                 <div className="game-input-column">
                 <input
                  id="answer"
                  key={prompt.index}
                  className="input !py-3.5 mono"
                  value={answer}
                    onChange={(event) => { setAnswer(event.target.value); answerRef.current = event.target.value; setSuggestion(null); }}
                   disabled={busy || entering || remaining <= 0}
                   enterKeyHint="send"
                   autoCapitalize="none"
                  placeholder="Type your answer…"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  maxLength={120}
                 />
                 <div className="game-timer-track" aria-hidden="true"><div style={{ transform: `scaleX(${pct / 100})` }} /></div>
                 </div>
                 <button type="submit" className="btn btn-primary !px-6 !py-3.5" disabled={busy || entering || (!answer.trim() && remaining > 0)}>
                   {busy ? "…" : "Dive"}
                </button>
               </div>
               {suggestion && remaining > 0 ? <AnswerCorrection suggestion={suggestion} disabled={busy} onAccept={() => void send(suggestion)} onDismiss={() => { setSuggestion(null); document.getElementById("answer")?.focus(); }} /> : null}
                <div className="game-answer-hint">
                <span>ENTER TO LOCK IN</span>
                 {error && !suggestion ? <span className="text-coral" role="alert">{error}</span> : null}
              </div>
            </form>
          )}
      </div>
    </GameWorld>
  );
}

function SoundButton({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  return <button type="button" className="game-sound" aria-label={enabled ? "Mute sound effects" : "Enable sound effects"} aria-pressed={enabled} onClick={onToggle}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z" />{enabled ? <path d="M16 8v8m4-11v14" /> : <path d="m16 9 6 6m0-6-6 6" />}</svg>
    <span>{enabled ? "SFX ON" : "SFX OFF"}</span>
  </button>;
}

function SummaryView({
  summary,
  mode,
  isGuest,
  copied,
  linkCopied,
  onCopy,
  onCopyLink,
  onNewDive,
}: {
  summary: DiveSummary;
  mode: Mode;
  isGuest: boolean;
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

          {mode === "daily" && isGuest ? (
            <div className="mt-6 border border-mint/30 bg-mint/[0.06] p-4">
              <p className="text-sm font-semibold text-mint">Keep this score</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Create a free account to save your run, keep your streak, and appear on the leaderboard.
              </p>
              <Link href="/signup" className="btn btn-primary mt-4">
                Save my score
              </Link>
            </div>
          ) : null}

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
