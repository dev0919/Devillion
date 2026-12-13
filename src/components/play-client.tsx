"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { DiveFinish } from "@/components/dive-finish";
import { GameWorld } from "@/components/game-world";
import { AnswerCorrection } from "@/components/answer-correction";
import { TechIcon } from "@/components/tech-icon";
import { useGameAudio } from "@/components/use-game-audio";
import { METERS_PER_POINT, useDiveMotion } from "@/components/use-dive-motion";
import {
  CATEGORY_LABELS,
  ROUND_MS,
  type DiveSummary,
  type Mode,
  type PlayState,
  type RoundResult,
  shareText,
  tierInfo,
} from "@/lib/game-shared";

export function PlayClient({ mode, isGuest: initialGuest = false, initialIntro }: {
  mode: Mode;
  isGuest?: boolean;
  initialIntro?: Extract<PlayState, { status: "intro" }>;
}) {
  const router = useRouter();
  const audio = useGameAudio();
  const [state, setState] = useState<PlayState | null>(initialIntro ?? null);
  const [loading, setLoading] = useState(!initialIntro);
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

  const answerInput = useRef<HTMLInputElement>(null);
  const activeRound = state?.status === "playing" ? state.prompt.index : null;
  useEffect(() => {
    if (activeRound !== null && !entering && !busy && !reveal && window.matchMedia("(pointer: fine)").matches) {
      answerInput.current?.focus({ preventScroll: true });
    }
  }, [activeRound, entering, busy, reveal]);

  const deadlineRef = useRef(0);
  const opensRef = useRef(0);
  const answerRef = useRef("");
  const expiredRef = useRef(false);
  const busyRef = useRef(false);
  const revealRef = useRef(false);
  const finishedSummaryRef = useRef<DiveSummary | null>(null);
  const stateRef = useRef<PlayState | null>(null);
  const sendRef = useRef<(raw: string) => Promise<void>>(async () => {});
  const lastTickRef = useRef<number | null>(null);

  const syncClock = useCallback((prompt: Extract<PlayState, { status: "playing" }>["prompt"], requestedAt: number) => {
    // Account conservatively for transit time; never round a fresh deadline up.
    const latency = performance.now() - requestedAt;
    const now = performance.now();
    opensRef.current = now + prompt.startsInMs;
    deadlineRef.current = now + prompt.startsInMs + prompt.remainingMs - latency;
    expiredRef.current = false;
    lastTickRef.current = null;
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
      const response = await fetch(`/api/play?mode=${mode}`, {
        cache: "no-store",
        signal: AbortSignal.timeout(12000),
      });
      if (response.status === 401) {
        if (mode === "daily") setError("Session expired. Try again.");
        else router.push("/login");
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
        syncClock(data.prompt, requestedAt);
      }
      setSummary(data.status === "finished" ? data.summary : null);
    } catch {
      setError("Could not reach the server.");
    } finally {
      setLoading(false);
    }
  }, [mode, router, syncClock]);

  useEffect(() => {
    if (!initialIntro) void refresh();
  }, [refresh, initialIntro]);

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
        audio.play("reject");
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
       const seconds = Math.ceil(Math.max(0, ms) / 1000);
       if (seconds > 0 && seconds <= 3 && seconds !== lastTickRef.current) {
         lastTickRef.current = seconds;
         playSound("tick");
       }
      if (ms <= 0 && !expiredRef.current) {
        expiredRef.current = true;
        void sendRef.current(answerRef.current);
      }
    }, 50);
    return () => window.clearInterval(id);
  }, [playSound]);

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
      setError("Could not copy the score grid.");
    }
  }

  async function copyLink() {
    if (!summary) return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/share/${summary.runId}`);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 1800);
    } catch {
      setError("Could not copy the share link.");
    }
  }

  async function reportAnswer(round: RoundResult) {
    if (!summary || !round.answer || round.answer === "No answer") return;
    const confirmed = window.confirm("Report this answer for review? It will be checked against the question.");
    if (!confirmed) return;
    try {
      const response = await fetch("/api/play/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ runId: summary.runId, index: round.index, answer: round.answer }),
      });
      const data = (await response.json()) as { error?: string; created?: boolean };
      if (!response.ok) throw new Error(data.error ?? "Could not report that answer.");
      setError(data.created ? "Thanks — we’ll review that answer." : "That answer is already in the review queue.");
    } catch (reportError) {
      setError(reportError instanceof Error ? reportError.message : "Could not report that answer.");
    }
  }

  if (loading) {
    return (
      <GameWorld phase="intro">
        <p className="game-loading" role="status">Finding the surface…</p>
      </GameWorld>
    );
  }

  const finished = summary ?? (state?.status === "finished" ? state.summary : null);
  if (finished) {
    return (
      <DiveFinish
        key={finished.runId}
        summary={finished}
        diveNumber={diveNo(finished.day)}
        isGuest={isGuest}
        copied={copied}
        linkCopied={linkCopied}
        error={error}
        onCopy={copyShare}
        onCopyLink={copyLink}
         onNextDaily={() => void refresh()}
         onReportAnswer={reportAnswer}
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
        <div className="game-edition">
          <PixelIcon name="calendar" />
          {isDaily ? `Daily dive #${state.diveNumber}` : "Unlimited dive"}
        </div>
        <section className="game-intro" aria-label="Start a dive">
          <div className="game-sub" aria-hidden="true"><i /><i /><i /></div>
          <h1><span className="sr-only">TECHILLION</span></h1>
          <p className="game-tagline">Rarer answers take you deeper. Tiers are estimates.</p>
          <p className="game-instructions">
            <span><PixelIcon name="question" />7 questions</span>
            <span><PixelIcon name="clock" />25s each</span>
            <span><PixelIcon name="heart" />{isDaily ? "1 dive a day" : "Unlimited"}</span>
          </p>
          {error && <p className="mt-3 text-coral" role="alert">{error}</p>}
          <button type="button" onClick={() => void start()} disabled={busy} className="btn btn-primary game-descent-button">
            {busy ? "Descending…" : "Begin descent"}
            <PixelIcon name="down" />
          </button>
          <nav className="game-intro-links" aria-label="Game links">
            <Link href="/rules"><PixelIcon name="book" />How to play</Link>
            <Link href="/leaderboard"><PixelIcon name="cup" />Leaderboard</Link>
          </nav>
        </section>
      </GameWorld>
    );
  }

  if (state.status === "finished") return null;

  const prompt = state.prompt;
  const tier = reveal ? tierInfo(reveal.tier) : null;
  const pct = Math.max(0, Math.min(100, (remaining / (ROUND_MS / 1000)) * 100));
  const urgent = remaining <= 5;
  const startDepth = (score - (reveal?.points ?? 0)) * METERS_PER_POINT;
  const finalDepth = score * METERS_PER_POINT;

  return (
    <GameWorld phase={reveal ? "reveal" : "playing"} depth={depth}
      descent={descending && reveal ? { start: startDepth, answer: reveal.answer } : undefined}>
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
          <span>ROUND {prompt.index + 1} OF {prompt.total}</span>
        </div>
        <div className="game-hud-stat game-hud-score">
          <span>SCORE</span>
          <strong>{descending && reveal ? score - reveal.points : score}</strong>
        </div>
      </header>
      <div className="game-question-stage">
        <section className={descending ? "sr-only" : "game-question-panel"} aria-labelledby="game-prompt">
          {!reveal ? <p className="game-prompt-label">{categoryLabel(prompt.category)}</p> : null}
          <h1 id="game-prompt" className="mono">{prompt.text}</h1>
          {!reveal && prompt.boundary ? <p className="game-boundary">{prompt.boundary}</p> : null}
        </section>
          {reveal && tier ? (
            <div key={reveal.index} className="game-reveal" data-descending={descending} style={{ "--reveal-color": tier.color } as CSSProperties}>
              {descending ? <span className="sr-only" role="status">Descending with {reveal.answer}</span> : <div className="game-reveal-landing" role="status" aria-live="polite">
                <div className="game-reveal-emblem"><TechIcon level={reveal.tier} /></div>
                <h2>{reveal.timedOut ? "Nothing landed" : tier.name}</h2>
                <p className="game-reveal-answer"><span className="sr-only">You said: </span>{reveal.answer ? `“${reveal.answer}”` : "—"}</p>
                <p className="game-reveal-points">+{reveal.points} pts <span>· {reveal.points ? `↓ ${(reveal.points * METERS_PER_POINT).toLocaleString("en-US")}m` : "No descent"}</span></p>
                <p className="game-depth-trip">
                  <span>{startDepth.toLocaleString("en-US")}m</span> → <strong>{finalDepth.toLocaleString("en-US")}m</strong>
                  <span>Total depth</span>
                </p>
                <p className="game-reveal-blurb">
                  {reveal.timedOut ? "The clock beat you to it."
                     : !reveal.matched ? "No accepted answer this round."
                    : tier.blurb}
                </p>
               </div>}
              <div className="game-reveal-continue">
                {error ? <p className="mb-3 text-coral" role="alert">{error}</p> : null}
                <button type="button" className="btn btn-primary game-descent-button" disabled={busy || descending} onClick={() => void continueAfterReveal()}>
                  {descending ? "Descending…" : busy ? "Loading…" : reveal.index + 1 >= prompt.total ? "See results" : "Next prompt"} <PixelIcon name="down" />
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
                  ref={answerInput}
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
    <PixelIcon name={enabled ? "sound" : "muted"} />
  </button>;
}

function diveNo(day: string | null): number | null {
  if (!day) return null;
  const diff = Date.parse(`${day}T00:00:00Z`) - Date.parse("2026-01-01T00:00:00Z");
  return Math.floor(diff / 86_400_000) + 1;
}

function categoryLabel(category: string): string {
  return CATEGORY_LABELS[category] ?? category;
}

const pixelPaths = {
  calendar: "M3 1h2v2h6V1h2v2h2v12H1V3h2zm0 6v6h10V7zm2 2h2v2H5zm4 0h2v2H9z",
  question: "M1 1h14v14H1zm4 2v1H4v2h2V5h4v2H8v1H7v2h2V9h2V8h1V4h-1V3zm2 8v2h2v-2z",
  clock: "M5 0h6v1h2v2h2v2h1v6h-1v2h-2v2h-2v1H5v-1H3v-2H1v-2H0V5h1V3h2V1h2zm0 2v1H3v2H2v6h1v2h2v1h6v-1h2v-2h1V5h-1V3h-2V2zm2 2h2v4h3v2H7z",
  heart: "M2 2h4v1h1v1h2V3h1V2h4v1h1v1h1v5h-2v2h-2v2h-2v2H6v-2H4v-2H2V9H0V4h1V3h1zM2 4v3h2V5h1V4z",
  book: "M0 2h6v1h4V2h6v12h-6v1H6v-1H0zm2 2v8h4v1h1V5H6V4zm8 0v1H9v8h1v-1h4V4z",
  cup: "M3 1h10v2h3v5h-2v1h-3v1H9v3h3v2H4v-2h3v-3H5V9H2V8H0V3h3zM1 4v3h2V4zm12 0v3h2V4zM5 3v3h1V3z",
  down: "M1 2h3v2h3v2h2V4h3V2h3v3h-3v2H9v2H7V7H4V5H1zm0 6h3v2h3v2h2v-2h3V8h3v3h-3v2H9v2H7v-2H4v-2H1z",
  sound: "M0 6h3V4h2V2h2v12H5v-2H3v-2H0zm9-1h2v6H9zm3-3h2v2h2v8h-2v2h-2v-2h2V4h-2z",
  muted: "M0 6h3V4h2V2h2v12H5v-2H3v-2H0zm9-1h2v2h3V5h2v2h-2v2h2v2h-2V9h-3v2H9V9h2V7H9z",
};

function PixelIcon({ name }: { name: keyof typeof pixelPaths }) {
  return <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" shapeRendering="crispEdges">
    <path fillRule="evenodd" d={pixelPaths[name]} />
  </svg>;
}
