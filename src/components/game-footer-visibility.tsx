"use client";

import { usePathname } from "next/navigation";

export function GameFooterVisibility({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/" || pathname === "/play") return null;
  return children;
}
