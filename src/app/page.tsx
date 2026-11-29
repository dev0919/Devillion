import type { Metadata } from "next";
import { PlayClient } from "@/components/play-client";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return <PlayClient mode="daily" />;
}
