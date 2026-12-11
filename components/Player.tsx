"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { TypingStage } from "./TypingStage";
import { Wordmark } from "./Wordmark";
import { decodeSlug, slugFromLocation, type Payload } from "@/src/lib/payload";
import { withoutBase } from "@/src/lib/site";
import { providerUrl } from "@/src/lib/providers";
import { SITE, closerFor } from "@/src/lib/copy";
import { vibeFor, vibeStyle } from "@/src/lib/vibes";

type Resolved = { slug: string; payload: Payload };

/**
 * The link is the database. This reads the payload straight out of the path, so
 * the page works on a host that has no server behind it.
 */
export function Player() {
  const [resolved, setResolved] = useState<Resolved | null>(null);
  const [done, setDone] = useState(false);
  const [href, setHref] = useState("");

  useEffect(() => {
    const slug = slugFromLocation({ ...window.location, pathname: withoutBase(window.location.pathname) });
    const payload = slug ? decodeSlug(slug) : null;
    if (payload) setResolved({ slug, payload });
    setHref(window.location.href);
    setDone(true);
  }, []);

  return (
    <div
      className="mx-auto flex min-h-dvh w-full max-w-[760px] flex-col px-4 pb-12 pt-5 sm:px-6"
      style={vibeStyle(resolved?.payload.provider ?? "claude")}
    >
      <header className="flex items-center justify-between gap-3">
        <Wordmark />
        <span className="rounded-full border border-line bg-surface px-2.5 py-1 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-muted">
          someone sent you this
        </span>
      </header>

      <main className="mt-6 sm:mt-9">
        {resolved ? (
          <>
            <p className="eyebrow">a link, instead of a conversation</p>
            <h1 className="display mt-2 text-[clamp(1.7rem,5vw,2.4rem)] text-ink">
              Let me <span className="text-accent">{vibeFor(resolved.payload.provider).verb}</span> that for you.
            </h1>

            <div className="mt-6">
              <TypingStage
                slug={resolved.slug}
                question={resolved.payload.question}
                answer={null}
                provider={resolved.payload.provider}
                mode="demo"
                signature={resolved.payload.signature}
                providerHref={providerUrl(resolved.payload.provider, resolved.payload.question)}
                closer={closerFor(resolved.slug, resolved.payload.question)}
                shareUrl={href}
              />
            </div>
          </>
        ) : done ? (
          <div className="card p-6">
            <p className="eyebrow">nothing here</p>
            <h1 className="display mt-2 text-[1.6rem] text-ink">This link got cut off in transit.</h1>
            <p className="mt-2 max-w-[46ch] text-[0.92rem] leading-relaxed text-ink-soft">
              Half a link is not a link. Ask for it again, or make your own in four seconds.
            </p>
            <Link href="/" className="btn btn-primary focusable mt-5">
              make one
            </Link>
          </div>
        ) : (
          <div className="card p-6" aria-live="polite">
            <p className="eyebrow">reading the link</p>
            <p className="mt-2 font-mono text-[0.8rem] text-muted">decoding the question…</p>
          </div>
        )}
      </main>

      <footer className="mt-10 border-t border-line pt-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-[58ch] text-[0.7rem] leading-relaxed text-muted">{SITE.disclaimer}</p>
          <Link href="/" className="link-underline font-mono text-[0.68rem] uppercase tracking-[0.1em] text-muted">
            make your own
          </Link>
        </div>
      </footer>
    </div>
  );
}
