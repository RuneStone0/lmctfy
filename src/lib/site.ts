/**
 * One place that knows where the site is mounted.
 *
 * On Cloudflare Pages the site sits at the host root. GitHub Pages serves a
 * project site under /<repo>/, so every absolute link, icon and share URL has
 * to carry that prefix. Both values are build-time constants set by the deploy
 * workflow, which keeps the components free of host checks.
 */

/** "" at a domain root, "/lmctfy" on a GitHub project site. */
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");

/** Absolute site origin, path prefix included, with no trailing slash. */
export const SITE_ORIGIN = (
  process.env.NEXT_PUBLIC_SITE_ORIGIN ?? "https://lmctfy-488.pages.dev"
).replace(/\/+$/, "");

/** Prefix a root-relative path with the mount point. */
export function withBase(path: string): string {
  if (!BASE_PATH || !path.startsWith("/")) return path;
  return `${BASE_PATH}${path}`;
}

/** Remove the mount point from a browser pathname. */
export function withoutBase(pathname: string): string {
  if (!BASE_PATH || !pathname.startsWith(BASE_PATH)) return pathname;
  return pathname.slice(BASE_PATH.length) || "/";
}

/** Turn a browser origin into the origin share links should use. */
export function shareOrigin(origin: string): string {
  return `${origin.replace(/\/+$/, "")}${BASE_PATH}`;
}
