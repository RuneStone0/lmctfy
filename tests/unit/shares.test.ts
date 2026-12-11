import { describe, expect, it } from "vitest";
import { openDb } from "@/src/server/db";
import { countLiveSince, createShare, getShare, publicUrl, recordView, startOfUtcDay } from "@/src/server/shares";

function fresh() {
  return openDb(":memory:");
}

describe("createShare", () => {
  it("stores a demo link with no answer", () => {
    const db = fresh();
    const share = createShare(db, { question: "how do i exit vim", provider: "claude", mode: "demo" });
    expect(share.views).toBe(0);
    expect(share.answer).toBeNull();
    expect(share.slug).toMatch(/^[23456789abcdefghjkmnpqrstuvwxyz]{7}$/);
    expect(getShare(db, share.slug)?.question).toBe("how do i exit vim");
  });

  it("stores the answer and the model that produced it", () => {
    const db = fresh();
    const share = createShare(
      db,
      { question: "what is an agent", provider: "claude", mode: "live" },
      { answer: "A loop around a model.", answeredBy: "openrouter:anthropic/claude-sonnet-4.5", answerMs: 1200 },
    );
    const read = getShare(db, share.slug);
    expect(read?.answer).toBe("A loop around a model.");
    expect(read?.answeredBy).toBe("openrouter:anthropic/claude-sonnet-4.5");
    expect(read?.mode).toBe("live");
  });

  it("keeps a signature and suppresses an absent one", () => {
    const db = fresh();
    const signed = createShare(db, { question: "one two three", provider: "chatgpt", mode: "demo", signature: "Rune" });
    expect(getShare(db, signed.slug)?.signature).toBe("Rune");
    const anon = createShare(db, { question: "one two three", provider: "chatgpt", mode: "demo" });
    expect(getShare(db, anon.slug)?.signature).toBeNull();
  });

  it("refuses a duplicate explicit slug", () => {
    const db = fresh();
    createShare(db, { question: "one two three", provider: "claude", mode: "demo" }, { answer: null, answeredBy: null, answerMs: null }, { slug: "aaaaaaa" });
    expect(() =>
      createShare(db, { question: "four five six", provider: "claude", mode: "demo" }, { answer: null, answeredBy: null, answerMs: null }, { slug: "aaaaaaa" }),
    ).toThrow();
  });

  it("returns the stored timestamp it was given", () => {
    const db = fresh();
    const now = new Date("2026-12-01T12:00:00.000Z");
    const share = createShare(db, { question: "one two three", provider: "claude", mode: "demo" }, { answer: null, answeredBy: null, answerMs: null }, { now });
    expect(share.createdAt).toBe(now.toISOString());
  });
});

describe("getShare", () => {
  it("returns null for a missing slug", () => {
    expect(getShare(fresh(), "zzzzzzz")).toBeNull();
  });
});

describe("views", () => {
  it("increments and reports the new count", () => {
    const db = fresh();
    const share = createShare(db, { question: "one two three", provider: "claude", mode: "demo" });
    expect(recordView(db, share.slug)).toBe(1);
    expect(recordView(db, share.slug)).toBe(2);
    expect(getShare(db, share.slug)?.views).toBe(2);
  });

  it("reports zero for a slug that does not exist", () => {
    expect(recordView(fresh(), "zzzzzzz")).toBe(0);
  });
});

describe("live budget", () => {
  it("counts only live links since the given instant", () => {
    const db = fresh();
    const before = new Date("2026-12-01T00:00:00.000Z");
    const after = new Date("2026-12-02T10:00:00.000Z");
    createShare(db, { question: "one two three", provider: "claude", mode: "live" }, { answer: "x", answeredBy: "v:m", answerMs: 1 }, { now: before });
    createShare(db, { question: "one two three", provider: "claude", mode: "live" }, { answer: "x", answeredBy: "v:m", answerMs: 1 }, { now: after });
    createShare(db, { question: "one two three", provider: "claude", mode: "demo" }, { answer: null, answeredBy: null, answerMs: null }, { now: after });

    expect(countLiveSince(db, "2026-12-01T00:00:00.000Z")).toBe(2);
    expect(countLiveSince(db, "2026-12-02T00:00:00.000Z")).toBe(1);
    expect(countLiveSince(db, "2027-01-01T00:00:00.000Z")).toBe(0);
  });

  it("starts the UTC day at midnight", () => {
    expect(startOfUtcDay(new Date("2026-12-03T23:57:01.123Z"))).toBe("2026-12-03T00:00:00.000Z");
  });
});

describe("publicUrl", () => {
  it("joins without a double slash and tolerates a trailing slash", () => {
    expect(publicUrl("https://lmctfy.com", "abc2345")).toBe("https://lmctfy.com/t/?d=abc2345");
    expect(publicUrl("https://lmctfy.com/", "abc2345")).toBe("https://lmctfy.com/t/?d=abc2345");
  });
});
