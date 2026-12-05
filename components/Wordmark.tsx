import Link from "next/link";
import { SITE } from "@/src/lib/copy";

export function Wordmark({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="focusable group inline-flex items-center gap-2.5" aria-label={`${SITE.name} home`}>
      <span
        aria-hidden
        className="block h-[1.1rem] w-[3px] rounded-full bg-accent transition-transform duration-300 group-hover:scale-y-75"
      />
      <span className="font-mono text-[0.9rem] font-semibold uppercase tracking-[0.22em] text-ink">lmctfy</span>
      <span className="hidden text-[0.75rem] text-muted sm:inline">.{SITE.domain.split(".")[1]}</span>
    </Link>
  );
}
