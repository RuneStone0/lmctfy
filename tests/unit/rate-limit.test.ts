import { describe, expect, it } from "vitest";
import { clientIp, createLimiter, limits } from "@/src/server/rate-limit";

function clock(start = 0) {
  let t = start;
  return { now: () => t, advance: (ms: number) => (t += ms) };
}

describe("limiter", () => {
  it("allows up to the limit then refuses", () => {
    const c = clock();
    const l = createLimiter({ limit: 3, windowMs: 1000, now: c.now });
    expect(l.take("a").ok).toBe(true);
    expect(l.take("a").ok).toBe(true);
    const third = l.take("a");
    expect(third.ok).toBe(true);
    expect(third.remaining).toBe(0);
    expect(l.take("a").ok).toBe(false);
  });

  it("reports how long to wait", () => {
    const c = clock();
    const l = createLimiter({ limit: 1, windowMs: 10_000, now: c.now });
    l.take("a");
    c.advance(4000);
    const blocked = l.take("a");
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfterSeconds).toBe(6);
  });

  it("frees the slot once the window passes", () => {
    const c = clock();
    const l = createLimiter({ limit: 1, windowMs: 5000, now: c.now });
    l.take("a");
    c.advance(4999);
    expect(l.take("a").ok).toBe(false);
    c.advance(2);
    expect(l.take("a").ok).toBe(true);
  });

  it("keeps keys independent", () => {
    const c = clock();
    const l = createLimiter({ limit: 1, windowMs: 1000, now: c.now });
    expect(l.take("a").ok).toBe(true);
    expect(l.take("b").ok).toBe(true);
  });

  it("prunes when the map grows past its cap", () => {
    const c = clock();
    const l = createLimiter({ limit: 5, windowMs: 1000, now: c.now, maxKeys: 3 });
    l.take("a");
    c.advance(2000);
    l.take("b");
    l.take("c");
    l.take("d");
    expect(l.size()).toBeLessThanOrEqual(4);
  });

  it("resets", () => {
    const c = clock();
    const l = createLimiter({ limit: 1, windowMs: 1000, now: c.now });
    l.take("a");
    l.reset();
    expect(l.take("a").ok).toBe(true);
    expect(l.size()).toBe(1);
  });

  it("ships demo and live buckets", () => {
    expect(limits.create).toBeDefined();
    expect(limits.live).toBeDefined();
  });
});

describe("clientIp", () => {
  it("takes the first forwarded hop", () => {
    const h = new Headers({ "x-forwarded-for": "1.2.3.4, 5.6.7.8" });
    expect(clientIp(h)).toBe("1.2.3.4");
  });

  it("falls back to x-real-ip", () => {
    expect(clientIp(new Headers({ "x-real-ip": "9.9.9.9" }))).toBe("9.9.9.9");
  });

  it("falls back to local", () => {
    expect(clientIp(new Headers())).toBe("local");
  });
});
