import { describe, expect, it } from "vitest";
import {
  DEFAULT_TIMING,
  charsAt,
  hashString,
  revealedText,
  seededRandom,
  typingDuration,
  typingSchedule,
  wordSchedule,
} from "@/src/lib/typing";

describe("seeded random", () => {
  it("is deterministic for a seed", () => {
    const a = seededRandom(42);
    const b = seededRandom(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it("differs between seeds", () => {
    const a = seededRandom(1);
    const b = seededRandom(2);
    expect(a()).not.toBe(b());
  });
});

describe("hashString", () => {
  it("is stable and returns a uint32", () => {
    const h = hashString("how do i center a div");
    expect(h).toBe(hashString("how do i center a div"));
    expect(h).toBeGreaterThanOrEqual(0);
    expect(h).toBeLessThanOrEqual(0xffffffff);
  });

  it("separates near-identical strings", () => {
    expect(hashString("abc")).not.toBe(hashString("abd"));
  });
});

describe("typing schedule", () => {
  const text = "how do i center a div?";

  it("emits one timestamp per character", () => {
    expect(typingSchedule(text, 7)).toHaveLength(text.length);
  });

  it("is monotonically increasing", () => {
    const s = typingSchedule(text, 7);
    for (let i = 1; i < s.length; i++) expect(s[i]).toBeGreaterThanOrEqual(s[i - 1]);
  });

  it("starts after the lead-in", () => {
    expect(typingSchedule(text, 7)[0]).toBeGreaterThanOrEqual(DEFAULT_TIMING.leadIn);
  });

  it("is identical between calls with the same seed", () => {
    expect(typingSchedule(text, 7)).toEqual(typingSchedule(text, 7));
  });

  it("varies with the seed", () => {
    expect(typingSchedule(text, 7)).not.toEqual(typingSchedule(text, 8));
  });

  it("takes longer for longer text", () => {
    const short = typingDuration(typingSchedule("hi there", 3));
    const long = typingDuration(typingSchedule("hi there, this one is quite a bit longer", 3));
    expect(long).toBeGreaterThan(short);
  });

  it("returns zero duration for empty text", () => {
    expect(typingDuration(typingSchedule("", 1))).toBe(0);
    expect(charsAt([], 500)).toBe(0);
  });
});

describe("charsAt", () => {
  const schedule = [100, 200, 300];

  it("counts characters visible at a time", () => {
    expect(charsAt(schedule, 0)).toBe(0);
    expect(charsAt(schedule, 99)).toBe(0);
    expect(charsAt(schedule, 100)).toBe(1);
    expect(charsAt(schedule, 250)).toBe(2);
    expect(charsAt(schedule, 10_000)).toBe(3);
  });
});

describe("word reveal", () => {
  const text = "An LLM writes text. An agent takes actions.";

  it("covers the whole string", () => {
    const r = wordSchedule(text, 11);
    expect(r.cuts[r.cuts.length - 1]).toBe(text.length);
  });

  it("increases over time and reveals everything at the end", () => {
    const r = wordSchedule(text, 11);
    expect(revealedText(text, r, 0)).toBe("");
    expect(revealedText(text, r, 120)).toBe("An LLM ");
    expect(revealedText(text, r, 10_000)).toBe(text);
  });

  it("handles empty text", () => {
    const r = wordSchedule("", 1);
    expect(r.cuts).toHaveLength(0);
    expect(revealedText("", r, 100)).toBe("");
  });
});
