import { describe, expect, it } from "vitest";
import { CreateShareInput, QuestionSchema, ProviderIdSchema, apiError } from "@/src/lib/schemas";

describe("question schema", () => {
  it("trims surrounding whitespace", () => {
    expect(QuestionSchema.parse("  how do i exit vim  ")).toBe("how do i exit vim");
  });

  it("rejects fewer than three characters", () => {
    expect(QuestionSchema.safeParse("hi").success).toBe(false);
    expect(QuestionSchema.safeParse("   ").success).toBe(false);
  });

  it("rejects more than 400 characters", () => {
    expect(QuestionSchema.safeParse("x".repeat(401)).success).toBe(false);
    expect(QuestionSchema.safeParse("x".repeat(400)).success).toBe(true);
  });
});

describe("create share input", () => {
  it("defaults provider to claude and mode to demo", () => {
    const parsed = CreateShareInput.parse({ question: "is a hot dog a sandwich" });
    expect(parsed.provider).toBe("claude");
    expect(parsed.mode).toBe("demo");
  });

  it("keeps an explicit provider and mode", () => {
    const parsed = CreateShareInput.parse({ question: "why is the sky blue", provider: "perplexity", mode: "live" });
    expect(parsed.provider).toBe("perplexity");
    expect(parsed.mode).toBe("live");
  });

  it("rejects an unknown provider", () => {
    expect(CreateShareInput.safeParse({ question: "hello there", provider: "bard" }).success).toBe(false);
  });

  it("rejects an unknown mode", () => {
    expect(CreateShareInput.safeParse({ question: "hello there", mode: "stream" }).success).toBe(false);
  });

  it("drops an empty signature but keeps a real one", () => {
    expect(CreateShareInput.parse({ question: "hello there" }).signature).toBeUndefined();
    expect(CreateShareInput.parse({ question: "hello there", signature: " Rune " }).signature).toBe("Rune");
  });
});

describe("provider ids", () => {
  it("includes the seven providers the UI offers", () => {
    expect(ProviderIdSchema.options).toEqual([
      "claude",
      "chatgpt",
      "gemini",
      "grok",
      "perplexity",
      "copilot",
      "google",
    ]);
  });
});

describe("api error shape", () => {
  it("omits details when there are none", () => {
    expect(apiError("not_found", "nope")).toEqual({ error: { code: "not_found", message: "nope" } });
  });

  it("carries details through", () => {
    expect(apiError("invalid_input", "bad", [{ path: ["question"] }])).toEqual({
      error: { code: "invalid_input", message: "bad", details: [{ path: ["question"] }] },
    });
  });
});
