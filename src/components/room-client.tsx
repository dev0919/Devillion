"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ROUND_MS, tierInfo, type RoomState } from "@/lib/game-shared";
import { AnswerCorrection } from "@/components/answer-correction";

export function RoomClient({ code }: { code: string }) {
  const router = useRouter();
  const [room, setRoom] = useState<RoomState | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [answer, setAnswer] = useState("");
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [remaining, setRemaining] = useState(0);

  const deadlineRef = useRef(0);
  const roundRef = useRef<number | null>(null);
  const sentRoundRef = useRef<number | null>(null);
  const busyRef = useRef(false);
  const roomRef = useRef<RoomState | null>(null);

  const refresh = useCallback(async () => {
    try {
      const response = await fetch(`/api/rooms/${code}`, { cache: "no-store" });
      if (response.status === 404) {
        setNotFound(true);
        return;
      }
      const data = (await response.json()) as RoomState & { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Could not load the room.");
        return;
      }
      setRoom(data);
      roomRef.current = data;

      if (data.status === "playing" && !data.myAnswer) {
        if (roundRef.current !== data.round) {
          roundRef.current = data.round;
          deadlineRef.current = Date.now() + data.secondsLeft * 1000;
          setRemaining(data.secondsLeft);
          setAnswer("");
          setSuggestion(null);
        }
      }
      if (data.status !== "playing") {
        deadlineRef.current = 0;
        setRemaining(0);
      }
    } catch {
      setError("Connection hiccup. Retrying…");
    }
  }, [code]);

  useEffect(() => {
    void refresh();
    const id = window.setInterval(() => {
      if (roomRef.current?.status !== "finished") void refresh();
    }, 1500);
    return () => window.clearInterval(id);
  }, [refresh]);

  const submit = useCallback(
    async (raw: string) => {
      const current = roomRef.current;
      if (!current || current.status !== "playing" || current.myAnswer || busyRef.current) return;
      busyRef.current = true;
      setBusy(true);
      setError(null);
      setSuggestion(null);
      try {
        const response = await fetch(`/api/rooms/${code}/answer`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answer: raw, round: current.round }),
        });
        const data = (await response.json()) as RoomState & { error?: string; rejected?: boolean; suggestion?: string };
        if (roomRef.current?.round !== current.round) return;
        if (data.rejected) {
          setError(data.error ?? "Answer not recognized. Try another.");
          if (data.round === current.round && Date.now() < deadlineRef.current) setSuggestion(data.suggestion ?? null);
          return;
        }
        if (!response.ok) {
          setError(data.error ?? "Could not lock in that answer.");
          return;
        }
        setRoom(data);
        roomRef.current = data;
        setAnswer("");
        deadlineRef.current = 0;
        setRemaining(0);
      } catch {
        setError("Could not reach the server.");
      } finally {
        busyRef.current = false;
        setBusy(false);
      }
    },
    [code],
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      const current = roomRef.current;
      if (!current || current.status !== "playing" || current.myAnswer || deadlineRef.current === 0) return;
      const ms = deadlineRef.current - Date.now();
      setRemaining(Math.max(0, Math.ceil(ms / 1000)));
      if (ms <= 0 && sentRoundRef.current !== current.round && !busyRef.current) {
        sentRoundRef.current = current.round;
        void submit("");
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [submit]);

  async function action(next: "join" | "leave" | "start") {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/rooms/${code}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: next }),
      });
      const data = (await response.json()) as RoomState & { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not update the room.");
      if (next === "leave") {
        router.push("/rooms");
        return;
      }
      setRoom(data);
      roomRef.current = data;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update the room.");
    } finally {
      setBusy(false);
    }
  }

  async function newRoom() {
    setBusy(true);
    try {
      const response = await fetch("/api/rooms", { method: "POST" });
      const data = (await response.json()) as { code?: string; error?: string };
      if (!response.ok || !data.code) throw new Error(data.error ?? "Could not create a room.");
      router.push(`/rooms/${data.code}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create a room.");
      setBusy(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/rooms/${code}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setError("Clipboard unavailable. Copy the URL from the address bar.");
    }
  }

  if (notFound) {
    return (
      <div className="panel mx-auto mt-12 max-w-lg p-8 text-center">
        <h1 className="text-2xl font-semibold">Room not found</h1>
        <p className="mt-2 text-sm text-muted">Code {code} is not active. The dive may have ended.</p>
        <div className="mt-6 flex justify-center gap-2">
          <Link href="/rooms" className="btn btn-primary">
            Back to rooms
          </Link>
          <button type="button" onClick={() => void newRoom()} className="btn btn-ghost">
            Create a room
          </button>
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="panel mx-auto mt-12 max-w-2xl animate-pulse p-10">
        <div className="h-3 w-20 rounded bg-white/10" />
        <div className="mt-6 h-8 w-2/3 rounded bg-white/10" />
        <div className="mt-10 h-12 rounded bg-white/5" />
      </div>
    );
  }

  if (!room.isMember && room.status !== "finished") {
    return (
      <div className="panel mx-auto mt-12 max-w-lg p-8 text-center">
        <span className="mono text-lg tracking-[0.3em] text-mint">{room.code}</span>
        <h1 className="mt-4 text-2xl font-semibold">Join this dive?</h1>
        <p className="mt-2 text-sm text-muted">
          {room.players.length} diver{room.players.length === 1 ? "" : "s"} in the room · host {room.host}
        </p>
        {error ? <p className="mt-4 text-sm text-coral">{error}</p> : null}
        <div className="mt-6 flex justify-center gap-2">
          <button type="button" onClick={() => void action("join")} disabled={busy} className="btn btn-primary">
            {busy ? "Joining…" : "Join room"}
          </button>
          <Link href="/rooms" className="btn btn-ghost">
            Back
          </Link>
        </div>
      </div>
    );
  }

  if (room.status === "lobby") {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="panel p-7 sm:p-9">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="mono text-xs tracking-[0.2em] text-muted uppercase">Room code</span>
              <p className="mono mt-1 text-4xl tracking-[0.3em] text-mint">{room.code}</p>
            </div>
            <button type="button" onClick={() => void copy()} className="btn btn-ghost !py-2 text-xs">
              {copied ? "Link copied" : "Copy invite link"}
            </button>
          </div>

          <h1 className="mt-7 text-2xl font-semibold tracking-tight">Waiting for the host</h1>
          <p className="mt-2 text-sm text-muted">
            The host starts the dive when everyone is in. Seven prompts, 25 seconds each.
          </p>

          <div className="mt-6 space-y-2">
            {room.players.map((player, index) => (
              <div key={player.username} className="flex items-center gap-3 rounded-xl border border-line/70 bg-white/[0.02] px-4 py-3">
                <span className="mono w-5 text-xs text-muted">{index + 1}</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-line text-xs font-semibold text-mint">
                  {player.username.slice(0, 1).toUpperCase()}
                </span>
                <span className="flex-1 truncate text-sm">
                  {player.username}
                  {player.isMe ? <span className="ml-2 text-[10px] text-muted uppercase">you</span> : null}
                </span>
                {player.isHost ? <span className="chip !py-0.5 !text-[10px]">host</span> : null}
              </div>
            ))}
          </div>

          {error ? <p className="mt-4 text-sm text-coral">{error}</p> : null}

          <div className="mt-7 flex flex-wrap gap-2">
            {room.isHost ? (
              <button type="button" onClick={() => void action("start")} disabled={busy} className="btn btn-primary">
                {busy ? "Starting…" : `Start dive (${room.players.length}/8)`}
              </button>
            ) : (
              <span className="mono chip breathe">Waiting for host…</span>
            )}
            <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => void action("leave")}>
              Leave
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (room.status === "finished") {
    return (
      <div className="mx-auto max-w-3xl">
        <div className="panel overflow-hidden">
          <div className="border-b border-line/70 bg-gradient-to-br from-lilac/[0.1] via-transparent to-transparent p-7 text-center">
            <span className="mono text-xs tracking-[0.2em] text-muted uppercase">Room {room.code} · final</span>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">
              {room.results?.[0] ? `${room.results[0].username} wins` : "Dive complete"}
            </h1>
            {room.results?.[0] ? (
              <p className="mono mt-2 text-sm text-mint">
                {room.results[0].score} points · {room.results.filter((r) => r.score === room.results![0]!.score).length > 1 ? "tie at the top" : "first to the bottom"}
              </p>
            ) : null}
          </div>

          <div className="p-6">
            <ol className="space-y-2">
              {room.results?.map((player, index) => (
                <li key={player.username} className="rounded-xl border border-line/70 bg-white/[0.02] px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="mono w-6 text-sm text-muted">{index + 1}</span>
                    <span className="flex-1 truncate text-sm">{player.username}</span>
                    <span className="mono text-lg tracking-[0.14em]">
                      {player.rounds.map((round) => (
                        <span key={round.round} title={`${tierInfo(round.tier).name} · ${round.reference}`}>
                          {tierInfo(round.tier).square}
                        </span>
                      ))}
                    </span>
                    <span className="mono w-10 text-right text-sm font-semibold text-mint">{player.score}</span>
                  </div>
                  <p className="mono mt-2 truncate text-[11px] text-muted">
                    {player.rounds
                      .filter((round) => round.tier >= 4)
                      .map((round) => round.reference)
                      .join(" · ") || "No abyss answers this time."}
                  </p>
                </li>
              ))}
            </ol>

            <div className="mt-6 flex flex-wrap gap-2">
              <button type="button" onClick={() => void newRoom()} disabled={busy} className="btn btn-primary">
                {busy ? "Opening…" : "New room"}
              </button>
              <Link href="/leaderboard" className="btn btn-ghost">
                Daily leaderboard
              </Link>
              <Link href="/rooms" className="btn btn-ghost">
                All rooms
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const prompt = room.prompt;
  const pct = Math.max(0, Math.min(100, (remaining / (ROUND_MS / 1000)) * 100));
  const urgent = remaining <= 5 && remaining > 0;
  const answered = room.players.filter((player) => player.answered).length;
  const myTier = room.myAnswer ? tierInfo(room.myAnswer.tier) : null;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="chip">Room {room.code}</span>
          <span className="mono text-xs text-muted">
            Round {Math.min(room.round, room.totalRounds)} / {room.totalRounds}
          </span>
        </div>
        <span className="mono text-xs text-muted">
          {answered}/{room.players.length} locked in
        </span>
      </div>

      <div className="panel overflow-hidden">
        <div className="h-1 w-full bg-white/5">
          <div
            className="h-full transition-[width] duration-200 ease-linear"
            style={{
              width: `${room.myAnswer ? 100 : pct}%`,
              backgroundColor: room.myAnswer ? "#5df2b3" : urgent ? "#ff7a6b" : "#5df2b3",
              opacity: room.myAnswer ? 0.4 : 1,
            }}
          />
        </div>

        <div className="p-7 sm:p-9">
          <div className="flex items-center justify-between gap-3">
            <span className="chip">{prompt ? categoryName(prompt.category) : "Round"}</span>
            {room.myAnswer ? (
              <span className="chip">locked</span>
            ) : (
              <span className="mono text-3xl font-semibold tabular-nums" style={{ color: urgent ? "#ff7a6b" : "#dcebe8" }}>
                {remaining}s
              </span>
            )}
          </div>

          <h1 className="mono mt-6 text-balance text-2xl leading-snug sm:text-3xl">{prompt?.text ?? "Loading prompt…"}</h1>

          {room.myAnswer && myTier ? (
            <div className="rise mt-8 rounded-2xl border p-6" style={{ borderColor: `${myTier.color}55`, backgroundColor: `${myTier.color}0f` }}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{myTier.square}</span>
                  <div>
                    <p className="text-lg font-semibold" style={{ color: myTier.color }}>
                      {myTier.name}
                    </p>
                    <p className="text-xs text-muted">Locked in. Waiting for the room…</p>
                  </div>
                </div>
                <span className="mono text-2xl font-semibold" style={{ color: myTier.color }}>
                  +{room.myAnswer.points}
                </span>
              </div>
            </div>
          ) : (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void submit(answer);
              }}
              className="mt-8"
            >
              <label className="label" htmlFor="room-answer">
                Your answer
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  id="room-answer"
                  className="input mono !py-3.5"
                  value={answer}
                   onChange={(event) => { setAnswer(event.target.value); setSuggestion(null); }}
                  placeholder="Go deeper than everyone else…"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  maxLength={120}
                  autoFocus
                />
                <button type="submit" className="btn btn-primary !px-6 !py-3.5" disabled={busy}>
                  {busy ? "Locking…" : "Lock in"}
                </button>
               </div>
               {suggestion && remaining > 0 ? <AnswerCorrection suggestion={suggestion} disabled={busy} onAccept={() => void submit(suggestion)} onDismiss={() => { setSuggestion(null); document.getElementById("room-answer")?.focus(); }} /> : null}
             </form>
          )}

          <div className="mt-7 border-t border-line/70 pt-4">
            <div className="flex flex-wrap gap-2">
              {room.players.map((player) => (
                <span
                  key={player.username}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs ${
                    player.answered ? "border-mint/30 bg-mint/10 text-mint" : "border-line text-muted"
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${player.answered ? "bg-mint" : "bg-white/20"}`} />
                  {player.username}
                  <span className="mono text-[10px] opacity-70">{player.score}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {error && !suggestion ? <p className="mt-3 text-xs text-coral" role="alert">{error}</p> : null}
    </div>
  );
}

function categoryName(category: string): string {
  const labels: Record<string, string> = {
    programming: "Programming",
    internet: "Internet History",
    hardware: "Hardware",
    ai: "Artificial Intelligence",
    startups: "Startups",
    security: "Security",
  };
  return labels[category] ?? category;
}
