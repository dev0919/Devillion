import type { MetadataRoute } from "next";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  const origin = process.env.DEVILION_SITE_URL;
  if (!origin) return { rules: { userAgent: "*", disallow: "/" } };

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/friends", "/me", "/rooms"],
    },
    sitemap: new URL("/sitemap.xml", origin).href,
  };
}
