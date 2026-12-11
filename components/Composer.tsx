"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { Provider } from "@/src/lib/providers";
import { providerLabel, providerUrl } from "@/src/lib/providers";
import { vibeFor } from "@/src/lib/vibes";
import type { ProviderId } from "@/src/lib/schemas";
import { COPY } from "@/src/lib/copy";
import { shareUrlFor } from "@/src/lib/payload";
import { shareOrigin } from "@/src/lib/site";
import { CopyButton } from "./CopyButton";

const SUGGESTIONS = [
  "how do i center a div",
  "how do i exit vim",
  "is a hot dog a sandwich",
  "why is my docker container exiting immediately",
  "what is the difference between llm and agent",
];

type Props = {
  providers: Provider[];
  provider: ProviderId;
  onProviderChange: (id: ProviderId) => void;
  seed?: { text: string; n: number };
};

type Result = {
  url: string;
  question: string;
  provider: ProviderId;
  providerUrl: string;
};

export function Composer({ providers, provider, onProviderChange, seed }: Props) {
  const [question, setQuestion] = useState("");
  const [signature, setSignature] = useState("");
  const [signatureOn, setSignatureOn] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!seed) return;
    setResult(null);
    setQuestion(seed.text);
    inputRef.current?.focus();
  }, [seed]);

  const trimmed = question.trim();
  const canSubmit = trimmed.length >= 3;

  const estimate = useMemo(() => {
    const seconds = Math.max(1, Math.round((trimmed.length * 50 + 900) / 1000));
    return seconds;
  }, [trimmed.length]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;

    const signed = signatureOn && signature.trim() ? signature.trim() : null;
    const origin = typeof window === "undefined" ? "" : shareOrigin(window.location.origin);
    const url = shareUrlFor(origin, { question: trimmed, provider, signature: signed });

    setResult({ url, question: trimmed, provider, providerUrl: providerUrl(provider, trimmed) });
  }

  function reset() {
    setResult(null);
    setQuestion("");
    inputRef.current?.focus();
  }

  if (result) {
    return (
      <div className="card rise p-5 sm:p-6" data-testid="share-result">
        <div className="flex items-center justify-between gap-3">
          <span className="eyebrow">your link</span>
          <span className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-muted">performance only</span>
        </div>

        <p className="mt-3 text-[1.05rem] leading-snug text-ink">&ldquo;{result.question}&rdquo;</p>

        <div className="mt-4 flex items-stretch gap-2">
          <input
            readOnly
            value={result.url}
            onFocus={(e) => e.currentTarget.select()}
            className="field min-w-0 flex-1 font-mono text-[0.8rem]"
            aria-label="Share link"
            data-testid="share-url"
          />
          <CopyButton value={result.url} />
        </div>

        <p className="mt-3 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-muted">
          the question lives inside the link, so it never expires
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          <a
            href={result.url}
            className="btn btn-primary focusable"
            data-testid="open-preview"
          >
            {COPY.open}
            <Arrow />
          </a>
          <a href={result.providerUrl} target="_blank" rel="noreferrer" className="btn btn-quiet focusable">
            {COPY.nowYou}
          </a>
          <button type="button" onClick={reset} className="btn btn-quiet focusable">
            {COPY.again}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card p-4 sm:p-6" data-testid="composer">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor="question" className="eyebrow">
          {COPY.composeLabel}
        </label>
        <span className="font-mono text-[0.65rem] text-muted">{trimmed.length}/400</span>
      </div>

      <textarea
        id="question"
        ref={inputRef}
        value={question}
        onChange={(e) => setQuestion(e.target.value.slice(0, 400))}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit(e);
        }}
        rows={2}
        maxLength={400}
        placeholder={COPY.composePlaceholder}
        className="field mt-2 resize-none text-[1.05rem]"
        data-testid="question-input"
        autoComplete="off"
        spellCheck={false}
      />

      <div className="mt-2 flex flex-wrap gap-1.5">
        {SUGGESTIONS.slice(0, 3).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setQuestion(s)}
            className="rounded-full border border-line px-2.5 py-1 text-[0.72rem] text-muted transition-colors hover:border-muted hover:text-ink"
          >
            {s}
          </button>
        ))}
      </div>

      <fieldset className="mt-5">
        <legend className="eyebrow mb-2">type it into</legend>
        <div className="flex flex-wrap gap-1.5">
          {(showAll ? providers : providers.slice(0, 4)).map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={provider === p.id}
              onClick={() => onProviderChange(p.id as ProviderId)}
              className="chip focusable"
              data-testid={`provider-${p.id}`}
            >
              <span className="chip-mark" aria-hidden>
                {p.short}
              </span>
              {p.label}
            </button>
          ))}
          {!showAll && providers.length > 4 ? (
            <button
              type="button"
              onClick={() => setShowAll(true)}
              className="rounded-full border border-dashed border-line px-2.5 py-1 text-[0.72rem] text-muted transition-colors hover:border-muted hover:text-ink"
              data-testid="provider-more"
            >
              +{providers.length - 4} more
            </button>
          ) : null}
        </div>
        <p className="mt-2 text-[0.72rem] leading-relaxed text-muted" data-testid="provider-quip">
          {vibeFor(provider).quip}
        </p>
      </fieldset>

      <div className="mt-4">
        {signatureOn ? (
          <div className="flex items-center gap-2">
            <label htmlFor="signature" className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-muted">
              from
            </label>
            <input
              id="signature"
              value={signature}
              onChange={(e) => setSignature(e.target.value.slice(0, 32))}
              placeholder="your name"
              className="field h-[38px] max-w-[200px] py-0 text-[0.85rem]"
              maxLength={32}
            />
            <button type="button" className="text-[0.72rem] text-muted underline" onClick={() => setSignatureOn(false)}>
              remove
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="text-[0.75rem] text-muted underline decoration-line underline-offset-2 hover:text-ink"
            onClick={() => setSignatureOn(true)}
          >
            sign the link so they know who sent it
          </button>
        )}
      </div>

      <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-mono text-[0.65rem] uppercase leading-relaxed tracking-[0.1em] text-muted">
          {trimmed.length >= 3 ? `${estimate}s of theatre` : "min 3 characters"}
        </p>
        <button type="submit" disabled={!canSubmit} className="btn btn-accent focusable sm:min-w-[190px]" data-testid="create">
          Make the {providerLabel(provider)} link
          <Arrow />
        </button>
      </div>
    </form>
  );
}

function Arrow() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M3 8h9.5M9 4.5 12.5 8 9 11.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
