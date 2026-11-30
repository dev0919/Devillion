import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { PlayClient } from "@/components/play-client";

export const metadata: Metadata = { title: "Unlimited — Techillion" };

export default async function UnlimitedPage() {
  const user = await getCurrentUser();
  if (!user || user.isGuest) redirect("/login");

  return <PlayClient mode="unlimited" />;
}
