import { z } from "zod";

const EnvSchema = z.object({
  LMCTFY_DB: z.string().default("./data/lmctfy.db"),
  LMCTFY_ORIGIN: z.string().default("https://lmctfy.com"),
  LMCTFY_LIVE_DAILY_CAP: z.coerce.number().int().positive().default(300),
  LMCTFY_LIVE_MODEL: z.string().optional(),

  ANTHROPIC_API_KEY: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  GOOGLE_API_KEY: z.string().optional(),
  XAI_API_KEY: z.string().optional(),
  DEEPSEEK_API_KEY: z.string().optional(),
  OPENROUTER_API_KEY: z.string().optional(),
});

export type Env = z.infer<typeof EnvSchema>;

let cached: Env | null = null;

export function env(): Env {
  if (cached) return cached;
  const parsed = EnvSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error(`bad environment: ${parsed.error.issues.map((i) => i.path.join(".")).join(", ")}`);
  }
  cached = parsed.data;
  return cached;
}

export function resetEnvCache(): void {
  cached = null;
}

/**
 * The canonical origin for links, metadata and llms.txt. `next start` and the
 * standalone server both report the socket address (0.0.0.0) as the request
 * origin, so the configured value has to win.
 */
export function publicOrigin(fallback: string): string {
  const configured = (process.env.LMCTFY_ORIGIN ?? "").trim();
  return (configured || fallback).replace(/\/+$/, "");
}
