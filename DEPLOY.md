# Deploying

Cloudflare Pages builds this repo directly. There is no deploy workflow and no API token in
GitHub; the workflow is `verify` and it only gates quality.

## One-time setup in the Cloudflare dashboard

1. Workers and Pages, Create, Pages, **Connect to Git**.
2. Install the Cloudflare Pages GitHub App on the `RuneStone0/lmctfy` repo (private repo, so the
   app install is what grants access).
3. Pick `lmctfy`, production branch `main`.
4. Build settings:
   - Framework preset: `Next.js (Static HTML Export)`
   - Build command: `npm run build`
   - Build output directory: `out`
   - Root directory: leave empty
5. Environment variables (Production and Preview):
   - `NODE_VERSION` = `22`
   - `LMCTFY_ORIGIN` = `https://lmctfy-488.pages.dev` (change when a real domain is attached)
6. Save and deploy. The project already exists (`lmctfy`, subdomain `lmctfy-488.pages.dev`), so this section is history, not a to-do. Every later push to `main` redeploys automatically.

## Why the `/t/*` rewrite matters

`public/_redirects` ships `/t/*  /t.html  200`. Cloudflare honours it, which is what makes one
static shell answer every share link. GitHub Pages has no rewrite layer, which is why this is not
on GitHub Pages.

## Tradeoff of this route

The Cloudflare build is not gated by `verify`: a failing test still ends up deployed. If that starts
to matter, add the two secrets and restore a `deploy` job that runs `wrangler pages deploy out`.
