import { SITE, COPY } from "./copy";
import { providerList } from "./providers";
import { publicOrigin } from "@/src/server/env";
import { providerCode } from "./payload";

/**
 * Both machine-readable files are generated from the same copy the pages use, so
 * they cannot drift from what the site says.
 *
 * The site is static: there is no API to call and nothing stored. The link is
 * the record, which makes the format itself the integration surface.
 */
export function llmsTxt(): string {
  const providers = providerList();
  const origin = publicOrigin(SITE.origin);
  return `# ${SITE.name}, ${SITE.tagline}

> ${SITE.description}

LMCTFY turns "you could have asked an AI that" into a link. You type the question, pick a model, and send the
URL. The recipient watches the question get typed into a chat window, sees the answer arrive, and gets a button
to ask the next one themselves.

## Key facts

- Link format: ${origin}/t/?d=v1.<provider>.<base64url question>[.<base64url signature>]
- Static site. No API, no database, no accounts, no cookies, no tracking. The question lives inside the URL,
  so a link never expires and needs nothing running behind it.
- Providers: ${providers.map((p) => p.label).join(", ")}.
- Provider codes: ${providers.map((p) => `${p.label.toLowerCase()} ${providerCode(p.id)}`).join(", ")}.
- Build one by hand: pick a provider code, base64url the question, join with dots.
- Share pages are \`noindex\`. Only the landing page is meant to be crawled.

## Pages

- [Home](${origin}/): the composer, plus what the recipient sees.
- [Sample link](${origin}/demo): a canned example of the animation.
- [llms-full.txt](${origin}/llms-full.txt): the long version of this file, including the link format in full.

## Notes

- ${COPY.demoNote}
- ${SITE.disclaimer}
`;
}

export function llmsFullTxt(): string {
  const providers = providerList();
  const origin = publicOrigin(SITE.origin);
  const codes = providers.map((p) => `- **${p.label}**: code \`${providerCode(p.id)}\``).join("\n");
  return `# ${SITE.name} (${SITE.domain})

${SITE.description}

## What it is

${COPY.heroSub}

The joke is the animation, but the utility is real: a question becomes a durable URL. The person sharing it does
not have to explain a search box, and the person receiving it gets the answer plus a nudge to do it themselves.

## Link format

\`\`\`
${origin}/t/?d=v1.<provider>.<base64url(question)>[.<base64url(signature)>]
\`\`\`

- \`v1\` is the format version. A future version gets its own prefix rather than breaking old links.
- \`<provider>\` is one letter, listed below.
- The question is UTF-8, base64url encoded, padding stripped. Dots separate fields because base64url never
  produces one.
- The signature is optional, capped at 32 characters, and is dropped rather than breaking the link if corrupt.
- A question must be 3 to 400 characters after trimming.

Everything is client-side. There is no API to create a link, because a link is just arithmetic on the question.
Anything that can do base64url can make one:

\`\`\`bash
Q=$(printf '%s' "how do I center a div" | base64 -w0 | tr '+/' '-_' | tr -d '=')
echo "${origin}/t/?d=v1.c.$Q"
\`\`\`

A malformed or truncated link renders a dead-end page that offers the composer, rather than an error.

## Providers

${codes}

## Modes

- **perform it**: the only mode. The link replays a typing animation and then hands off to the real provider
  with the question prefilled, where the model can answer it properly.
- The animation is seeded from the slug, so every viewer sees the same timing, and no model is ever called.

## Machine-readable surfaces

- \`/llms.txt\` and \`/llms-full.txt\`: generated at build time from the same copy module the pages use.
- \`/robots.txt\` and \`/sitemap.xml\`: only the landing page is indexable; share pages are disallowed.
- \`/manifest.webmanifest\`: installable as a standalone app.

## Data

None is collected. The site is pre-rendered HTML, JavaScript and CSS. Nothing you type on the composer leaves
the browser, and no analytics or cookies are set.

${SITE.disclaimer}
`;
}
