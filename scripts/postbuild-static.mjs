// Post-build fixups for hosts that cannot rewrite URLs (GitHub Pages).
//
// The share shell is one file: out/t.html. On Cloudflare a Function serves it
// for /t/*; GitHub Pages has no rewrite layer, so the same bytes are copied to
// the two paths it can actually resolve:
//
//   out/t/index.html  so /t/ and /t/?d=<payload> return 200
//   out/404.html      so old /t/<payload> links, and any stray path, still boot
//
// Both copies are identical, which keeps the payload reader in one place.
import { copyFile, mkdir, stat } from "node:fs/promises";
import { join } from "node:path";

const out = join(process.cwd(), "out");
const shell = join(out, "t.html");

const exists = async (p) => {
  try {
    await stat(p);
    return true;
  } catch {
    return false;
  }
};

if (!(await exists(shell))) {
  console.error("[postbuild] out/t.html is missing; did the export run?");
  process.exit(1);
}

await mkdir(join(out, "t"), { recursive: true });
await copyFile(shell, join(out, "t", "index.html"));
await copyFile(shell, join(out, "404.html"));

console.log("[postbuild] shell copied to out/t/index.html and out/404.html");
