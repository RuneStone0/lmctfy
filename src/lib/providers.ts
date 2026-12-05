import { z } from "zod";
import type { ProviderId } from "./schemas";

export const ProviderSchema = z.object({
  id: z.string(),
  label: z.string(),
  short: z.string(),
  prefill: z.boolean(),
  composerUrl: z.string(),
  note: z.string(),
});
export type Provider = z.infer<typeof ProviderSchema>;

type Def = {
  id: ProviderId;
  label: string;
  short: string;
  hint: string;
  build: (q: string) => string;
  prefill: boolean;
};

const enc = encodeURIComponent;

const DEFS: Def[] = [
  {
    id: "claude",
    label: "Claude",
    short: "Cl",
    hint: "Anthropic",
    prefill: true,
    build: (q) => `https://claude.ai/new?q=${enc(q)}`,
  },
  {
    id: "chatgpt",
    label: "ChatGPT",
    short: "GPT",
    hint: "OpenAI",
    prefill: true,
    build: (q) => `https://chatgpt.com/?q=${enc(q)}`,
  },
  {
    id: "gemini",
    label: "Gemini",
    short: "Gm",
    hint: "Google",
    prefill: false,
    build: (q) => `https://gemini.google.com/app?q=${enc(q)}`,
  },
  {
    id: "grok",
    label: "Grok",
    short: "Gk",
    hint: "xAI",
    prefill: true,
    build: (q) => `https://grok.com/?q=${enc(q)}`,
  },
  {
    id: "perplexity",
    label: "Perplexity",
    short: "Pp",
    hint: "answers with sources",
    prefill: true,
    build: (q) => `https://www.perplexity.ai/search?q=${enc(q)}`,
  },
  {
    id: "copilot",
    label: "Copilot",
    short: "Co",
    hint: "Microsoft",
    prefill: true,
    build: (q) => `https://copilot.microsoft.com/?q=${enc(q)}`,
  },
  {
    id: "google",
    label: "Google",
    short: "G",
    hint: "the 2008 classic",
    prefill: true,
    build: (q) => `https://www.google.com/search?q=${enc(q)}`,
  },
];

export function providerDef(id: ProviderId): Def {
  const found = DEFS.find((d) => d.id === id);
  if (!found) throw new Error(`unknown provider: ${id}`);
  return found;
}

export function providerUrl(id: ProviderId, question: string): string {
  return providerDef(id).build(question);
}

export function providerList(): Provider[] {
  return DEFS.map((d) => ({
    id: d.id,
    label: d.label,
    short: d.short,
    prefill: d.prefill,
    composerUrl: d.build(""),
    note: d.hint,
  }));
}

export function providerLabel(id: ProviderId): string {
  return providerDef(id).label;
}
