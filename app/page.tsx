import Link from "next/link";
import { Landing } from "@/components/Landing";
import { Wordmark } from "@/components/Wordmark";
import { providerList } from "@/src/lib/providers";
import { withBase } from "@/src/lib/site";
import { SITE } from "@/src/lib/copy";

const STEPS = [
  {
    n: "01",
    title: "Paste their question",
    body: "Exactly as they typed it, typos included. That is the artefact now.",
  },
  {
    n: "02",
    title: "Pick which robot answers",
    body: "Claude by default. ChatGPT, Gemini or Grok if they deserve a different personality.",
  },
  {
    n: "03",
    title: "Send one link",
    body: "They watch it get typed, they watch the answer land, and you never explain a text box again.",
  },
];

const MODELS = [
  { name: "Claude", note: "the default, because it is yours" },
  { name: "ChatGPT", note: "the one they already pay for" },
  { name: "Gemini", note: "allegedly in every Google product" },
  { name: "Grok", note: "for questions that deserve cheek" },
];

const GENRE = [
  "how do i exit vim",
  "is a hot dog a sandwich",
  "why is my code not working",
  "what is a pdf",
  "how do i screenshot on a mac",
  "does my phone charge faster in airplane mode",
  "can you send me the wifi password again",
  "why did my email go to spam",
];

