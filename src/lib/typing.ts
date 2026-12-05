/**
 * Deterministic typing schedule. Pure so it can be unit tested and so the same
 * link types the same way on every replay (no random flicker between reloads).
 */

export type Timing = {
  /** ms per character, lower bound */
  min: number;
  /** ms per character, upper bound */
  max: number;
  /** extra pause after these characters, ms */
  punctuationPause: number;
  /** pause before the first character, ms */
  leadIn: number;
};

export const DEFAULT_TIMING: Timing = {
  min: 26,
  max: 74,
  punctuationPause: 130,
  leadIn: 420,
};

/** mulberry32: tiny seeded PRNG, stable across browsers */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const PAUSE_AFTER = new Set([",", ".", "?", "!", ";", ":", "\n"]);

/**
 * Returns cumulative timestamps (ms from start) at which each character has been
 * typed. schedule[i] is when text.slice(0, i + 1) should be visible.
 */
export function typingSchedule(text: string, seed: number, timing: Timing = DEFAULT_TIMING): number[] {
  const rand = seededRandom(seed);
  const out: number[] = [];
  let t = timing.leadIn;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const span = timing.max - timing.min;
    const jitter = timing.min + rand() * span;
    t += ch === " " ? jitter * 0.7 : jitter;
    if (PAUSE_AFTER.has(ch)) t += timing.punctuationPause;
    out.push(Math.round(t));
  }
  return out;
}

/** How many characters are visible `elapsed` ms into the schedule. */
export function charsAt(schedule: number[], elapsed: number): number {
  let lo = 0;
  let hi = schedule.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (schedule[mid] <= elapsed) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** Total time to type a string. */
export function typingDuration(schedule: number[]): number {
  return schedule.length === 0 ? 0 : schedule[schedule.length - 1];
}

export type Reveal = {
  /** index into text at which each chunk ends */
  cuts: number[];
  /** ms from reveal start at which that chunk is visible */
  at: number[];
};

/**
 * Word-by-word reveal for long prose. Answers are short essays, not chat
 * snippets, so typing them character by character would take half a minute.
 */
export function wordSchedule(
  text: string,
  seed: number,
  opts: { msPerWord?: number; jitter?: number; leadIn?: number } = {},
): Reveal {
  const msPerWord = opts.msPerWord ?? 46;
  const jitter = opts.jitter ?? 0.55;
  const rand = seededRandom(seed);
  const cuts: number[] = [];
  const at: number[] = [];
  let t = opts.leadIn ?? 0;
  const re = /\S+\s*/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    const end = m.index + m[0].length;
    t += msPerWord * (1 - jitter / 2 + rand() * jitter);
    if (/[.!?]\s$/.test(m[0])) t += msPerWord * 0.8;
    cuts.push(end);
    at.push(Math.round(t));
  }
  return { cuts, at };
}

/** Slice of text visible `elapsed` ms into a word reveal. */
export function revealedText(text: string, reveal: Reveal, elapsed: number): string {
  let count = 0;
  for (let i = 0; i < reveal.at.length; i++) {
    if (reveal.at[i] <= elapsed) count = reveal.cuts[i];
    else break;
  }
  return text.slice(0, count);
}

