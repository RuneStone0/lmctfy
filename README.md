# LMCTFY

**Class: public.** Static site, no server, no data store. Deployed to Cloudflare Pages by
`.github/workflows/deploy.yml` on every push to `main`, gated on lint, types, unit tests and
Playwright.

A link that asks your friend's question for them: the question is base64url-encoded into the URL,
so there is no database, no API and nothing to expire.

```
/t/v1.<provider code>.<base64url question>[.<base64url signature>]
```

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

## Deploy

Push to `main`. The workflow needs two repository secrets:

- `CLOUDFLARE_API_TOKEN`: a token with **Cloudflare Pages: Edit** for the account
- `CLOUDFLARE_ACCOUNT_ID`: found on the dashboard overview right column

The `/t/*` rewrite lives in `public/_redirects` and is what makes one static shell answer every
share link. Without it every link 404s, which is why the browser tests assert it.

## Domain

`lmctfy.com` is not owned by this project: it is parked at Afternic. Until it is bought, the site
lives at `lmctfy-488.pages.dev`, and `LMCTFY_ORIGIN` in the workflow is set to match.
