import type { MetadataRoute } from "next";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = process.env.DEVILION_SITE_URL;
  if (!origin) return [];

  return ["/", "/rules", "/questions", "/archive", "/leaderboard"].map((path) => ({
    url: new URL(path, origin).href,
  }));
}
