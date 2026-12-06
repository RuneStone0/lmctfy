"use client";

import { useEffect, useState } from "react";
import { Composer } from "./Composer";
import { PreviewPlayer } from "./PreviewPlayer";
import { DUMB_QUESTIONS, COPY } from "@/src/lib/copy";
import { vibeFor, vibeStyle } from "@/src/lib/vibes";
import { type Provider } from "@/src/lib/providers";
import type { ProviderId } from "@/src/lib/schemas";

type Props = { providers: Provider[] };

/**
 * The hero and the composer share one piece of state, so the headline, the
 * button and the whole colour scheme follow whichever model is picked.
 */
export function Landing({ providers }: Props) {
  const [provider, setProvider] = useState<ProviderId>("claude");
  const [tick, setTick] = useState(0);
  const [seed, setSeed] = useState<{ text: string; n: number } | undefined>();

  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => (t + 1) % DUMB_QUESTIONS.length), 3400);
    return () => window.clearInterval(id);
  }, []);

  const vibe = vibeFor(provider);

  return (
    <div style={vibeStyle(provider)}>
      <div className="grid items-start gap-8 lg:grid-cols-[1.02fr_1fr] lg:gap-14">
        <div className="lg:pt-4">
          <p className="eyebrow">{COPY.heroKicker}</p>

          <h1 className="display mt-4 text-[clamp(2.35rem,6vw,3.7rem)] text-ink" data-testid="hero-title">
            Let me{" "}
            <span className="relative inline-block text-accent">
              {vibe.verb}
              <svg
                aria-hidden
                viewBox="0 0 200 12"
                className="absolute -bottom-1.5 left-0 h-[8px] w-full text-accent/40"
                preserveAspectRatio="none"
              >
                <path
                  d="M2 8c40-6 100-7 196-2"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  fill="none"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <br className="hidden sm:block" /> that for you.
          </h1>

          <p className="mt-5 max-w-[46ch] text-[1.02rem] leading-relaxed text-ink-soft">{COPY.heroSub}</p>

          <p className="mt-3 max-w-[46ch] font-mono text-[0.66rem] uppercase leading-relaxed tracking-[0.1em] text-muted">
            {COPY.heroFootnote}
          </p>

          <dl className="mt-7 flex flex-wrap gap-x-8 gap-y-3">
            <div>
              <dt className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-muted">storage</dt>
              <dd className="mt-0.5 font-mono text-[1.05rem] text-ink">the link</dd>
            </div>
            <div>
              <dt className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-muted">models</dt>
              <dd className="mt-0.5 font-mono text-[1.05rem] text-ink">{providers.length}</dd>
            </div>
            <div>
              <dt className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-muted">cost per viewer</dt>
              <dd className="mt-0.5 font-mono text-[1.05rem] text-ink">$0.00</dd>
            </div>
          </dl>

          <div className="mt-8">
            <div className="mb-2 flex items-baseline justify-between gap-3 px-1">
              <span className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-muted">
                what they get, playing now
              </span>
              <span className="font-mono text-[0.58rem] uppercase tracking-[0.12em] text-muted">real animation</span>
            </div>
            <PreviewPlayer provider={provider} />
            <p className="mt-2 px-1 text-[0.7rem] leading-relaxed text-muted">
              Their question, typed into the model you picked, followed by the answer, followed by the point.
            </p>
          </div>
        </div>

        <div className="lg:sticky lg:top-6">
          <div className="mb-2.5 flex items-baseline justify-between gap-3 px-1">
            <span className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-muted">
              sent to a human instead
            </span>
            <button
              type="button"
              onClick={() => setSeed({ text: DUMB_QUESTIONS[tick], n: (seed?.n ?? 0) + 1 })}
              className="truncate text-right font-mono text-[0.68rem] text-ink-soft underline decoration-line decoration-dotted underline-offset-4 transition-colors hover:text-accent"
              data-testid="dumb-ticker"
              title="use this question"
            >
              &ldquo;{DUMB_QUESTIONS[tick]}&rdquo;
            </button>
          </div>

          <Composer providers={providers} provider={provider} onProviderChange={setProvider} seed={seed} />

          <p className="mt-3 px-1 text-center font-mono text-[0.62rem] uppercase tracking-[0.12em] text-muted">
            {COPY.demoNote}
          </p>
        </div>
      </div>
    </div>
  );
}
