import type { MetadataRoute } from "next";
import { publicOrigin } from "@/src/server/env";
import { SITE } from "@/src/lib/copy";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = publicOrigin(SITE.origin);
  return [
    {
      url: `${origin}/`,
      lastModified: new Date(process.env.LMCTFY_BUILD_TIME ?? Date.now()),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
