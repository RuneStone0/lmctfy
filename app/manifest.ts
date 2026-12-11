import { withBase } from "@/src/lib/site";
import type { MetadataRoute } from "next";
import { SITE } from "@/src/lib/copy";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "LMCTFY, let me Claude that for you",
    short_name: "LMCTFY",
    description: SITE.description,
    start_url: withBase("/"),
    scope: withBase("/"),
    display: "standalone",
    orientation: "portrait",
    background_color: "#f7f4ef",
    theme_color: "#f7f4ef",
    icons: [
      { src: withBase("/icon.svg"), sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: withBase("/icon.svg"), sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
  };
}
