import { describe, expect, it } from "vitest";
import { providerDef, providerLabel, providerList, providerUrl } from "@/src/lib/providers";
import type { ProviderId } from "@/src/lib/schemas";

describe("provider urls", () => {
  it("encodes the question into every prefilled provider", () => {
    const url = providerUrl("claude", "how do i center a div?");
    expect(url).toBe("https://claude.ai/new?q=how%20do%20i%20center%20a%20div%3F");
  });

  it("uses each vendor's own entry point", () => {
    expect(providerUrl("chatgpt", "x y")).toBe("https://chatgpt.com/?q=x%20y");
    expect(providerUrl("perplexity", "x y")).toBe("https://www.perplexity.ai/search?q=x%20y");
    expect(providerUrl("google", "x y")).toBe("https://www.google.com/search?q=x%20y");
    expect(providerUrl("grok", "x y")).toBe("https://grok.com/?q=x%20y");
    expect(providerUrl("copilot", "x y")).toBe("https://copilot.microsoft.com/?q=x%20y");
    expect(providerUrl("gemini", "x y")).toBe("https://gemini.google.com/app?q=x%20y");
  });

  it("escapes characters that would break the query string", () => {
    expect(providerUrl("claude", "a&b=c#d")).toContain("a%26b%3Dc%23d");
  });

  it("throws on a provider that does not exist", () => {
    expect(() => providerDef("bard" as ProviderId)).toThrow(/unknown provider/);
  });
});

describe("provider list", () => {
  it("returns all seven with a label and a mark", () => {
    const list = providerList();
    expect(list).toHaveLength(7);
    for (const p of list) {
      expect(p.label.length).toBeGreaterThan(1);
      expect(p.short.length).toBeGreaterThan(0);
      expect(p.composerUrl.startsWith("https://")).toBe(true);
    }
  });

  it("marks gemini as the one that cannot prefill", () => {
    const gemini = providerList().find((p) => p.id === "gemini");
    expect(gemini?.prefill).toBe(false);
    expect(providerList().filter((p) => !p.prefill)).toHaveLength(1);
  });

  it("labels a provider by id", () => {
    expect(providerLabel("claude")).toBe("Claude");
    expect(providerLabel("google")).toBe("Google");
  });
});
