import type { Metadata } from "next";
import { PlayClient } from "@/components/play-client";

export const metadata: Metadata = { title: "Daily dive — Techillion" };

export default async function PlayPage() {
  return <PlayClient mode="daily" />;
}
