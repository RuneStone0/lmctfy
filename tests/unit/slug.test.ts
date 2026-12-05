import { describe, expect, it } from "vitest";
import { SLUG_PATTERN, isSlug, newSlug, slugFromBytes } from "@/src/lib/slug";

describe("slug", () => {
  it("maps bytes onto the unambiguous alphabet", () => {
    const s = slugFromBytes(new Uint8Array([0, 1, 2, 3, 4, 5, 6]), 7);
    expect(s).toHaveLength(7);
    expect(s).toMatch(SLUG_PATTERN);
  });

  it("never emits 0, o, 1, l or i", () => {
    for (let i = 0; i < 200; i++) {
      expect(newSlug()).not.toMatch(/[01oli]/);
    }
  });

  it("is seven characters and unique enough", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 500; i++) seen.add(newSlug());
    expect(seen.size).toBe(500);
    for (const s of seen) expect(s).toHaveLength(7);
  });

  it("validates a slug", () => {
    expect(isSlug("abc2345")).toBe(true);
    expect(isSlug("ABC2345")).toBe(false);
    expect(isSlug("ab")).toBe(false);
    expect(isSlug("contains-0")).toBe(false);
  });
});
