import { describe, expect, it } from "vitest";
import { decodeSlug, encodeSlug, shareUrlFor } from "@/src/lib/payload";
import { PROVIDER_IDS } from "@/src/lib/schemas";

describe("encodeSlug / decodeSlug", () => {
  it("round-trips a question", () => {
    const payload = { question: "how do i exit vim", provider: "claude" as const, signature: null };
    const decoded = decodeSlug(encodeSlug(payload));
    expect(decoded).toEqual(payload);
  });

  it("starts with the version and a provider code", () => {
    expect(encodeSlug({ question: "abc", provider: "gemini", signature: null }).startsWith("v1.m.")).toBe(true);
  });

  it("round-trips every provider", () => {
    for (const provider of PROVIDER_IDS) {
      const decoded = decodeSlug(encodeSlug({ question: "q q q", provider, signature: null }));
      expect(decoded?.provider).toBe(provider);
    }
  });

  it("keeps unicode and punctuation intact", () => {
    const question = "hvorfor virker det ikke? æøå ✓ #100%";
    expect(decodeSlug(encodeSlug({ question, provider: "grok", signature: null }))?.question).toBe(question);
  });

  it("carries an optional signature", () => {
    const decoded = decodeSlug(encodeSlug({ question: "why", provider: "claude", signature: "Rune" }));
    expect(decoded?.signature).toBe("Rune");
  });

  it("emits url-safe characters only", () => {
    const slug = encodeSlug({ question: "a/b+c?d=e&f", provider: "claude", signature: "a/b" });
    expect(slug).toMatch(/^[A-Za-z0-9._-]+$/);
  });

  it("rejects a wrong version", () => {
    expect(decodeSlug("v2.c.aGVsbG8")).toBeNull();
  });

  it("rejects an unknown provider code", () => {
    expect(decodeSlug("v1.z.aGVsbG8")).toBeNull();
  });

  it("rejects a question that is too short or too long", () => {
    expect(decodeSlug(`v1.c.${btoa("ab").replace(/=+$/, "")}`)).toBeNull();
    const huge = btoa("x".repeat(401)).replace(/=+$/, "");
    expect(decodeSlug(`v1.c.${huge}`)).toBeNull();
  });

  it("rejects malformed base64 without throwing", () => {
    expect(decodeSlug("v1.c.!!!!")).toBeNull();
    expect(decodeSlug("v1.c")).toBeNull();
    expect(decodeSlug("")).toBeNull();
    expect(decodeSlug("v1.c.a.b.c")).toBeNull();
  });

  it("drops a broken signature but keeps the link", () => {
    const slug = `${encodeSlug({ question: "hello there", provider: "claude", signature: null })}.!!!`;
    const decoded = decodeSlug(slug);
    expect(decoded?.question).toBe("hello there");
    expect(decoded?.signature).toBeNull();
  });

  it("round-trips a 400 character question", () => {
    const question = "a".repeat(400);
    expect(decodeSlug(encodeSlug({ question, provider: "claude", signature: null }))?.question).toBe(question);
  });
});

describe("shareUrlFor", () => {
  it("builds an absolute link and trims the origin", () => {
    const url = shareUrlFor("https://lmctfy.com/", { question: "abc", provider: "claude", signature: null });
    expect(url.startsWith("https://lmctfy.com/t/v1.c.")).toBe(true);
  });
});
