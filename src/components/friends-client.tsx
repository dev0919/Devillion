"use client";

import Link from "next/link";

import { useEffect, useState } from "react";
import type { FriendRow } from "@/lib/game-shared";

export function FriendsClient() {
  const [rows, setRows] = useState<FriendRow[] | null>(null);
  const [results, setResults] = useState<FriendRow[] | null>(null);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/friends", { cache: "no-store" })
      .then(async (response) => {
        const data = (await response.json()) as { friends?: FriendRow[]; error?: string };
        if (!response.ok) throw new Error(data.error ?? "Could not load friends.");
        if (!cancelled) setRows(data.friends ?? []);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    const controller = new AbortController();
    const id = window.setTimeout(() => {
      if (!trimmed) {
        setResults(null);
        return;
      }
      fetch(`/api/users/search?q=${encodeURIComponent(trimmed)}`, {
        signal: controller.signal,
        cache: "no-store",
      })
        .then(async (response) => {
          const data = (await response.json()) as { users?: FriendRow[]; error?: string };
          if (!response.ok) throw new Error(data.error ?? "Search failed.");
          setResults(data.users ?? []);
        })
        .catch((err: Error) => {
          if (err.name !== "AbortError") setError(err.message);
        });
    }, 220);
    return () => {
      window.clearTimeout(id);
      controller.abort();
    };
  }, [query]);

  async function toggle(target: FriendRow) {
    setBusyId(target.id);
    setError(null);
    try {
      const response = await fetch("/api/friends", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: target.id,
          action: target.following ? "unfollow" : "follow",
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not update follow.");
      const patch = (list: FriendRow[] | null) =>
        list?.map((row) => (row.id === target.id ? { ...row, following: !row.following } : row)) ?? null;
      setRows((previous) => patch(previous));
      setResults((previous) => patch(previous));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update follow.");
    } finally {
      setBusyId(null);
    }
  }

  const following = rows?.filter((row) => row.following) ?? [];
  const followers = rows?.filter((row) => row.followsMe && !row.following) ?? [];

  return (
    <div className="space-y-8">
      <div className="panel p-6">
        <label htmlFor="diver-search" className="label">
          Find a diver
        </label>
        <input
          id="diver-search"
          className="input"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by username…"
          autoCapitalize="none"
          spellCheck={false}
        />

        {results !== null ? (
          <div className="mt-4 space-y-2">
            {results.length === 0 ? (
              <p className="px-1 text-sm text-muted">No divers match “{query.trim()}”.</p>
            ) : (
              results.map((row) => (
                <DiverRow key={row.id} row={row} busy={busyId === row.id} onToggle={() => void toggle(row)} />
              ))
            )}
          </div>
        ) : null}
      </div>

      {error ? (
        <p className="rounded-lg border border-coral/30 bg-coral/10 px-4 py-3 text-sm text-coral">{error}</p>
      ) : null}

      {rows === null ? (
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-white/[0.03]" />
          ))}
        </div>
      ) : (
        <>
          <section>
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-sm font-semibold tracking-wide text-ink">You follow</h2>
              <span className="mono text-xs text-muted">{following.length}</span>
            </div>
            {following.length === 0 ? (
              <div className="panel-flat px-5 py-8 text-center text-sm text-muted">
                Not following anyone yet. Search above and build your board.
              </div>
            ) : (
              <div className="space-y-2">
                {following.map((row) => (
                  <DiverRow key={row.id} row={row} busy={busyId === row.id} onToggle={() => void toggle(row)} />
                ))}
              </div>
            )}
          </section>

          <section>
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-sm font-semibold tracking-wide text-ink">Follows you</h2>
              <span className="mono text-xs text-muted">{followers.length}</span>
            </div>
            {followers.length === 0 ? (
              <div className="panel-flat px-5 py-8 text-center text-sm text-muted">
                Nobody follows you yet. Share your result card after the next dive.
              </div>
            ) : (
              <div className="space-y-2">
                {followers.map((row) => (
                  <DiverRow key={row.id} row={row} busy={busyId === row.id} onToggle={() => void toggle(row)} />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function DiverRow({ row, busy, onToggle }: { row: FriendRow; busy: boolean; onToggle: () => void }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-line/70 bg-white/[0.02] px-4 py-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-abyss-800 text-sm font-semibold text-mint">
        {row.username.slice(0, 1).toUpperCase()}
      </div>
      <div className="min-w-0 flex-1">
        <Link href={`/users/${row.username}`} className="truncate text-sm hover:text-mint">
          {row.username}
        </Link>
        <p className="mono mt-0.5 text-[11px] text-muted">
          {row.streak > 0 ? `${row.streak}d streak` : "no streak"}
          {row.bestScore !== null ? ` · best ${row.bestScore}` : ""}
          {row.followsMe ? " · follows you" : ""}
        </p>
      </div>
      <button
        type="button"
        onClick={onToggle}
        disabled={busy}
        className={`btn !px-3 !py-1.5 text-xs ${row.following ? "btn-ghost" : "btn-primary"}`}
      >
        {busy ? "…" : row.following ? "Unfollow" : "Follow"}
      </button>
    </div>
  );
}
