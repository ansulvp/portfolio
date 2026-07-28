import type { MetadataRoute } from "next";

/** TODO: Ansul: keep this in step with metadataBase in src/app/layout.tsx. */
const SITE_URL = "https://ansulpatel.vercel.app";

/**
 * One page, nothing private, so every crawler gets the whole site and a pointer
 * to the sitemap Next generates from src/app/sitemap.ts.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
