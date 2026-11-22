"use client";

import { useState } from "react";

export function FollowButton({
  userId,
  username,
  initialFollowing,
}: {
  userId: string;
  username: string;
  initialFollowing: boolean;
}) {
  const [following, setFollowing] = useState(initialFollowing);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/friends", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, action: following ? "unfollow" : "follow" }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not update follow.");
      setFollowing((previous) => !previous);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update follow.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => void toggle()}
        disabled={busy}
        className={`btn ${following ? "btn-ghost" : "btn-primary"} !py-2`}
        aria-label={following ? `Unfollow ${username}` : `Follow ${username}`}
      >
        {busy ? "…" : following ? "Unfollow" : "Follow"}
      </button>
      {error ? <span className="text-xs text-coral">{error}</span> : null}
    </div>
  );
}
