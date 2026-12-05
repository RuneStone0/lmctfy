import type { ProviderId } from "../../lib/schemas";

export type AdapterId = "anthropic" | "openai-compatible" | "google";

export type LlmTarget = {
  adapter: AdapterId;
  /** which vendor we are calling, for the share's "answered by" badge */
  vendor: "anthropic" | "openai" | "google" | "xai" | "deepseek" | "openrouter";
  model: string;
  apiKey: string;
  baseUrl: string;
  label: string;
};

type Candidate = {
  vendor: LlmTarget["vendor"];
  adapter: AdapterId;
  model: string;
  keyEnv: string;
  baseUrl: string;
  label: string;
};

/**
 * Routing table. The person sharing picks "Claude", so Claude answers; if there
 * is no Anthropic key, the same model is reached through OpenRouter, and DeepSeek
 * is the last resort so live mode never silently degrades to demo.
 */
const ROUTES: Record<ProviderId, Candidate[]> = {
  claude: [
    { vendor: "anthropic", adapter: "anthropic", model: "claude-sonnet-4-5", keyEnv: "ANTHROPIC_API_KEY", baseUrl: "https://api.anthropic.com", label: "Claude" },
    { vendor: "openrouter", adapter: "openai-compatible", model: "anthropic/claude-sonnet-4.5", keyEnv: "OPENROUTER_API_KEY", baseUrl: "https://openrouter.ai/api/v1", label: "Claude" },
  ],
  chatgpt: [
    { vendor: "openai", adapter: "openai-compatible", model: "gpt-4.1-mini", keyEnv: "OPENAI_API_KEY", baseUrl: "https://api.openai.com/v1", label: "ChatGPT" },
    { vendor: "openrouter", adapter: "openai-compatible", model: "openai/gpt-4.1-mini", keyEnv: "OPENROUTER_API_KEY", baseUrl: "https://openrouter.ai/api/v1", label: "ChatGPT" },
  ],
  gemini: [
    { vendor: "google", adapter: "google", model: "gemini-2.5-flash", keyEnv: "GOOGLE_API_KEY", baseUrl: "https://generativelanguage.googleapis.com", label: "Gemini" },
    { vendor: "openrouter", adapter: "openai-compatible", model: "google/gemini-2.5-flash", keyEnv: "OPENROUTER_API_KEY", baseUrl: "https://openrouter.ai/api/v1", label: "Gemini" },
  ],
  grok: [
    { vendor: "xai", adapter: "openai-compatible", model: "grok-4-fast-non-reasoning", keyEnv: "XAI_API_KEY", baseUrl: "https://api.x.ai/v1", label: "Grok" },
    { vendor: "openrouter", adapter: "openai-compatible", model: "x-ai/grok-4-fast", keyEnv: "OPENROUTER_API_KEY", baseUrl: "https://openrouter.ai/api/v1", label: "Grok" },
  ],
  perplexity: [
    { vendor: "openrouter", adapter: "openai-compatible", model: "perplexity/sonar", keyEnv: "OPENROUTER_API_KEY", baseUrl: "https://openrouter.ai/api/v1", label: "Perplexity" },
  ],
  copilot: [
    { vendor: "openai", adapter: "openai-compatible", model: "gpt-4.1-mini", keyEnv: "OPENAI_API_KEY", baseUrl: "https://api.openai.com/v1", label: "Copilot" },
    { vendor: "openrouter", adapter: "openai-compatible", model: "openai/gpt-4.1-mini", keyEnv: "OPENROUTER_API_KEY", baseUrl: "https://openrouter.ai/api/v1", label: "Copilot" },
  ],
  google: [
    { vendor: "google", adapter: "google", model: "gemini-2.5-flash", keyEnv: "GOOGLE_API_KEY", baseUrl: "https://generativelanguage.googleapis.com", label: "Google" },
    { vendor: "openrouter", adapter: "openai-compatible", model: "google/gemini-2.5-flash", keyEnv: "OPENROUTER_API_KEY", baseUrl: "https://openrouter.ai/api/v1", label: "Google" },
  ],
};

const LAST_RESORT: Candidate = {
  vendor: "deepseek",
  adapter: "openai-compatible",
  model: "deepseek-chat",
  keyEnv: "DEEPSEEK_API_KEY",
  baseUrl: "https://api.deepseek.com/v1",
  label: "DeepSeek",
};

export type EnvLike = Record<string, string | undefined>;

export function resolveTarget(
  provider: ProviderId,
  readEnv: EnvLike = process.env,
  modelOverride?: string,
): LlmTarget | null {
  const candidates = [...(ROUTES[provider] ?? []), LAST_RESORT];
  for (const c of candidates) {
    const apiKey = readEnv[c.keyEnv];
    if (!apiKey) continue;
    return {
      adapter: c.adapter,
      vendor: c.vendor,
      model: modelOverride && c === ROUTES[provider]?.[0] ? modelOverride : c.model,
      apiKey,
      baseUrl: c.baseUrl,
      label: c.label,
    };
  }
  return null;
}

/** What the UI can promise without spending anything. */
export function liveAvailability(readEnv: EnvLike = process.env): { available: boolean; vendors: string[] } {
  const vendors = new Set<string>();
  for (const provider of Object.keys(ROUTES) as ProviderId[]) {
    const t = resolveTarget(provider, readEnv);
    if (t) vendors.add(t.vendor);
  }
  return { available: vendors.size > 0, vendors: [...vendors] };
}

export function answeredByLabel(target: LlmTarget): string {
  return `${target.label} via ${target.vendor} (${target.model})`;
}
