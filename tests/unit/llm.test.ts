import { describe, expect, it, vi } from "vitest";
import { answeredByLabel, liveAvailability, resolveTarget } from "@/src/server/llm/targets";
import { LlmError, SYSTEM_PROMPT, ask } from "@/src/server/llm/ask";

const OR = { OPENROUTER_API_KEY: "or-key" };
const ALL = {
  ANTHROPIC_API_KEY: "an-key",
  OPENAI_API_KEY: "oa-key",
  GOOGLE_API_KEY: "g-key",
  XAI_API_KEY: "x-key",
  DEEPSEEK_API_KEY: "ds-key",
  OPENROUTER_API_KEY: "or-key",
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
}

describe("routing", () => {
  it("prefers the vendor's own key", () => {
    expect(resolveTarget("claude", ALL)?.vendor).toBe("anthropic");
    expect(resolveTarget("chatgpt", ALL)?.vendor).toBe("openai");
    expect(resolveTarget("gemini", ALL)?.vendor).toBe("google");
    expect(resolveTarget("grok", ALL)?.vendor).toBe("xai");
  });

  it("falls through to openrouter when the vendor key is missing", () => {
    const t = resolveTarget("claude", OR);
    expect(t?.vendor).toBe("openrouter");
    expect(t?.model).toBe("anthropic/claude-sonnet-4.5");
    expect(t?.adapter).toBe("openai-compatible");
  });

  it("falls through to deepseek as the last resort", () => {
    const t = resolveTarget("chatgpt", { DEEPSEEK_API_KEY: "ds" });
    expect(t?.vendor).toBe("deepseek");
    expect(t?.label).toBe("DeepSeek");
  });

  it("returns null when no key exists at all", () => {
    expect(resolveTarget("claude", {})).toBeNull();
  });

  it("lets an override replace the first choice only", () => {
    const t = resolveTarget("claude", ALL, "claude-opus-4-5");
    expect(t?.model).toBe("claude-opus-4-5");
    const fallback = resolveTarget("claude", OR, "claude-opus-4-5");
    expect(fallback?.model).toBe("anthropic/claude-sonnet-4.5");
  });

  it("reports availability and the vendors it can reach", () => {
    expect(liveAvailability({})).toEqual({ available: false, vendors: [] });
    const live = liveAvailability(OR);
    expect(live.available).toBe(true);
    expect(live.vendors).toEqual(["openrouter"]);
  });

  it("labels an answer source for the share row", () => {
    const t = resolveTarget("claude", ALL)!;
    expect(answeredByLabel(t)).toBe("Claude via anthropic (claude-sonnet-4-5)");
  });
});

describe("ask", () => {
  const target = resolveTarget("claude", ALL)!;

  it("reads an anthropic response", async () => {
    const calls: Array<[string, RequestInit]> = [];
    const fetchImpl = vi.fn(async (url: string, init?: RequestInit) => {
      calls.push([url, init as RequestInit]);
      return jsonResponse({ content: [{ type: "text", text: "  Use flexbox.  " }] });
    });
    const res = await ask(target, "how do i center a div", { fetchImpl });
    expect(res.text).toBe("Use flexbox.");
    expect(fetchImpl).toHaveBeenCalledOnce();
    const [url, init] = calls[0]!;
    expect(url).toBe("https://api.anthropic.com/v1/messages");
    expect((init.headers as Record<string, string>)["anthropic-version"]).toBe("2023-06-01");
    expect(init.body).toContain(SYSTEM_PROMPT.slice(0, 20));
  });

  it("reads an openai-compatible response", async () => {
    const orTarget = resolveTarget("claude", OR)!;
    const calls: Array<[string, RequestInit]> = [];
    const fetchImpl = vi.fn(async (url: string, init?: RequestInit) => {
      calls.push([url, init as RequestInit]);
      return jsonResponse({ choices: [{ message: { content: "One sentence." } }] });
    });
    const res = await ask(orTarget, "q", { fetchImpl, fetchEnv: { LMCTFY_ORIGIN: "https://lmctfy.com" } });
    expect(res.text).toBe("One sentence.");
    expect(res.vendor).toBe("openrouter");
    const [, init] = calls[0]!;
    expect((init.headers as Record<string, string>)["HTTP-Referer"]).toBe("https://lmctfy.com");
  });

  it("reads a google response", async () => {
    const gTarget = resolveTarget("gemini", ALL)!;
    const calls: string[] = [];
    const fetchImpl = vi.fn(async (url: string) => {
      calls.push(url);
      return jsonResponse({ candidates: [{ content: { parts: [{ text: "Grid. " }, { text: "Done." }] } }] });
    });
    const res = await ask(gTarget, "q", { fetchImpl });
    expect(res.text).toBe("Grid. Done.");
    expect(calls[0]).toContain("gemini-2.5-flash:generateContent?key=g-key");
  });

  it("normalises newlines and truncates a runaway answer", async () => {
    const long = `${"a".repeat(1000)}\r\n\r\n\r\n${"b".repeat(900)}`;
    const fetchImpl = async () => jsonResponse({ content: [{ type: "text", text: long }] });
    const res = await ask(target, "q", { fetchImpl });
    expect(res.text.includes("\r")).toBe(false);
    expect(res.text.includes("\n\n\n")).toBe(false);
    expect(res.text.length).toBeLessThanOrEqual(1400);
    expect(res.text.endsWith("…")).toBe(true);
  });

  it("flattens markdown the plain-text stage cannot render", async () => {
    const fetchImpl = async () =>
      jsonResponse({
        content: [{ type: "text", text: "**Cause:** no long-running process.\n\n- Check the entrypoint\n* Read the logs\nUse `docker run -it`." }],
      });
    const res = await ask(target, "q", { fetchImpl });
    expect(res.text).toBe("Cause: no long-running process.\n\n• Check the entrypoint\n• Read the logs\nUse docker run -it.");
  });

  it("raises upstream_error with the body on a bad status", async () => {
    const fetchImpl = async () => new Response("rate limited", { status: 429 });
    await expect(ask(target, "q", { fetchImpl })).rejects.toMatchObject({ code: "upstream_error", status: 429 });
  });

  it("raises empty_answer on blank output", async () => {
    const fetchImpl = async () => jsonResponse({ content: [] });
    await expect(ask(target, "q", { fetchImpl })).rejects.toBeInstanceOf(LlmError);
    await expect(ask(target, "q", { fetchImpl })).rejects.toMatchObject({ code: "empty_answer" });
  });

  it("raises network_error when fetch throws", async () => {
    const fetchImpl = async () => {
      throw new Error("socket hang up");
    };
    await expect(ask(target, "q", { fetchImpl })).rejects.toMatchObject({ code: "network_error" });
  });

  it("raises timeout when aborted", async () => {
    const fetchImpl = async () => {
      const err = new Error("aborted");
      err.name = "AbortError";
      throw err;
    };
    await expect(ask(target, "q", { fetchImpl })).rejects.toMatchObject({ code: "timeout", status: 504 });
  });
});
