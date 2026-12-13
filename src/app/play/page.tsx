import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/auth";
import { diveNumber, todayKey } from "@/lib/daily";
import type { Metadata } from "next";
import { PlayClient } from "@/components/play-client";

export const metadata: Metadata = { title: "Daily dive — Techillion" };

export default async function PlayPage() {
  // Keep timed resumes on the client so prefetching cannot start a round.
  if ((await cookies()).has(SESSION_COOKIE)) return <PlayClient mode="daily" />;
  const day = todayKey();
  return <PlayClient mode="daily" isGuest initialIntro={{
    status: "intro", mode: "daily", day, diveNumber: diveNumber(day), bestScore: null,
  }} />;
}
