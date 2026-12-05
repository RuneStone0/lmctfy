import { afterEach, describe, expect, it } from "vitest";
import { env, publicOrigin, resetEnvCache } from "@/src/server/env";

const original = { ...process.env };

afterEach(() => {
  process.env.LMCTFY_ORIGIN = original.LMCTFY_ORIGIN;
  resetEnvCache();
});

describe("publicOrigin", () => {
  it("uses the configured origin and trims trailing slashes", () => {
    process.env.LMCTFY_ORIGIN = "http://192.168.1.66:3941/";
    expect(publicOrigin("http://fallback")).toBe("http://192.168.1.66:3941");
  });

  it("falls back when nothing is configured", () => {
    delete process.env.LMCTFY_ORIGIN;
    expect(publicOrigin("http://0.0.0.0:3941")).toBe("http://0.0.0.0:3941");
  });

  it("ignores blank configuration", () => {
    process.env.LMCTFY_ORIGIN = "   ";
    expect(publicOrigin("https://lmctfy.com")).toBe("https://lmctfy.com");
  });
});

describe("env", () => {
  it("applies defaults without any LMCTFY variables set", () => {
    delete process.env.LMCTFY_DB;
    resetEnvCache();
    const cfg = env();
    expect(cfg.LMCTFY_DB).toBe("./data/lmctfy.db");
    expect(cfg.LMCTFY_LIVE_DAILY_CAP).toBe(300);
  });

  it("coerces the numeric cap from a string", () => {
    process.env.LMCTFY_LIVE_DAILY_CAP = "42";
    resetEnvCache();
    expect(env().LMCTFY_LIVE_DAILY_CAP).toBe(42);
    delete process.env.LMCTFY_LIVE_DAILY_CAP;
    resetEnvCache();
  });
});
