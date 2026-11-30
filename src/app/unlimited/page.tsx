import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Daily dive — Techillion" };

export default function UnlimitedPage() {
  redirect("/play");
}
