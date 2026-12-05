"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { Mode, ProviderId } from "@/src/lib/schemas";
import { providerLabel } from "@/src/lib/providers";
import { DEFAULT_TIMING, hashString, revealedText, typingDuration, typingSchedule, wordSchedule } from "@/src/lib/typing";
import { CopyButton } from "./CopyButton";

type Props = {
  slug: string;
  question: string;
  answer: string | null;
  provider: ProviderId;
  mode: Mode;
  signature: string | null;
  providerHref: string;
  closer: string;
  shareUrl: string;
  views?: number;
};

const HOST: Record<ProviderId, string> = {
  claude: "claude.ai",
  chatgpt: "chatgpt.com",
  gemini: "gemini.google.com",
  grok: "grok.com",
  perplexity: "perplexity.ai",
  copilot: "copilot.microsoft.com",
  google: "google.com",
};

export function TypingStage(props: Props) {
  const { slug, question, answer, provider, mode, signature, providerHref, closer, shareUrl, views } = props;

  const timeline = useMemo(() => {
    const seed = hashString(`${slug}:${question}`);
    const typeAt = typingSchedule(question, seed, DEFAULT_TIMING);
    const typeEnd = typingDuration(typeAt);
    const sentAt = typeEnd + 420;
    const thinkFor = mode === "live" && answer ? 1500 : 950;
    const answerAt = sentAt + thinkFor;
    const reveal = answer ? wordSchedule(answer, seed ^ 0x9e37, { msPerWord: 42 }) : { cuts: [], at: [] };
    const answerEnd = answerAt + (reveal.at.length ? reveal.at[reveal.at.length - 1] : 0);
    const doneAt = answerEnd + 420;
    return { seed, typeAt, typeEnd, sentAt, answerAt, answerEnd, doneAt, reveal };
  }, [slug, question, answer, mode]);

  const [elapsed, setElapsed] = useState(0);
  const [skipped, setSkipped] = useState(false);
  const [reduced, setReduced] = useState(false);
  const raf = useRef<number | null>(null);
  const started = useRef<number | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setReduced(true);
      setElapsed(timeline.doneAt);
      return;
    }
    const tick = (now: number) => {
      if (started.current === null) started.current = now;
      const t = now - started.current;
      setElapsed(t);
      if (t < timeline.doneAt) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [timeline.doneAt]);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [elapsed]);

  const typedCount = useMemo(() => {
    let n = 0;
    for (let i = 0; i < timeline.typeAt.length; i++) {
      if (timeline.typeAt[i] <= elapsed) n = i + 1;
      else break;
    }
    return n;
  }, [elapsed, timeline.typeAt]);

  const sent = elapsed >= timeline.sentAt;
  const thinking = sent && elapsed < timeline.answerAt;
  const answerShown = answer ? revealedText(answer, timeline.reveal, Math.max(0, elapsed - timeline.answerAt)) : "";
  const done = elapsed >= timeline.doneAt;
  const seconds = Math.max(0, Math.floor(elapsed / 1000));
  const progress = Math.min(1, elapsed / timeline.doneAt);

  function skip() {
    if (raf.current) cancelAnimationFrame(raf.current);
    setSkipped(true);
    setElapsed(timeline.doneAt);
  }

  return (
    <div className="rise">
      <div className="card overflow-hidden" data-testid="stage">
        {/* window chrome */}
        <div className="relative flex items-center gap-2 border-b border-line bg-surface-2/70 px-3 py-2.5">
          <span className="flex gap-1.5" aria-hidden>
            <span className="h-2 w-2 rounded-full bg-line" />
            <span className="h-2 w-2 rounded-full bg-line" />
            <span className="h-2 w-2 rounded-full bg-line" />
          </span>
          <span className="mx-auto flex items-center gap-1.5 font-mono text-[0.68rem] text-muted">
            <span className="block h-1.5 w-1.5 rounded-full bg-live" aria-hidden />
            {HOST[provider]}
          </span>
          <span className="font-mono text-[0.66rem] tabular-nums text-muted">
            0:{String(seconds).padStart(2, "0")}
          </span>
          <div
            className="progress-hair absolute bottom-0 left-0 transition-opacity"
            style={{ width: `${progress * 100}%`, opacity: progress >= 1 ? 0 : 1 }}
            aria-hidden
          />
        </div>

        {/* chat body */}
        <div ref={bodyRef} className="max-h-[56vh] min-h-[188px] overflow-y-auto px-4 py-5 sm:min-h-[240px] sm:px-6">
          {sent ? (
            <div className="flex justify-end">
              <div className="rise max-w-[86%] rounded-[14px] rounded-br-[4px] bg-accent-soft px-3.5 py-2.5 text-[0.95rem] leading-snug text-ink">
                {question}
              </div>
            </div>
          ) : (
            <div className="flex h-full min-h-[150px] flex-col items-center justify-center text-center">
              <p className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted">
                {elapsed < timeline.typeAt[0] ? "opening a new chat" : "typing on your behalf"}
              </p>
              <p className="mt-2 max-w-[34ch] text-[0.85rem] leading-relaxed text-muted">
                Watch closely. This is the part they could have done themselves.
              </p>
            </div>
          )}

          {signature && sent ? (
            <p className="mt-2 text-right font-mono text-[0.62rem] uppercase tracking-[0.12em] text-muted">
              sent by {signature}
            </p>
          ) : null}

          {thinking ? (
            <div className="mt-4 flex items-center gap-2 text-muted">
              <span className="dots" aria-hidden>
                <span />
                <span />
                <span />
              </span>
              <span className="font-mono text-[0.65rem] uppercase tracking-[0.12em]">
                {mode === "live" && answer ? "thinking" : "thinking (theatrically)"}
              </span>
            </div>
          ) : null}

          {sent && !thinking && answer ? (
            <div className="mt-4 max-w-[62ch]">
              <div className="mb-2 flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-[5px] bg-ink font-mono text-[0.55rem] text-bg" aria-hidden>
                  {providerLabel(provider).slice(0, 1)}
                </span>
                <span className="text-[0.72rem] font-medium text-ink-soft">{providerLabel(provider)}</span>
              </div>
              <p className="whitespace-pre-wrap text-[0.98rem] leading-relaxed text-ink" data-testid="answer">
                {answerShown}
                {!done ? <span className="caret" aria-hidden /> : null}
              </p>
            </div>
          ) : null}

          {sent && !thinking && !answer ? (
            <div className="mt-4 max-w-[58ch] rounded-[12px] border border-dashed border-line px-3.5 py-3">
              <p className="text-[0.9rem] leading-relaxed text-ink-soft">
                I could answer this. I have read the entire internet and I am right here. But no: this link is the
                performance, and {providerLabel(provider)} is one click away.
              </p>
            </div>
          ) : null}
        </div>

        {/* composer */}
        <div className="border-t border-line bg-surface px-3 py-3 sm:px-4">
          <div className="flex items-end gap-2 rounded-[12px] border border-line bg-surface-2 px-3 py-2.5">
            <p className="min-h-[24px] flex-1 text-[0.95rem] leading-snug text-ink" aria-live="polite">
              {sent ? (
                <span className="text-muted">Message sent. Nothing to add.</span>
              ) : (
                <>
                  {question.slice(0, typedCount)}
                  {!done ? <span className="caret" aria-hidden /> : null}
                </>
              )}
            </p>
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] ${
                sent ? "bg-surface text-muted" : "bg-accent text-accent-ink"
              } ${sent && elapsed - timeline.sentAt < 380 ? "send-press" : ""}`}
              aria-hidden
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <path d="M8 12V3.5M4.5 7 8 3.5 11.5 7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-0.5">
        <p className="font-mono text-[0.62rem] uppercase tracking-[0.1em] text-muted">
          {mode === "live" && answer ? "answer generated once, cached in this link" : "no model was called in the making of this"}
        </p>
        {!done && !reduced && !skipped ? (
          <button type="button" onClick={skip} className="font-mono text-[0.62rem] uppercase tracking-[0.1em] text-muted underline">
            skip the theatre
          </button>
        ) : null}
      </div>

      {done ? (
        <div className="rise mt-6 rounded-[14px] border border-line bg-surface p-5">
          <p className="display text-[1.35rem] leading-tight text-ink">{closer}</p>
          <p className="mt-2 text-[0.85rem] text-muted">
            {seconds} seconds. {question.length} characters.
            {typeof views === "number"
              ? ` ${views + 1} ${views === 0 ? "person has" : "people have"} opened this link.`
              : " No server counted this view."}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={providerHref} target="_blank" rel="noreferrer" className="btn btn-accent focusable" data-testid="open-provider">
              Ask {providerLabel(provider)} yourself
            </a>
            <CopyButton value={shareUrl} label="Copy this link" className="btn btn-quiet focusable" />
            <Link href="/" className="btn btn-quiet focusable">
              Make your own
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
