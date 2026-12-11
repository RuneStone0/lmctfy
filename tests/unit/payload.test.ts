import { describe, expect, it } from "vitest";
import { decodeSlug, encodeSlug, shareUrlFor, slugFromLocation } from "@/src/lib/payload";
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
    expect(url.startsWith("https://lmctfy.com/t/?d=v1.c.")).toBe(true);
  });
});

describe("slugFromLocation", () => {
  const slug = "v1.g.aGVsbG8";

  it("prefers the query string, which is what new links use", () => {
    expect(slugFromLocation({ pathname: "/t/", search: `?d=${slug}` })).toBe(slug);
  });

  it("reads a hash if a link lost its query", () => {
    expect(slugFromLocation({ pathname: "/t/", search: "", hash: `#${slug}` })).toBe(slug);
  });

  it("still reads path links made before the format change", () => {
    expect(slugFromLocation({ pathname: `/t/${slug}`, search: "" })).toBe(slug);
  });

  it("returns empty on the bare shell", () => {
    expect(slugFromLocation({ pathname: "/t/", search: "" })).toBe("");
  });
});
