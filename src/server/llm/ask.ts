import type { LlmTarget } from "./targets";

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

export class LlmError extends Error {
  code: string;
  status: number | undefined;
  constructor(code: string, message: string, status?: number) {
    super(message);
    this.name = "LlmError";
    this.code = code;
    this.status = status;
  }
}

export const SYSTEM_PROMPT = [
  "Someone has been handed a link because they asked a question they could have looked up themselves.",
  "Answer their question directly, in plain language, under 120 words.",
  "No preamble, no 'great question', no offer to help further, no emoji.",
  "If the answer is genuinely ambiguous, give the most common interpretation in one line, then the answer.",
].join(" ");

export type AskOptions = {
  fetchImpl?: FetchLike;
  timeoutMs?: number;
  maxTokens?: number;
  fetchEnv?: Record<string, string | undefined>;
};

export type AskResult = { text: string; ms: number; model: string; vendor: string };

/**
 * The answer is rendered as plain text with preserved line breaks, so markdown
 * syntax would show up literally. Strip the wrappers, keep the words.
 */
function flattenMarkdown(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^[ \t]*[-*][ \t]+/gm, "• ");
}

function trimAnswer(text: string, limit = 1400): string {
  const clean = flattenMarkdown(text)
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return clean.length > limit ? `${clean.slice(0, limit - 1).trimEnd()}…` : clean;
}

async function readError(res: Response): Promise<string> {
  const body = await res.text().catch(() => "");
  return body.slice(0, 400) || res.statusText;
}

async function callAnthropic(target: LlmTarget, question: string, f: FetchLike, maxTokens: number, signal: AbortSignal): Promise<string> {
  const res = await f(`${target.baseUrl}/v1/messages`, {
    method: "POST",
    signal,
    headers: {
      "content-type": "application/json",
      "x-api-key": target.apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: target.model,
      max_tokens: maxTokens,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: question }],
    }),
  });
  if (!res.ok) throw new LlmError("upstream_error", await readError(res), res.status);
  const data = (await res.json()) as { content?: Array<{ type: string; text?: string }> };
  const text = (data.content ?? []).filter((b) => b.type === "text").map((b) => b.text ?? "").join("");
  if (!text.trim()) throw new LlmError("empty_answer", "model returned no text", 502);
  return text;
}

async function callOpenAiCompatible(target: LlmTarget, question: string, f: FetchLike, maxTokens: number, signal: AbortSignal, referer?: string): Promise<string> {
  const headers: Record<string, string> = {
    "content-type": "application/json",
    authorization: `Bearer ${target.apiKey}`,
  };
  if (referer && target.vendor === "openrouter") {
    headers["HTTP-Referer"] = referer;
    headers["X-Title"] = "LMCTFY";
  }
  const res = await f(`${target.baseUrl}/chat/completions`, {
    method: "POST",
    signal,
    headers,
    body: JSON.stringify({
      model: target.model,
      max_tokens: maxTokens,
      temperature: 0.3,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: question },
      ],
    }),
  });
  if (!res.ok) throw new LlmError("upstream_error", await readError(res), res.status);
  const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
  const text = data.choices?.[0]?.message?.content ?? "";
  if (!text.trim()) throw new LlmError("empty_answer", "model returned no text", 502);
  return text;
}

async function callGoogle(target: LlmTarget, question: string, f: FetchLike, maxTokens: number, signal: AbortSignal): Promise<string> {
  const url = `${target.baseUrl}/v1beta/models/${encodeURIComponent(target.model)}:generateContent?key=${encodeURIComponent(target.apiKey)}`;
  const res = await f(url, {
    method: "POST",
    signal,
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: "user", parts: [{ text: question }] }],
      generationConfig: { maxOutputTokens: maxTokens, temperature: 0.3 },
    }),
  });
  if (!res.ok) throw new LlmError("upstream_error", await readError(res), res.status);
  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = (data.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? "").join("");
  if (!text.trim()) throw new LlmError("empty_answer", "model returned no text", 502);
  return text;
}

/** One question in, one short answer out, whichever vendor the route picked. */
export async function ask(target: LlmTarget, question: string, opts: AskOptions = {}): Promise<AskResult> {
  const f: FetchLike = opts.fetchImpl ?? ((input, init) => fetch(input, init));
  const maxTokens = opts.maxTokens ?? 500;
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), opts.timeoutMs ?? 20_000);

  try {
    let raw: string;
    if (target.adapter === "anthropic") raw = await callAnthropic(target, question, f, maxTokens, controller.signal);
    else if (target.adapter === "google") raw = await callGoogle(target, question, f, maxTokens, controller.signal);
    else raw = await callOpenAiCompatible(target, question, f, maxTokens, controller.signal, opts.fetchEnv?.LMCTFY_ORIGIN);

    const text = trimAnswer(raw);
    if (!text) throw new LlmError("empty_answer", "model returned no text", 502);
    return { text, ms: Date.now() - started, model: target.model, vendor: target.vendor };
  } catch (err) {
    if (err instanceof LlmError) throw err;
    if (err instanceof Error && err.name === "AbortError") throw new LlmError("timeout", "model timed out", 504);
    throw new LlmError("network_error", err instanceof Error ? err.message : String(err), 502);
  } finally {
    clearTimeout(timer);
  }
}
