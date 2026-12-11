// Local stand-in for the static hosts: serves out/ the way GitHub Pages does,
// including /t/ and any /t/<payload> booting the single share shell, and a 404
// page that is that same shell.
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const ROOT = join(process.cwd(), "out");
const PORT = Number(process.env.PORT ?? 4173);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

function resolveFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split("?")[0]);
  const candidates = [clean, `${clean}.html`, join(clean, "index.html")];
  for (const candidate of candidates) {
    const full = normalize(join(ROOT, candidate));
    if (!full.startsWith(ROOT)) return null;
    if (existsSync(full) && statSync(full).isFile()) return { file: full, status: 200 };
  }
  return null;
}

createServer((req, res) => {
  const path = req.url ?? "/";
  let hit = resolveFile(path);

  if (!hit && path.startsWith("/t/")) {
    hit = resolveFile("/t.html");
  }

  if (!hit) {
    const notFound = resolveFile("/404.html");
    res.writeHead(404, { "content-type": TYPES[".html"] });
    if (notFound) createReadStream(notFound.file).pipe(res);
    else res.end("not found");
    return;
  }

  res.writeHead(hit.status, {
    "content-type": TYPES[extname(hit.file)] ?? "application/octet-stream",
    "cache-control": "no-store",
  });
  createReadStream(hit.file).pipe(res);
}).listen(PORT, "0.0.0.0", () => {
  console.log(`static preview on http://127.0.0.1:${PORT}`);
});
