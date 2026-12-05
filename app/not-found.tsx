import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[640px] flex-col px-5 pt-6">
      <Wordmark />
      <main className="flex flex-1 flex-col justify-center pb-24">
        <p className="eyebrow">404</p>
        <h1 className="display mt-3 text-[clamp(2rem,6vw,3rem)] text-ink">This link never existed, or it stopped.</h1>
        <p className="mt-4 max-w-[44ch] text-[0.95rem] leading-relaxed text-ink-soft">
          Links are short on purpose. If someone sent you this, ask them for it again, then ask them why they are
          still doing this by hand.
        </p>
        <div className="mt-7 flex flex-wrap gap-2">
          <Link href="/" className="btn btn-primary focusable">
            Make your own
          </Link>
          <Link href="/demo" className="btn btn-quiet focusable">
            See a sample
          </Link>
        </div>
      </main>
    </div>
  );
}
