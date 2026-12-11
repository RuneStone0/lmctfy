# LMCTFY

**Class: public.** Static site, no server, no data store. Live at
[runestone0.github.io/lmctfy](https://runestone0.github.io/lmctfy), published by
`.github/workflows/pages.yml` on every push to `main`.

A link that asks your friend's question for them: the question is base64url-encoded into the URL,
so there is no database, no API and nothing to expire.

```
/t/?d=v1.<provider code>.<base64url question>[.<base64url signature>]
```

Older `/t/v1.<code>.<question>` links still play, resolved from the path. `src/lib/payload.ts`
reads the query string first, then the hash, then the path.

## Stack note

Next.js App Router with `output: "export"`. This deviates from the default `output: "standalone"`
in the web-app-standard skill on purpose: the product has no per-request state, so a static export
hosted on a CDN beats a container, and the link format replaces the database entirely.

## Local

```bash
npm install
npm run dev        # http://localhost:3941
npm run check      # lint + types + coverage
npm run build      # emits out/
npm start          # serves out/ on :4173 with the same /t/* rewrite Pages uses
```

## Hosting

Live at [runestone0.github.io/lmctfy](https://runestone0.github.io/lmctfy), built and published by
`.github/workflows/pages.yml` on every push to `main`. The quality gate is `.github/workflows/verify.yml`.

The app is mounted under `/lmctfy`, so absolute paths come from `src/lib/site.ts`, never from literals.
Set `NEXT_PUBLIC_BASE_PATH` and `NEXT_PUBLIC_SITE_ORIGIN` at build time when that mount point changes.

GitHub Pages cannot rewrite URLs. The share shell is therefore shipped three times, all identical bytes:
`t.html`, `t/index.html` (so `/t/` and `/t/?d=...` return 200) and `404.html` (so older `/t/<payload>`
links still boot). `scripts/postbuild-static.mjs` makes those copies after every build.

Cloudflare Pages still builds the same repo at `lmctfy-488.pages.dev` with no base path, which is a
useful second copy while the GitHub Pages URL settles.
