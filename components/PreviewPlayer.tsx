"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ProviderId } from "@/src/lib/schemas";
import { DUMB_QUESTIONS } from "@/src/lib/copy";
import { vibeFor } from "@/src/lib/vibes";

type Phase = "typing" | "sent" | "answer" | "hold";

const HOST: Record<string, string> = {
  claude: "claude.ai",
  chatgpt: "chatgpt.com",
  gemini: "gemini.google.com",
  grok: "grok.com",
  perplexity: "perplexity.ai",
  copilot: "copilot.microsoft.com",
  google: "google.com",
};

const ANSWERS: Record<string, string> = {
  claude: "Yes. It counts. Here is a table of reasons, and one caveat nobody asked for.",
  chatgpt: "Short answer: yes. Longer answer: yes, also, and here it is three more ways.",
  gemini: "Sources disagree, and one of them is me. It depends what you mean by hot dog.",
  grok: "Bold of you to ask a machine. Yes, and your fridge is a sandwich too now.",
};

const DEFAULT_ANSWER = "Yes, probably. Here is why, and here is the part where I hedge.";

const CYCLE = [
  "how do i center a div",
  "is a hot dog a sandwich",
  "how do i exit vim",
  "why is my docker container exiting immediately",
];

export function PreviewPlayer({ provider }: { provider: ProviderId }) {
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState<Phase>("typing");
  const [typed, setTyped] = useState(0);
  const [reduced, setReduced] = useState(false);
  const timers = useRef<number[]>([]);

  const question = useMemo(() => CYCLE[step % CYCLE.length] ?? DUMB_QUESTIONS[0], [step]);
  const answer = ANSWERS[provider] ?? DEFAULT_ANSWER;
  const host = HOST[provider] ?? "claude.ai";
  const vibe = vibeFor(provider);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setReduced(true);
      setPhase("hold");
      setTyped(question.length);
    }
  }, [question.length]);

  useEffect(() => {
    if (reduced) return;
    const clear = () => {
      timers.current.forEach(window.clearTimeout);
      timers.current = [];
    };
    clear();

    // reset each cycle
    setPhase("typing");
    setTyped(0);

    const q = question;
    const typeMs = Math.max(900, q.length * 34);
    let t = 0;
    for (let i = 1; i <= q.length; i += 1) {
      t += Math.max(18, (typeMs / q.length) * (0.6 + ((i * 7919) % 100) / 140));
      const at = t;
      timers.current.push(window.setTimeout(() => setTyped(i), at));
    }
    t += 520;
    timers.current.push(window.setTimeout(() => setPhase("sent"), t));
    t += 1150;
    timers.current.push(window.setTimeout(() => setPhase("answer"), t));
    t += 1500;
    timers.current.push(window.setTimeout(() => setPhase("hold"), t));
    t += 3400;
    timers.current.push(window.setTimeout(() => setStep((s) => s + 1), t));

    return clear;
  }, [question, reduced, step]);

  const showAnswer = phase === "answer" || phase === "hold";
  const showSent = phase !== "typing";

  return (
    <div
      className="card overflow-hidden p-0"
      style={{ ["--accent" as string]: vibe.accent, ["--accent-ink" as string]: vibe.accentInk }}
      data-testid="preview"
      data-host={host}
    >
      <div className="flex items-center gap-2 border-b border-line px-3 py-2">
        <span className="flex gap-1" aria-hidden>
          <i className="block h-[6px] w-[6px] rounded-full bg-line" />
          <i className="block h-[6px] w-[6px] rounded-full bg-line" />
          <i className="block h-[6px] w-[6px] rounded-full bg-line" />
        </span>
        <span className="mx-auto font-mono text-[0.6rem] uppercase tracking-[0.14em] text-muted">{host}</span>
        <span className="font-mono text-[0.55rem] uppercase tracking-[0.12em] text-muted">fake</span>
      </div>

      <div className="space-y-3 px-3 py-3">
        <div className="surface rounded-xl border border-line px-3 py-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-mono text-[0.55rem] uppercase tracking-[0.14em] text-muted">your friend typed</span>
            <span className="font-mono text-[0.55rem] text-muted">{typed}/{question.length}</span>
          </div>
          <p className="mt-1 min-h-[1.4rem] text-[0.82rem] text-ink-soft">
            {question.slice(0, typed)}
            {phase === "typing" ? <span className="caret" aria-hidden /> : null}
          </p>
        </div>

        <div
          className={`transition-all duration-300 ${showSent ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"}`}
          aria-hidden={!showSent}
        >
          <p className="eyebrow text-accent">sent to {vibe.verb}</p>
          <div className="mt-1.5 rounded-xl bg-[var(--accent-soft)] px-3 py-2.5 text-[0.82rem] leading-relaxed text-ink">
            {question}
          </div>
        </div>

        <div
          className={`transition-opacity duration-500 ${showAnswer ? "opacity-100" : "opacity-0"}`}
          aria-hidden={!showAnswer}
        >
          <p className="eyebrow">the answer</p>
          <p className="mt-1.5 min-h-[2.6rem] text-[0.82rem] leading-relaxed text-ink-soft">{answer}</p>
        </div>
      </div>

      <div className="border-t border-line px-3 py-2">
        <p className="flex items-baseline gap-2 text-[0.66rem] leading-relaxed text-muted">
          <span className="mt-[3px] block h-[9px] w-[2px] shrink-0 rounded-full bg-accent/60" aria-hidden />
          and then the bit that actually matters: they could have done this themselves.
        </p>
      </div>
    </div>
  );
}