export default function HomePage() {
  const providers = providerList();
  const extras = providers.filter((p) => !MODELS.some((m) => m.name === p.label)).map((p) => p.label);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[1080px] flex-col px-5 pb-16 pt-6 sm:px-8">
      <header className="flex items-center justify-between gap-4">
        <Wordmark />
        <nav className="flex items-center gap-4 text-[0.8rem] text-muted">
          <a href="#how" className="link-underline hidden sm:inline">
            how it works
          </a>
          <a href="#what" className="link-underline hidden sm:inline">
            what it is
          </a>
          <a href="#genre" className="link-underline hidden sm:inline">
            the genre
          </a>
          <a href={withBase("/llms.txt")} className="link-underline hidden sm:inline">
            for agents
          </a>
          <span className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-muted">no server, no tracking</span>
        </nav>
      </header>

      <main className="mt-10 flex-1 sm:mt-14">
        <Landing providers={providers} />

        <section id="how" className="mt-16 scroll-mt-8 sm:mt-20">
          <div className="hairline" />
          <div className="grid gap-6 py-8 sm:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.n}>
                <span className="font-mono text-[0.65rem] tracking-[0.16em] text-accent">{s.n}</span>
                <h2 className="mt-2 text-[1rem] font-medium tracking-[-0.01em] text-ink">{s.title}</h2>
                <p className="mt-1.5 max-w-[34ch] text-[0.85rem] leading-relaxed text-muted">{s.body}</p>
              </div>
            ))}
          </div>
          <div className="hairline" />
        </section>

        <section id="what" className="mt-12 grid scroll-mt-8 gap-10 sm:grid-cols-2">
          <div>
            <h2 className="display text-[1.45rem] text-ink">What this actually is</h2>
            <p className="mt-2 max-w-[52ch] text-[0.9rem] leading-relaxed text-ink-soft">
              A way to help someone without becoming their search engine. They know the model exists. They know the
              box is right there. They asked you anyway, because asking a person is faster than typing, and because
              someone else doing the looking is the oldest free service on earth.
            </p>
            <dl className="mt-4 space-y-3 border-l border-line pl-4">
              <div>
                <dt className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-accent">you paste</dt>
                <dd className="text-[0.88rem] leading-relaxed text-ink">Their question, exactly as they typed it. The typos are the point.</dd>
              </div>
              <div>
                <dt className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-accent">they get</dt>
                <dd className="text-[0.88rem] leading-relaxed text-ink">
                  A link where their question is typed into the model you picked, answered, and then closed with a
                  remark about the whole arrangement.
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-accent">nobody stores</dt>
                <dd className="text-[0.88rem] leading-relaxed text-ink">
                  The question lives in the URL. No account, no database, no record of how often this has happened.
                </dd>
              </div>
            </dl>
            <p className="mt-4 max-w-[52ch] text-[0.9rem] leading-relaxed text-ink-soft">
              You did the helpful thing. They still had to reach the answer themselves. Everybody can live with that.
            </p>
          </div>

          <div>
            <h2 className="display text-[1.45rem] text-ink">Where the attitude comes from</h2>
            <p className="mt-2 max-w-[52ch] text-[0.9rem] leading-relaxed text-ink-soft">
              The model you pick changes the colour, the headline and where the hand-off button goes. Claude stays the
              default, because it is the site&rsquo;s whole reason to exist, but nobody should be forced to answer a
              dumb question through the tasteful option.
            </p>
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {MODELS.map((m) => (
                <li key={m.name} className="flex items-baseline justify-between gap-3 py-2 text-[0.85rem]">
                  <span className="text-ink">{m.name}</span>
                  <span className="text-right text-[0.78rem] text-muted">{m.note}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[0.78rem] leading-relaxed text-muted">
              Also available: {extras.join(", ")}. The link records which model, so the preview always matches.
            </p>
          </div>
        </section>

        <section id="genre" className="mt-12 scroll-mt-8">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="display text-[1.45rem] text-ink">The genre</h2>
            <span className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-muted">received, verbatim</span>
          </div>
          <ul className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {GENRE.map((q) => (
              <li key={q} className="flex items-baseline gap-3 border-b border-line pb-2">
                <span className="font-mono text-[0.62rem] text-muted" aria-hidden>
                  &gt;
                </span>
                <span className="text-[0.9rem] leading-relaxed text-ink-soft">&ldquo;{q}&rdquo;</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 max-w-[56ch] text-[0.85rem] leading-relaxed text-muted">
            If two or more of those arrived on your phone this year, you are your group chat&rsquo;s search engine.
            This is the polite way out: answer once, in public, permanently, with a link.
          </p>
        </section>

        <section className="mt-12">
          <div className="hairline" />
          <div className="grid gap-6 py-7 sm:grid-cols-2">
            <div>
              <h2 className="text-[1rem] font-medium text-ink">How the link carries the question</h2>
              <p className="mt-1.5 max-w-[52ch] text-[0.85rem] leading-relaxed text-muted">
                The question is base64url inside the URL, so a link never expires and nothing is stored. Open one ten
                years from now and the animation still works, as long as browsers still run JavaScript.
              </p>
              <div className="mt-3 flex flex-wrap gap-3 font-mono text-[0.7rem] text-muted">
                <a className="link-underline" href={withBase("/llms.txt")}>
                  /llms.txt
                </a>
                <a className="link-underline" href={withBase("/llms-full.txt")}>
                  /llms-full.txt
                </a>
                <Link className="link-underline" href="/demo">
                  see one
                </Link>
              </div>
            </div>
            <div>
              <h2 className="text-[1rem] font-medium text-ink">Built for agents too</h2>
              <p className="mt-1.5 max-w-[52ch] text-[0.85rem] leading-relaxed text-muted">
                Any agent can build a working link with no API key, no signup and no server to call, because it is
                arithmetic on the question. The format is documented at{" "}
                <a className="link-underline" href={withBase("/llms.txt")}>
                  /llms.txt
                </a>
                , which is also the joke.
              </p>
            </div>
          </div>
          <div className="hairline" />
        </section>
      </main>

      <footer className="mt-14 border-t border-line pt-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-[62ch] text-[0.72rem] leading-relaxed text-muted">{SITE.disclaimer}</p>
          <span className="font-mono text-[0.72rem] text-muted">© {new Date().getFullYear()}</span>
        </div>
      </footer>
    </div>
  );
}
