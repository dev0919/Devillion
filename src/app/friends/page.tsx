import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { FriendsClient } from "@/components/friends-client";

export const metadata: Metadata = { title: "Friends — Techillion" };

export default async function FriendsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="mono text-xs tracking-[0.2em] text-muted uppercase">Your current</span>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Friends</h1>
          <p className="mt-2 max-w-lg text-sm text-muted">
            Follow divers to fill your personal leaderboard. Following is one-way — no request needed.
          </p>
        </div>
        <Link href="/leaderboard?scope=friends" className="btn btn-ghost">
          Friends leaderboard
        </Link>
      </div>

      <div className="mt-8">
        <FriendsClient />
      </div>
    </div>
  );
}
