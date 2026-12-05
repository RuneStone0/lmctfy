import type { ProviderId } from "./schemas";

/**
 * Each model gets its own accent, so picking Grok visibly turns the page from
 * warm paper to something a little meaner. Values are the same three tokens the
 * theme already exposes, scoped onto a wrapper element.
 */
export type Vibe = {
  accent: string;
  accentInk: string;
  accentSoft: string;
  /** Verb for the headline slot: "Let me ___ that for you." */
  verb: string;
  /** One line of attitude under the model chips. */
  quip: string;
  /** What the recipient sees the answer attributed to. */
  author: string;
};

export const VIBES: Record<ProviderId, Vibe> = {
  claude: {
    accent: "#b04a26",
    accentInk: "#fff8f4",
    accentSoft: "#f7e5da",
    verb: "Claude",
    quip: "The careful one. It will add a caveat, then a table.",
    author: "Claude",
  },
  chatgpt: {
    accent: "#0f7a52",
    accentInk: "#f4fdf9",
    accentSoft: "#dff1e8",
    verb: "ChatGPT",
    quip: "The one your friend already has open in another tab.",
    author: "ChatGPT",
  },
  gemini: {
    accent: "#3b62d9",
    accentInk: "#f6f8ff",
    accentSoft: "#e4eafb",
    verb: "Gemini",
    quip: "Answers by searching Google, which they could also have done.",
    author: "Gemini",
  },
  grok: {
    accent: "#1c1c22",
    accentInk: "#faf7f2",
    accentSoft: "#e9e7e4",
    verb: "Grok",
    quip: "For the friend whose question deserves a little attitude.",
    author: "Grok",
  },
  perplexity: {
    accent: "#1f6f8b",
    accentInk: "#f2fbff",
    accentSoft: "#e0f0f6",
    verb: "Perplexity",
    quip: "Comes with sources, so they cannot argue with the answer.",
    author: "Perplexity",
  },
  copilot: {
    accent: "#6b3fd4",
    accentInk: "#f8f5ff",
    accentSoft: "#ece6fc",
    verb: "Copilot",
    quip: "It is in Windows. It is in Excel. It may already be in the room.",
    author: "Copilot",
  },
  google: {
    accent: "#1a73e8",
    accentInk: "#f4f9ff",
    accentSoft: "#e3eefd",
    verb: "Google",
    quip: "The 2008 classic. Ten blue links and a smug feeling.",
    author: "Google",
  },
};

export function vibeFor(id: ProviderId): Vibe {
  return VIBES[id] ?? VIBES.claude;
}

/** Inline style block that rescopes the accent tokens for a subtree. */
export function vibeStyle(id: ProviderId): React.CSSProperties {
  const v = vibeFor(id);
  return {
    ["--accent" as string]: v.accent,
    ["--accent-ink" as string]: v.accentInk,
    ["--accent-soft" as string]: v.accentSoft,
  } as React.CSSProperties;
}
