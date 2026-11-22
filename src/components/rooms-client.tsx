"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type RoomSummary = {
  code: string;
  status: "lobby" | "playing" | "finished";
  players: number;
  host: string;
};

export function RoomsClient() {
  const router = useRouter();
  const [rooms, setRooms] = useState<RoomSummary[] | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState<"create" | "join" | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/rooms", { cache: "no-store" })
      .then(async (response) => {
        const data = (await response.json()) as { rooms?: RoomSummary[]; error?: string };
        if (!response.ok) throw new Error(data.error ?? "Could not load rooms.");
        if (!cancelled) setRooms(data.rooms ?? []);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function create() {
    setBusy("create");
    setError(null);
    try {
      const response = await fetch("/api/rooms", { method: "POST" });
      const data = (await response.json()) as { code?: string; error?: string };
      if (!response.ok || !data.code) throw new Error(data.error ?? "Could not create a room.");
      router.push(`/rooms/${data.code}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create a room.");
      setBusy(null);
    }
  }

  async function join(event: React.FormEvent) {
    event.preventDefault();
    const cleaned = code.trim().toUpperCase();
    if (cleaned.length < 4) {
      setError("Room codes are five characters.");
      return;
    }
    setBusy("join");
    setError(null);
    try {
      const response = await fetch(`/api/rooms/${cleaned}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "join" }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not join that room.");
      router.push(`/rooms/${cleaned}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not join that room.");
      setBusy(null);
    }
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="panel flex flex-col p-6">
          <h2 className="text-sm font-semibold tracking-wide">Host a room</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Seven synchronized rounds, up to eight divers. Everyone sees the same prompt and the same
            twenty-five second clock.
          </p>
          <div className="mt-auto pt-5">
            <button type="button" onClick={() => void create()} disabled={busy !== null} className="btn btn-primary">
              {busy === "create" ? "Opening room…" : "Create room"}
            </button>
          </div>
        </div>

        <form onSubmit={join} className="panel flex flex-col p-6">
          <h2 className="text-sm font-semibold tracking-wide">Join with a code</h2>
          <p className="mt-2 text-sm text-muted">Ask the host for their five-character code.</p>
          <div className="mt-auto flex gap-2 pt-5">
            <input
              className="input mono !py-2.5 tracking-[0.3em] uppercase"
              value={code}
              onChange={(event) => setCode(event.target.value.toUpperCase().slice(0, 5))}
              placeholder="ABC12"
              autoCapitalize="characters"
              autoComplete="off"
              maxLength={5}
              aria-label="Room code"
            />
            <button type="submit" className="btn btn-ghost" disabled={busy !== null}>
              {busy === "join" ? "…" : "Join"}
            </button>
          </div>
        </form>
      </div>

      {error ? (
        <p className="rounded-lg border border-coral/30 bg-coral/10 px-4 py-3 text-sm text-coral">{error}</p>
      ) : null}

      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-sm font-semibold tracking-wide">Your open rooms</h2>
          <span className="mono text-xs text-muted">{rooms?.length ?? 0}</span>
        </div>
        {rooms === null ? (
          <div className="h-20 animate-pulse rounded-xl bg-white/[0.03]" />
        ) : rooms.length === 0 ? (
          <div className="panel-flat px-5 py-10 text-center text-sm text-muted">
            No open rooms. Create one and send the code to your group chat.
          </div>
        ) : (
          <div className="space-y-2">
            {rooms.map((room) => (
              <Link
                key={room.code}
                href={`/rooms/${room.code}`}
                className="flex items-center gap-4 rounded-xl border border-line/70 bg-white/[0.02] px-4 py-3 transition-colors hover:border-mint/30 hover:bg-white/[0.04]"
              >
                <span className="mono text-lg tracking-[0.24em] text-mint">{room.code}</span>
                <span className="chip">{room.status}</span>
                <span className="flex-1 text-xs text-muted">
                  {room.players} player{room.players === 1 ? "" : "s"} · host {room.host}
                </span>
                <span className="text-xs text-muted">Open →</span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
