import { withBase } from "@/src/lib/site";
import type { MetadataRoute } from "next";
import { SITE } from "@/src/lib/copy";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: withBase("/"),
        disallow: [withBase("/t/"), withBase("/api/"), withBase("/health"), withBase("/demo")],
      },
    ],
    sitemap: `${SITE.origin}/sitemap.xml`,
    host: SITE.origin,
  };
}
