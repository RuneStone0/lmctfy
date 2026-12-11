import { describe, expect, it } from "vitest";
import { SITE, closerFor } from "@/src/lib/copy";
import { llmsFullTxt, llmsTxt } from "@/src/lib/llms";

describe("closers", () => {
  it("is stable for the same slug", () => {
    expect(closerFor("abc2345", "how do i center a div")).toBe(closerFor("abc2345", "how do i center a div"));
  });

  it("varies across slugs", () => {
    const lines = new Set(Array.from({ length: 40 }, (_, i) => closerFor(`slug${i}`.padEnd(7, "x"), "q")));
    expect(lines.size).toBeGreaterThan(3);
  });

  it("substitutes the character count when the line asks for it", () => {
    const line = closerFor("abc2345", "x".repeat(31));
    expect(line.includes("{chars}")).toBe(false);
    if (line.includes("31")) expect(line).toContain("31 characters");
  });
});

describe("llms.txt", () => {
  it("states the link format and the providers", () => {
    const txt = llmsTxt();
    expect(txt.startsWith("# LMCTFY")).toBe(true);
    expect(txt).toContain("/t/?d=v1.<provider>.<base64url question>");
    expect(txt).toContain("Claude");
    expect(txt).toContain("Static site");
    expect(txt).toContain("noindex");
    expect(txt.includes("\u2014")).toBe(false);
  });

  it("long version documents the format, providers and data stance", () => {
    const txt = llmsFullTxt();
    expect(txt).toContain("## Link format");
    expect(txt).toContain("## Providers");
    expect(txt).toContain("base64url");
    expect(txt).toContain("None is collected");
    expect(txt).toContain("base64 -w0");
    expect(txt.includes("\u2014")).toBe(false);
  });
});
