import { describe, expect, it } from "vitest";
import { PROVIDER_IDS } from "@/src/lib/schemas";
import { VIBES, vibeFor, vibeStyle } from "@/src/lib/vibes";

describe("provider vibes", () => {
  it("covers every provider", () => {
    for (const id of PROVIDER_IDS) {
      expect(VIBES[id]).toBeTruthy();
      expect(VIBES[id].verb.length).toBeGreaterThan(0);
      expect(VIBES[id].quip.length).toBeGreaterThan(10);
    }
  });

  it("keeps claude as the warm default", () => {
    expect(vibeFor("claude").accent).toBe("#b04a26");
  });

  it("gives each brand its own accent", () => {
    const accents = PROVIDER_IDS.map((id) => VIBES[id].accent);
    expect(new Set(accents).size).toBe(accents.length);
  });

  it("emits the three tokens the theme reads", () => {
    const style = vibeStyle("grok") as Record<string, string>;
    expect(style["--accent"]).toBe("#1c1c22");
    expect(style["--accent-ink"]).toBeTruthy();
    expect(style["--accent-soft"]).toBeTruthy();
  });

  it("falls back to claude for an unknown id", () => {
    expect(vibeFor("nope" as never)).toEqual(VIBES.claude);
  });
});
