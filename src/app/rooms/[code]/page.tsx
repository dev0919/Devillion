import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { RoomClient } from "@/components/room-client";

export const metadata: Metadata = { title: "Live room — Techillion" };

export default async function RoomPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return <RoomClient code={code.toUpperCase()} />;
}
