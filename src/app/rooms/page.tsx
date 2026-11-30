import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { RoomsClient } from "@/components/rooms-client";

export const metadata: Metadata = { title: "Live rooms — Techillion" };

export default async function RoomsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="mx-auto max-w-3xl">
      <span className="mono text-xs tracking-[0.2em] text-muted uppercase">Real-time</span>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Live rooms</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
        Race your friends through seven prompts. Same clock, same prompts, one leaderboard at the
        bottom of the dive.
      </p>

      <div className="mt-8">
        <RoomsClient />
      </div>
    </div>
  );
}
