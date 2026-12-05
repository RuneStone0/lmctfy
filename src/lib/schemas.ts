import { z } from "zod";

export const PROVIDER_IDS = [
  "claude",
  "chatgpt",
  "gemini",
  "grok",
  "perplexity",
  "copilot",
  "google",
] as const;

export const ProviderIdSchema = z.enum(PROVIDER_IDS);
export type ProviderId = z.infer<typeof ProviderIdSchema>;

export const MODES = ["demo", "live"] as const;
export const ModeSchema = z.enum(MODES);
export type Mode = z.infer<typeof ModeSchema>;

export const QuestionSchema = z
  .string()
  .trim()
  .min(3, "Ask an actual question")
  .max(400, "Keep it under 400 characters, they are not going to read more");

export const SignatureSchema = z.string().trim().max(32, "Keep it short");

export const CreateShareInput = z.object({
  question: QuestionSchema,
  provider: ProviderIdSchema.default("claude"),
  mode: ModeSchema.default("demo"),
  signature: SignatureSchema.optional(),
});
export type CreateShareInput = z.infer<typeof CreateShareInput>;

export const ShareSchema = z.object({
  slug: z.string(),
  question: z.string(),
  provider: ProviderIdSchema,
  mode: ModeSchema,
  answer: z.string().nullable(),
  answeredBy: z.string().nullable(),
  signature: z.string().nullable(),
  createdAt: z.string(),
  views: z.number().int().nonnegative(),
});
export type Share = z.infer<typeof ShareSchema>;

export const CreateShareResponse = z.object({
  share: ShareSchema,
  url: z.string(),
  providerUrl: z.string(),
});
export type CreateShareResponse = z.infer<typeof CreateShareResponse>;

export const ApiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.unknown().optional(),
  }),
});
export type ApiError = z.infer<typeof ApiErrorSchema>;

export function apiError(code: string, message: string, details?: unknown): ApiError {
  return { error: { code, message, ...(details === undefined ? {} : { details }) } };
}
