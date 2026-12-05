import { NextResponse } from "next/server";
import { getDb } from "@/src/server/db";
import { liveAvailability } from "@/src/server/llm/targets";

export const dynamic = "force-dynamic";

export function GET() {
  let db = "ok";
  try {
    getDb().prepare("SELECT 1 AS ok").get();
  } catch {
    db = "unavailable";
  }

  const body = {
    status: db === "ok" ? "ok" : "degraded",
    sha: process.env.LMCTFY_BUILD_SHA ?? "dev",
    builtAt: process.env.LMCTFY_BUILD_TIME ?? null,
    uptimeSeconds: Math.round(process.uptime()),
    checks: { db },
    liveAnswers: liveAvailability().available,
  };

  return NextResponse.json(body, {
    status: body.status === "ok" ? 200 : 503,
    headers: { "cache-control": "no-store" },
  });
}
