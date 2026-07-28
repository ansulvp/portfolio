import type { MetadataRoute } from "next";

/** TODO: Ansul: keep this in step with metadataBase in src/app/layout.tsx. */
const SITE_URL = "https://ansulpatel.vercel.app";

/**
 * Hardcoded so every build produces byte identical output. Bump the date by
 * hand whenever the page content changes in a way search engines should recrawl.
 */
const LAST_MODIFIED = "2026-07-28";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      lastModified: LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
