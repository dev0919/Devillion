import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { PlayClient } from "@/components/play-client";

export const metadata: Metadata = { title: "Daily dive — Devillion" };

export default async function PlayPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return <PlayClient mode="daily" />;
}
