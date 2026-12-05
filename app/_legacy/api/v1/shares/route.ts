import { NextResponse, type NextRequest } from "next/server";
import { CreateShareInput, apiError } from "@/src/lib/schemas";
import { providerUrl } from "@/src/lib/providers";
import { getDb } from "@/src/server/db";
import { countLiveSince, createShare, publicUrl, startOfUtcDay } from "@/src/server/shares";
import { clientIp, limits } from "@/src/server/rate-limit";
import { env, publicOrigin } from "@/src/server/env";
import { ask } from "@/src/server/llm/ask";
import { resolveTarget } from "@/src/server/llm/targets";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const ip = clientIp(req.headers);
  const cfg = env();

  const create = limits.create.take(ip);
  if (!create.ok) {
    return NextResponse.json(apiError("rate_limited", "Too many links from this address. Try again later."), {
      status: 429,
      headers: { "retry-after": String(create.retryAfterSeconds) },
    });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(apiError("bad_json", "Body must be JSON"), { status: 400 });
  }

  const parsed = CreateShareInput.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(apiError("invalid_input", "Check the question and provider", parsed.error.issues), {
      status: 422,
    });
  }

  const input = parsed.data;
  const db = getDb();
  const origin = publicOrigin(req.nextUrl.origin);
  let notice: string | undefined;

  let stored = { answer: null as string | null, answeredBy: null as string | null, answerMs: null as number | null };
  let mode = input.mode;

  if (input.mode === "live") {
    const live = limits.live.take(ip);
    const dailyCount = countLiveSince(db, startOfUtcDay(new Date()));
    const target = resolveTarget(input.provider, process.env, cfg.LMCTFY_LIVE_MODEL);

    if (!live.ok) {
      mode = "demo";
      notice = "Live answers are rate limited right now, so this link is a performance only.";
    } else if (dailyCount >= cfg.LMCTFY_LIVE_DAILY_CAP) {
      mode = "demo";
      notice = "The daily live-answer budget is spent. Demo link it is.";
    } else if (!target) {
      mode = "demo";
      notice = "No model key is configured, so this link is a performance only.";
    } else {
      try {
        const result = await ask(target, input.question, { fetchEnv: process.env });
        stored = {
          answer: result.text,
          answeredBy: `${result.vendor}:${result.model}`,
          answerMs: result.ms,
        };
      } catch (err) {
        mode = "demo";
        notice = "The model did not answer in time, so this link is a performance only.";
        console.error(
          JSON.stringify({ level: "error", msg: "live_answer_failed", provider: input.provider, err: String(err) }),
        );
      }
    }
  }

  const share = createShare(db, { ...input, mode }, stored);
  const url = publicUrl(origin, share.slug);

  return NextResponse.json(
    { share, url, providerUrl: providerUrl(share.provider, share.question), ...(notice ? { notice } : {}) },
    { status: 201, headers: { "cache-control": "no-store" } },
  );
}
