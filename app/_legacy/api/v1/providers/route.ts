import { NextResponse } from "next/server";
import { providerList } from "@/src/lib/providers";
import { liveAvailability } from "@/src/server/llm/targets";

export const dynamic = "force-dynamic";

export function GET() {
  const live = liveAvailability();
  return NextResponse.json(
    { providers: providerList(), live },
    { headers: { "cache-control": "public, max-age=300" } },
  );
}
