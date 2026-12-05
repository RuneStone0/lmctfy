import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TypingStage } from "@/components/TypingStage";
import { Wordmark } from "@/components/Wordmark";
import { closerFor, SITE } from "@/src/lib/copy";
import { providerLabel, providerUrl } from "@/src/lib/providers";
import { isSlug } from "@/src/lib/slug";
import { getDb } from "@/src/server/db";
import { publicOrigin } from "@/src/server/env";
import { getShare, publicUrl, recordView } from "@/src/server/shares";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!isSlug(slug)) return { title: "Link not found" };
  const share = getShare(getDb(), slug);
  if (!share) return { title: "Link not found" };

  const title = `“${share.question}”`;
  return {
    title,
    description: `Let me ${providerLabel(share.provider)} that for you: ${share.question}`,
    alternates: { canonical: `/t/${slug}` },
    openGraph: {
      title,
      description: SITE.description,
      url: `${publicOrigin(SITE.origin)}/t/${slug}`,
      type: "article",
    },
    twitter: { card: "summary", title, description: SITE.description },
    // A share is for the recipient, not for an index: unbounded user questions
    // must not become crawlable public content.
    robots: { index: false, follow: false },
  };
}

export default async function SharePage({ params }: Props) {
  const { slug } = await params;
  if (!isSlug(slug)) notFound();

  const db = getDb();
  const share = getShare(db, slug);
  if (!share) notFound();

  const views = recordView(db, slug);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[760px] flex-col px-4 pb-12 pt-5 sm:px-6">
      <header className="flex items-center justify-between gap-3">
        <Wordmark />
        <span className="rounded-full border border-line bg-surface px-2.5 py-1 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-muted">
          someone sent you this
        </span>
      </header>

      <main className="mt-6 sm:mt-9">
        <p className="eyebrow">a link, instead of a conversation</p>
        <h1 className="display mt-2 text-[clamp(1.7rem,5vw,2.4rem)] text-ink">
          Let me {providerLabel(share.provider)} that for you.
        </h1>

        <div className="mt-6">
          <TypingStage
            slug={share.slug}
            question={share.question}
            answer={share.answer}
            provider={share.provider}
            mode={share.mode}
            signature={share.signature}
            providerHref={providerUrl(share.provider, share.question)}
            closer={closerFor(share.slug, share.question)}
            shareUrl={publicUrl(publicOrigin(SITE.origin), share.slug)}
            views={Math.max(0, views - 1)}
          />
        </div>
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
