import type { Metadata } from "next";
import Link from "next/link";
import { TypingStage } from "@/components/TypingStage";
import { Wordmark } from "@/components/Wordmark";
import { SITE } from "@/src/lib/copy";
import { providerUrl } from "@/src/lib/providers";

export const metadata: Metadata = {
  title: "A sample link",
  description: "What a LMCTFY link looks like before you send it.",
  alternates: { canonical: "/demo" },
  robots: { index: false, follow: true },
};

const QUESTION = "how do i center a div";
const ANSWER =
  "Use flexbox on the parent: display: flex; align-items: center; justify-content: center; min-height: 100vh; on the container, and the child centers both ways.\n\nGrid does the same in two lines: display: grid; place-items: center. Margin auto also works if the child has a fixed width.";

export default function DemoPage() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[760px] flex-col px-4 pb-12 pt-5 sm:px-6">
      <header className="flex items-center justify-between gap-3">
        <Wordmark />
        <span className="rounded-full border border-line bg-surface px-2.5 py-1 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-muted">
          sample link
        </span>
      </header>

      <main className="mt-6 sm:mt-9">
        <p className="eyebrow">this is what they will see</p>
        <h1 className="display mt-2 text-[clamp(1.7rem,5vw,2.4rem)] text-ink">Let me Claude that for you.</h1>

        <div className="mt-6">
          <TypingStage
            slug="demo"
            question={QUESTION}
            answer={ANSWER}
            provider="claude"
            mode="live"
            signature={null}
            providerHref={providerUrl("claude", QUESTION)}
            closer="I typed 20 characters so you would not have to. The input box was right there."
            shareUrl={SITE.origin}
            views={0}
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
