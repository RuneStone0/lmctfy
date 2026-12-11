import type { NextConfig } from "next";
import { execSync } from "node:child_process";

function gitSha(): string {
  if (process.env.LMCTFY_SHA) return process.env.LMCTFY_SHA;
  try {
    return execSync("git rev-parse --short HEAD", { stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim();
  } catch {
    return "dev";
  }
}

const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  // GitHub Pages serves a project site under /<repo>; Cloudflare serves the root.
  basePath: basePath || undefined,
  assetPrefix: basePath || undefined,
  // Fully static: the share payload lives in the URL, so there is nothing to
  // render per request. `out/` is the deployable artifact.
  output: "export",
  poweredByHeader: false,
  reactStrictMode: true,
  images: { unoptimized: true },
  env: {
    LMCTFY_BUILD_SHA: gitSha(),
    LMCTFY_BUILD_TIME: new Date().toISOString(),
  },
};

export default nextConfig;
